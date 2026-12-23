// The assistant's tools. Each one reads the AssistantContext (or fetches live
// data through the configured ports) and returns a COMPACT object:
// capped rows, rounded numbers, so small local models cope.

import { z } from "zod";
import config from "../../wellenplan.config.ts";
import { fetchConditions, summarizeConditions } from "../app/conditions.ts";
import type {
  Activity,
  AssistantContext,
  Band,
  Conditions,
  Reason,
  RuntimeBroadcast,
  Slot,
  WeatherHour,
} from "../domain/types.ts";
import { bearingDeg, distanceKm } from "../domain/geo.ts";
import { aimAt, beamText } from "../domain/beam.ts";
import {
  codeName,
  langCodes,
  powerText,
  reasonText,
  scheduleText,
  statusText,
} from "../domain/schedule.ts";
import { sunTimes } from "../domain/sun.ts";
import { focusSample, langShort } from "../ui/helpers.ts";
import { BAND_NAMES, bandTest } from "./bands.ts";
import { hhmm, localZone, whenText } from "./format.ts";
import { lookedAt, MAX_PICKS, onAirAt, type PicksInput, showPicks, slotFor } from "./picks.ts";

// ---- helpers ---------------------------------------------------------------

const round = (n: number, digits = 0): number => {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
};

const minutesOfDay = (d: Date): number => {
  const [h, m] = hhmm(d).split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

const parseHHMM = (s: string | undefined): number | undefined => {
  const m = /^(\d{1,2}):(\d{2})$/u.exec(s?.trim() ?? "");
  return m ? Number(m[1]) * 60 + Number(m[2]) : undefined;
};

const COMPASS = [
  "N",
  "NNE",
  "NE",
  "ENE",
  "E",
  "ESE",
  "SE",
  "SSE",
  "S",
  "SSW",
  "SW",
  "WSW",
  "W",
  "WNW",
  "NW",
  "NNW",
];
const compass = (deg: number): string =>
  COMPASS[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16] ?? "N";

/** Minutes after 00:00 UTC → "HH:MM". */
const utcHM = (min: number): string =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
const utcRange = (b: { startUtc: number; endUtc: number }): string =>
  `${utcHM(b.startUtc)}-${utcHM(b.endUtc)} UTC`;

/** What no schedule source tells us; the prompt forbids filling these in. */
export const NOT_IN_DATA = [
  "antenna type",
  "programme content, titles and presenters",
  "stream or website",
] as const;

const topReasons = (
  reasons: readonly Reason[],
  text: (r: Reason) => string = (r) => r.text,
  n = 2,
): string[] =>
  reasons
    .toSorted((a, b) => Math.abs(b.effect) - Math.abs(a.effect))
    .slice(0, n)
    .map(text);

// ---- list_candidates -------------------------------------------------------

export interface CandidateRow {
  readonly id: string;
  readonly kHz: number;
  readonly band: string;
  readonly station: string;
  readonly language: string;
  readonly target: string;
  /** Local times, or "all day". */
  readonly local: string;
  /** The best score in the window. */
  readonly score: number;
  /** The score at the time the listener looks at, when it is on air then. */
  readonly scoreNow?: number;
  readonly level: string;
  readonly km?: number;
  /** Registered transmitter power in words, on shortwave. */
  readonly power?: string;
  readonly why: string[];
  /** Schedule days/dates/validity, only when not simply daily. */
  readonly schedule?: string;
  readonly status?: string;
  readonly lastHeard?: string;
  readonly beamedHere?: true;
  readonly activity?: true;
  readonly service?: "utility";
}

const bestSample = (slot: Slot) =>
  slot.samples.reduce<Slot["samples"][number] | undefined>(
    (a, b) => (!a || b.prediction.score > a.prediction.score ? b : a),
    undefined,
  );

const overlapsLocal = (from: Date, to: Date, fromMin?: number, toMin?: number): boolean => {
  if (fromMin === undefined && toMin === undefined) return true;
  const a = minutesOfDay(from);
  const b = a + Math.round((to.getTime() - from.getTime()) / 60_000);
  const lo = fromMin ?? 0;
  let hi = toMin ?? 24 * 60;
  if (hi <= lo) hi += 24 * 60;
  // Test the slot as-is and shifted by a day, so windows crossing midnight match.
  return [0, 1440].some((shift) => a + shift < hi && b + shift > lo);
};

/** The score at the looked-at time of a slot that is on air then. */
const scoreNow = (slot: Slot, at: Date): number | undefined =>
  onAirAt(slot, at) ? focusSample(slot.samples, at)?.prediction.score : undefined;

export const candidateRow = (slot: Slot, ctx: AssistantContext): CandidateRow => {
  const best = bestSample(slot);
  const b = best?.broadcast ?? slot.broadcast;
  const now = scoreNow(slot, lookedAt(ctx));
  const target = codeName(ctx.schedule.labels.target, b.target.key);
  const days = scheduleText(b);
  const status = statusText(b);
  const beamed = (best?.prediction.reasons ?? []).some((r) => r.code === "target-match");
  const power = powerText(b, ctx.schedule);
  return {
    id: slot.broadcast.id,
    kHz: b.khz,
    band: slot.band.label,
    station: b.station,
    language: langShort(ctx.schedule.labels.lang, b.lang),
    target,
    local: whenText(slot),
    score: round(slot.best),
    ...(now === undefined ? {} : { scoreNow: round(now) }),
    level: slot.bestLevel,
    ...(best?.prediction.distanceKm === undefined
      ? {}
      : { km: round(best.prediction.distanceKm, -1) }),
    ...(power ? { power: b.powerFromSite ? `Estimated from site: ${power}` : power } : {}),
    why: topReasons(best?.prediction.reasons ?? [], (r) =>
      reasonText(r, b.target, ctx.schedule.labels),
    ),
    ...(days === "Daily" ? {} : { schedule: days }),
    ...(status ? { status } : {}),
    ...(b.lastHeard ? { lastHeard: b.lastHeard } : {}),
    ...(beamed ? { beamedHere: true as const } : {}),
    ...(b.service === "utility" ? { service: b.service } : {}),
  };
};

const activityRow = (a: Activity): CandidateRow => {
  const best = a.samples.reduce<Activity["samples"][number] | undefined>(
    (x, y) => (!x || y.prediction.score > x.prediction.score ? y : x),
    undefined,
  );
  return {
    id: a.id,
    kHz: round((a.fromKhz + a.toKhz) / 2),
    band: a.band.label,
    station: a.label,
    language: "-",
    target: a.note,
    local: `${hhmm(a.from)}-${hhmm(a.to)}`,
    score: round(best?.prediction.score ?? 0),
    level: best?.prediction.level ?? "unlikely",
    why: topReasons(best?.prediction.reasons ?? []),
    activity: true,
  };
};

export interface ListInput {
  band?: string | undefined;
  language?: string | undefined;
  minLevel?: "likely" | "possible" | undefined;
  fromLocal?: string | undefined;
  toLocal?: string | undefined;
  include?: "utility" | undefined;
  limit?: number | undefined;
}

/** FM has no schedule: the stations of the planner's FM list, nearest first. */
const fmRows = (ctx: AssistantContext, limit: number) =>
  ctx.fm
    .toSorted((a, b) => (a.transmitter?.distanceKm ?? 0) - (b.transmitter?.distanceKm ?? 0))
    .slice(0, limit)
    .map((s) => ({
      MHz: s.mhz,
      station: s.name,
      ...(s.transmitter
        ? {
            site: s.transmitter.site,
            km: round(s.transmitter.distanceKm),
            proximity: s.transmitter.proximity,
          }
        : { note: "heard in a scan, transmitter unknown" }),
    }));

/**
 * The order of the rows: what is on air at the looked-at time by its score
 * then, what starts later by its best score with a little taken off, so that a
 * strong station of the coming hours still shows up.
 */
const LATER = 10;
const rankOf = (slot: Slot, at: Date): number => scoreNow(slot, at) ?? slot.best - LATER;

export interface CandidateList {
  readonly error?: string;
  readonly timeZone?: string;
  readonly totalMatching: number;
  readonly shown?: number;
  readonly note?: string;
  readonly candidates: readonly CandidateRow[];
  readonly activities?: readonly CandidateRow[];
  readonly fm?: ReturnType<typeof fmRows>;
  readonly fmNote?: string;
}

export const listCandidates = (input: ListInput, ctx: AssistantContext): CandidateList => {
  const limit = Math.min(Math.max(Math.round(input.limit ?? 15), 1), 40);
  const from = parseHHMM(input.fromLocal);
  const to = parseHHMM(input.toLocal);
  const lang = input.language?.trim().toLowerCase();
  const minScore = input.minLevel === "likely" ? 2 : input.minLevel === "possible" ? 1 : 0;
  const rank = (level: string) => (level === "likely" ? 2 : level === "possible" ? 1 : 0);

  const inBand = input.band ? bandTest(input.band) : () => true;
  if (!inBand) {
    return {
      error: `Unknown band "${input.band}". Use one of: ${BAND_NAMES.join(", ")}.`,
      totalMatching: 0,
      candidates: [],
    };
  }
  const names = ctx.schedule.labels.lang;
  // "E" is English, not every language with an e in its name.
  const isCode = Object.keys(names).some((c) => c.toLowerCase() === lang);
  const at = lookedAt(ctx);
  // Asked for a stretch that starts after the looked-at time, the best score counts.
  const withNow = overlapsLocal(at, new Date(at.getTime() + 60_000), from, to);

  const matching = ctx.slots
    .filter(({ broadcast: b, band }) => inBand({ fromKhz: b.khz, toKhz: b.khz, band }))
    .filter(
      ({ broadcast: b }) => !b.service || (b.service === "utility" && input.include === "utility"),
    )
    .filter((s) => rank(s.bestLevel) >= minScore)
    .filter((s) => overlapsLocal(s.from, s.to, from, to))
    .filter((s) => {
      if (!lang) return true;
      return langCodes(s.broadcast.lang).some((c) =>
        isCode ? c.toLowerCase() === lang : langShort(names, c).toLowerCase().includes(lang),
      );
    })
    .toSorted((a, b) => (withNow ? rankOf(b, at) - rankOf(a, at) : 0) || b.best - a.best);

  const rows = matching.slice(0, limit).map((s) => candidateRow(s, ctx));
  const acts = ctx.activities
    .filter((a) => !lang && inBand(a))
    .filter((a) => overlapsLocal(a.from, a.to, from, to))
    .map(activityRow)
    .filter((r) => rank(r.level) >= minScore)
    .toSorted((a, b) => b.score - a.score)
    .slice(0, Math.min(5, limit));

  const fmBand = config.region.bandPlan.find((b) => b.kind === "fm");
  const fm =
    input.band && !lang && fmBand && inBand({ ...fmBand, band: fmBand }) ? fmRows(ctx, limit) : [];

  return {
    timeZone: localZone(),
    totalMatching: matching.length,
    shown: rows.length,
    note: "Times are local. score 0-100 is a heuristic: the best in the window; scoreNow is the one at the time the listener looks at, on rows on air then. Rows with activity:true are unscheduled ham/utility activity, not broadcasts.",
    candidates: rows,
    activities: acts,
    ...(fm.length > 0
      ? { fm, fmNote: "FM is on air all day. FM stations have no id: name them in the text." }
      : {}),
  };
};

// ---- get_broadcast ---------------------------------------------------------

export const getBroadcast = (input: { id: string }, ctx: AssistantContext) => {
  const slot = slotFor(input.id, ctx);
  if (!slot) {
    const act = ctx.activities.find((a) => a.id === input.id);
    if (act) {
      return {
        ...activityRow(act),
        timeline: act.samples.map((s) => ({ t: hhmm(s.at), score: round(s.prediction.score) })),
      };
    }
    return {
      error: `No broadcast with id ${input.id} in this window. Use ids from list_candidates.`,
    };
  }
  const best = bestSample(slot);
  const b = best?.broadcast ?? slot.broadcast;
  const others = ctx.slots
    .filter(
      (s) =>
        s.broadcast.id !== slot.broadcast.id &&
        Math.abs(s.broadcast.khz - b.khz) < 1 &&
        s.from < slot.to &&
        s.to > slot.from,
    )
    .slice(0, 6)
    .map((s) => ({
      id: s.broadcast.id,
      station: s.broadcast.station,
      language: langShort(ctx.schedule.labels.lang, s.broadcast.lang),
      local: whenText(s),
      ...(s.broadcast.service ? { service: s.broadcast.service } : {}),
    }));
  const neighbours = ctx.slots
    .filter(
      (s) =>
        s.broadcast.id !== slot.broadcast.id &&
        s.broadcast.khz !== b.khz &&
        Math.abs(s.broadcast.khz - b.khz) <= 5 &&
        s.from < slot.to &&
        s.to > slot.from,
    )
    .slice(0, 4)
    .map((s) => `${s.broadcast.khz} kHz ${s.broadcast.station}`);
  const labels = ctx.schedule.labels;
  const site = b.siteKey ? ctx.schedule.sites[b.siteKey] : undefined;
  const power = powerText(b, ctx.schedule);
  const { place } = ctx;
  const hasPlace = Number.isFinite(place?.lat) && Number.isFinite(place?.lon);
  const transmitterSite = site
    ? {
        key: site.key,
        name: site.name,
        country: codeName(labels.country, site.country),
        lat: round(site.lat, 2),
        lon: round(site.lon, 2),
        ...(b.siteGuessed ? { guessed: true } : {}),
        ...(b.powerFromSite
          ? { estimatedSitePower: power }
          : power
            ? { registeredPower: power }
            : {}),
        ...(b.beam !== undefined && hasPlace ? { beam: beamText(aimAt(b.beam, site, place)) } : {}),
        ...(hasPlace
          ? (() => {
              const toSite = bearingDeg(place.lat, place.lon, site.lat, site.lon);
              const toYou = bearingDeg(site.lat, site.lon, place.lat, place.lon);
              return {
                distanceKm: round(distanceKm(place.lat, place.lon, site.lat, site.lon), -1),
                bearingFromYou: `${round(toSite)}° ${compass(toSite)}`,
                azimuthTowardYou: `${round(toYou)}° ${compass(toYou)}`,
              };
            })()
          : {}),
      }
    : b.siteKey
      ? { key: b.siteKey, note: "site code not in the site list" }
      : undefined;
  const sameStation = ctx.schedule.broadcasts.filter(
    (x) => x.id !== b.id && x.station === b.station,
  );
  // Most useful first: beamed at this region, then nearest in time to this broadcast.
  const here = new Set(config.region.targetTags);
  const beamed = (x: RuntimeBroadcast) => (x.target.tags.some((t) => here.has(t)) ? 0 : 1);
  const apart = (x: RuntimeBroadcast) => {
    const d = Math.abs(x.startUtc - b.startUtc) % 1440;
    return Math.min(d, 1440 - d);
  };
  const alsoOn = sameStation
    .toSorted((x, y) => beamed(x) - beamed(y) || apart(x) - apart(y) || x.khz - y.khz)
    .slice(0, 12)
    .map((x) => {
      const days = scheduleText(x);
      const xSite = x.siteKey ? ctx.schedule.sites[x.siteKey] : undefined;
      return {
        kHz: x.khz,
        utc: utcRange(x),
        language: langShort(labels.lang, x.lang),
        target: codeName(labels.target, x.target.key),
        ...(xSite ? { site: xSite.name } : {}),
        ...(days === "Daily" ? {} : { days }),
      };
    });
  return {
    ...candidateRow(slot, ctx),
    languageCode: b.lang,
    targetCode: b.target.key,
    country: codeName(labels.country, b.country),
    days: scheduleText(b),
    utc: utcRange(b),
    ...(b.valid ? { valid: `${b.valid.from} to ${b.valid.to}` } : {}),
    scheduleSource: ctx.schedule.id,
    transmitterSite,
    stationEntriesInSchedule: sameStation.length + 1,
    sameStationOtherEntries: alsoOn,
    notInData: [
      ...(b.powerKw === undefined ? ["transmitter power"] : []),
      ...(b.beam === undefined ? ["beam direction"] : []),
      ...NOT_IN_DATA,
    ],
    mufMHz:
      best?.prediction.mufKhz === undefined ? undefined : round(best.prediction.mufKhz / 1000, 1),
    mode: slot.band.mode,
    stepKhz: slot.band.stepKhz,
    timeline: slot.samples.map((s) => ({
      t: hhmm(s.at),
      score: round(s.prediction.score),
      level: s.prediction.level,
      dark: s.prediction.darkness === undefined ? undefined : round(s.prediction.darkness, 1),
    })),
    reasonsAtBest: (best?.prediction.reasons ?? []).slice(0, 6).map((r) => ({
      effect: round(r.effect),
      text: reasonText(r, b.target, labels),
    })),
    sameFrequencyOverlap: others,
    nearbyFrequencies: neighbours,
  };
};

// ---- get_conditions --------------------------------------------------------

const asDate = (v: unknown): Date | undefined => {
  if (v instanceof Date && !Number.isNaN(v.getTime())) return v;
  if (typeof v === "number" || typeof v === "string") {
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? undefined : d;
  }
  return undefined;
};

const placeAndSun = (ctx: AssistantContext) => {
  const { place, window } = ctx;
  const out: Record<string, unknown> = {
    label: place.label,
    lat: round(place.lat, 2),
    lon: round(place.lon, 2),
    source: place.source,
    timeZone: localZone(),
    window: `${hhmm(window.from)}-${hhmm(window.to)} local`,
    windowUtc: `${window.from.toISOString().slice(11, 16)}-${window.to.toISOString().slice(11, 16)} UTC`,
  };
  if (ctx.at) out.selectedTime = `${hhmm(ctx.at)} local`;
  // The sun events inside the window, in order (it may cross midnight).
  const from = window.from.getTime();
  const to = window.to.getTime();
  const events: { t: Date; k: string }[] = [];
  for (let d = -1; d <= 1; d++) {
    const t = sunTimes(place.lat, place.lon, new Date(from + d * 86_400_000));
    for (const k of ["dawn", "sunrise", "sunset", "dusk"] as const) {
      const at = asDate(t[k]);
      if (at && at.getTime() >= from && at.getTime() < to) events.push({ t: at, k });
    }
  }
  events.sort((a, b) => a.t.getTime() - b.t.getTime());
  out.sunLocal =
    events.length > 0
      ? events.map((e) => `${e.k} ${hhmm(e.t)}`)
      : "no sunrise or sunset in this window";
  out.sunNote =
    "dusk = end of civil twilight. Shortwave from ~7 MHz down opens for distant stations as the sun sets over the path; by day it carries only stations from the region, and the bands above ~13 MHz carry the distant ones. Mediumwave is ground wave only by day.";
  return out;
};

/** The context's conditions; fetched once through the configured ports if the planner has none. */
const conditionsFor = async (
  ctx: AssistantContext,
  signal?: AbortSignal,
): Promise<{ c: Conditions; fetchedLive: boolean }> => {
  const c = ctx.conditions;
  const haveSpace = c.sfi !== undefined || c.kp !== undefined;
  if (haveSpace && c.weather?.length) return { c, fetchedLive: false };
  const fresh = await fetchConditions(ctx.place, ctx.window, config.live, signal);
  return {
    c: {
      ...fresh,
      sfi: c.sfi ?? fresh.sfi,
      kp: c.kp ?? fresh.kp,
      weather: c.weather?.length ? c.weather : fresh.weather,
    },
    fetchedLive: true,
  };
};

const WMO: [number, string][] = [
  [95, "thunderstorm"],
  [80, "showers"],
  [71, "snow"],
  [61, "rain"],
  [51, "drizzle"],
  [45, "fog"],
  [3, "overcast"],
  [2, "partly cloudy"],
  [1, "mostly clear"],
  [0, "clear"],
];
const wmoText = (code: number): string => WMO.find(([c]) => code >= c)?.[1] ?? "unknown";

export const summariseWeather = (hours: readonly WeatherHour[], ctx: AssistantContext) => {
  const from = ctx.window.from.getTime() - 3_600_000;
  const to = ctx.window.to.getTime() + 3_600_000;
  const inWin = hours.filter((h) => {
    const t = Date.parse(h.time);
    return t >= from && t <= to;
  });
  if (inWin.length === 0) return { available: false, note: "No weather hours cover the window." };
  const thunder = inWin.filter((h) => h.code >= 95 && h.code <= 99);
  const maxCape = Math.max(...inWin.map((h) => h.cape ?? 0));
  const lightning = inWin.flatMap((h) =>
    h.lightningPotential === undefined ? [] : [h.lightningPotential],
  );
  const precip = inWin.reduce((a, h) => a + (h.precipitationMm ?? 0), 0);
  const temps = inWin.flatMap((h) => (h.temperatureC === undefined ? [] : [h.temperatureC]));
  return {
    available: true,
    timeZone: localZone(),
    thunderstormHours: thunder.length,
    thunderstormAt: thunder.slice(0, 4).map((h) => hhmm(new Date(h.time))),
    maxCapeJkg: round(maxCape),
    capeNote:
      maxCape >= 1000
        ? "high CAPE: thunderstorms possible nearby"
        : maxCape >= 300
          ? "some convective energy"
          : "stable air",
    ...(lightning.length > 0 ? { maxLightningPotentialJkg: round(Math.max(...lightning), 1) } : {}),
    totalPrecipMm: round(precip, 1),
    ...(temps.length > 0
      ? { tempC: `${round(Math.min(...temps))}..${round(Math.max(...temps))}` }
      : {}),
    hourly: inWin.slice(0, 10).map((h) => ({
      t: hhmm(new Date(h.time)),
      sky: wmoText(h.code),
      cape: round(h.cape ?? 0),
      mm: round(h.precipitationMm ?? 0, 1),
    })),
    meaning:
      "Weather barely affects the ionosphere. It mostly affects local NOISE: thunderstorms within a few hundred km add crackling static (lightning), strongest on LW/MW and low shortwave (below ~8 MHz), and worst in the afternoon and evening.",
  };
};

const weatherOf = (c: Conditions, ctx: AssistantContext) => {
  const source = config.live.weather.meta.name;
  if (!c.weather?.length) {
    return { available: false, source, problems: c.errors.slice(0, 3) };
  }
  return {
    source,
    ...summariseWeather(c.weather, ctx),
    summary: summarizeConditions({ ...c, sfi: undefined, kp: undefined }, ctx.window),
  };
};

const sfiMeaning = (v: number): string =>
  v >= 150
    ? "high: upper bands (21-28 MHz) can open by day, nights stay good on lower bands"
    : v >= 100
      ? "moderate: bands up to ~17 MHz usable by day, evening favours 41-60 m"
      : "low: the ionosphere is weak, expect the lower bands (49/60/75 m) to do the work after dark";

const kpMeaning = (v: number): string =>
  v >= 5
    ? "geomagnetic storm: shortwave paths, especially via high latitudes, are degraded"
    : v >= 4
      ? "unsettled: some fading and weaker polar paths"
      : "quiet: no geomagnetic disturbance expected";

const spaceWeatherOf = (c: Conditions, ctx: AssistantContext) => {
  const { sfi, kp } = c;
  return {
    sfi: sfi === undefined ? "unavailable" : round(sfi),
    ...(sfi === undefined ? {} : { sfiMeaning: sfiMeaning(sfi) }),
    kp: kp === undefined ? "unavailable" : round(kp, 1),
    ...(kp === undefined ? {} : { kpMeaning: kpMeaning(kp) }),
    summary: summarizeConditions({ ...c, weather: undefined }, ctx.window),
    source: config.live.spaceWeather.meta.name,
    ...(c.errors.length > 0 ? { fetchProblems: c.errors.slice(0, 3) } : {}),
  };
};

/** The receiver's tips for listening to broadcasts on shortwave and mediumwave. */
const broadcastTips = () =>
  Object.fromEntries(
    Object.entries(config.receiver.assistantTips).filter(([topic]) => ["AM", "MW"].includes(topic)),
  );

const ABOUT = ["place", "weather", "space_weather"] as const;
export interface ConditionsInput {
  about: readonly (typeof ABOUT)[number][];
}

/** Place and sun, weather, space weather: the parts the model asks for, from one fetch. */
export const getConditions = async (
  { about }: ConditionsInput,
  ctx: AssistantContext,
  signal?: AbortSignal,
) => {
  const live = about.some((x) => x !== "place") ? await conditionsFor(ctx, signal) : undefined;
  return {
    ...(about.includes("place") ? { place: placeAndSun(ctx) } : {}),
    ...(live && about.includes("weather") ? { weather: weatherOf(live.c, ctx) } : {}),
    ...(live && about.includes("space_weather")
      ? { spaceWeather: spaceWeatherOf(live.c, ctx) }
      : {}),
    ...(live?.fetchedLive ? { fetchedLive: true } : {}),
    // For the tips of a forecast, so that its text can be written before the stations are shown.
    ...(about.length === ABOUT.length ? { radioTips: broadcastTips() } : {}),
  };
};

// ---- get_radio_tips --------------------------------------------------------

export interface TipsInput {
  mode?: string | undefined;
  khz?: number | undefined;
}

export const getRadioTips = (input: TipsInput) => {
  const rx = config.receiver;
  const tips = rx.assistantTips;
  const modes = Object.keys(tips);
  const out: Record<string, unknown> = { receiver: rx.label };
  const key = input.mode;
  if (key !== undefined && tips[key] === undefined) {
    out.error = `No tip for "${key}". Available topics: ${modes.join(", ")}.`;
  } else if (key !== undefined) {
    out.mode = key;
    out.tips = tips[key];
  }
  if (tips.files) out.files = tips.files;
  if (input.khz !== undefined) {
    const band = config.region.bandPlan.find(
      (b) => input.khz! >= b.fromKhz && input.khz! <= b.toKhz,
    );
    if (band) {
      const mode = (
        input.mode && ["AM", "FM", "USB", "LSB"].includes(input.mode) ? input.mode : band.mode
      ) as Band["mode"];
      out.tuning = {
        khz: input.khz,
        band: band.label,
        ...rx.tuningHint({ khz: input.khz, mode, band }),
      };
    } else out.tuning = { error: `${input.khz} kHz is not in a known band of this region.` };
  }
  return out;
};

// ---- Tool specs ------------------------------------------------------------

const hhmmSchema = z
  .string()
  .regex(/^\d{1,2}:\d{2}$/u)
  .describe('Local time "HH:MM"');

export const SCHEMAS = {
  // One tool with an argument, not three without: a small model (gemma4:12b with
  // reasoning off) writes broken arguments when a tool takes none.
  get_conditions: z.object({
    about: z.array(z.enum(ABOUT)).min(1).describe("What you need; for a forecast all three"),
  }),
  list_candidates: z.object({
    band: z
      .string()
      .optional()
      .describe(
        `A band of the radio or a broadcast band: ${BAND_NAMES.join(", ")}. Or a range in kHz such as "5900-6200"`,
      ),
    language: z.string().optional().describe('Language name such as "English" or "German"'),
    minLevel: z.enum(["likely", "possible"]).optional(),
    fromLocal: hhmmSchema.optional(),
    toLocal: hhmmSchema.optional(),
    include: z
      .enum(["utility"])
      .optional()
      .describe("Also list utility stations (weather, coast, aeronautical, number stations)"),
    limit: z.number().int().min(1).max(40).optional().describe("Default 15, max 40"),
  }),
  get_broadcast: z.object({ id: z.string().describe("id from list_candidates") }),
  show_picks: z.object({
    picks: z
      .array(
        z.object({
          id: z.string().describe("id from list_candidates or get_broadcast"),
          reason: z.string().optional().describe("Why to try it, at most 10 words"),
        }),
      )
      .min(1)
      .describe(`Best first, at most ${MAX_PICKS}`),
  }),
  get_radio_tips: z.object({
    mode: z
      .string()
      .optional()
      .describe(`Topic or mode: ${Object.keys(config.receiver.assistantTips).join(", ")}`),
    khz: z.number().optional().describe("Also return the exact tuning hint for this frequency"),
  }),
} as const;

export const DESCRIPTIONS: Record<keyof typeof SCHEMAS, string> = {
  get_conditions: `place: the receiver's location, local time zone, the window (the next hours), the selected time and the sun events in the window. weather: hourly weather near the receiver (${config.live.weather.meta.name}) with thunderstorms, CAPE, lightning potential and precipitation, which mainly matter for local noise. space_weather: current solar flux (SFI) and planetary Kp index (${config.live.spaceWeather.meta.name}), with plain meaning.`,
  list_candidates:
    "Top broadcasts and ham/utility activity for the window, best first, with local times, kHz, language and reasons. Optional filters. Digital transmissions and jammers are left out, because an analogue radio only hears noise there. Utility stations (service: utility) are listed only with include: utility; ask for them only when the listener does.",
  get_broadcast:
    "Everything the schedule says about one broadcast id: decoded language, target and country, UTC and local times, validity, status, last heard, the transmitter site (name, coordinates, distance, bearing from the listener, azimuth toward the listener), the station's other schedule entries, score over time, reasons, MUF, other broadcasts on the same and nearby frequencies, and what the data does not contain.",
  show_picks:
    "Shows the listener the broadcasts you recommend as cards with kHz, station, language, time and score, which they can open and add to their list. Call it once per answer that recommends stations, instead of listing them in the text.",
  get_radio_tips: `Concise settings for the configured receiver (${config.receiver.label}) for a mode or topic, and for a given kHz.`,
};

/** Runs a tool by name against a context. Used by the agent and by tests. */
export const runTool = async (
  name: keyof typeof SCHEMAS,
  input: unknown,
  ctx: AssistantContext,
  signal?: AbortSignal,
): Promise<unknown> => {
  const parsed = SCHEMAS[name].parse(input ?? {});
  switch (name) {
    case "get_conditions":
      return getConditions(parsed as ConditionsInput, ctx, signal);
    case "list_candidates":
      return listCandidates(parsed as ListInput, ctx);
    case "get_broadcast":
      return getBroadcast(parsed as { id: string }, ctx);
    case "show_picks":
      return showPicks(parsed as PicksInput, ctx).output;
    case "get_radio_tips":
      return getRadioTips(parsed as TipsInput);
  }
};
