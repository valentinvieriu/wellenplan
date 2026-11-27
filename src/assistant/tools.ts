// The assistant's tools. Each one reads the AssistantContext (or fetches live
// data directly from a CORS-enabled public API) and returns a COMPACT object:
// capped rows, rounded numbers, so small local models cope.

import { z } from "zod";
import type { Activity, AssistantContext, Reason, Slot, WeatherHour } from "../domain/types.ts";
import { scheduleText } from "../domain/schedule.ts";
import { sunTimes } from "../domain/sun.ts";
import { hhmm, localZone } from "./format.ts";
import { RADIO_TIPS } from "./tips.ts";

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

const topReasons = (reasons: readonly Reason[], n = 2): string[] =>
  reasons
    .toSorted((a, b) => Math.abs(b.effect) - Math.abs(a.effect))
    .slice(0, n)
    .map((r) => r.text);

// ---- list_candidates -------------------------------------------------------

export interface CandidateRow {
  readonly id: string;
  readonly kHz: number;
  readonly band: string;
  readonly station: string;
  readonly language: string;
  readonly target: string;
  readonly local: string;
  readonly score: number;
  readonly level: string;
  readonly km?: number;
  readonly why: string[];
  readonly activity?: true;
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
  // Test the slot as-is and shifted by a day, so evenings crossing midnight match.
  return [0, 1440].some((shift) => a + shift < hi && b + shift > lo);
};

const bandMatches = (label: string, id: string, query: string | undefined): boolean => {
  if (!query) return true;
  const norm = (s: string) => s.toLowerCase().replaceAll(/\s+/gu, "");
  const q = norm(query);
  return norm(label).includes(q) || norm(id).includes(q);
};

export const candidateRow = (slot: Slot, ctx: AssistantContext): CandidateRow => {
  const b = slot.broadcast;
  const best = bestSample(slot);
  const lang = ctx.schedule.labels.lang[b.lang] ?? b.lang;
  const target = ctx.schedule.labels.target[b.target.key] ?? b.target.key;
  return {
    id: b.id,
    kHz: b.khz,
    band: slot.band.label,
    station: b.station,
    language: lang,
    target,
    local: `${hhmm(slot.from)}-${hhmm(slot.to)}`,
    score: round(slot.best),
    level: slot.bestLevel,
    ...(best?.prediction.distanceKm === undefined
      ? {}
      : { km: round(best.prediction.distanceKm, -1) }),
    why: topReasons(best?.prediction.reasons ?? []),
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
  limit?: number | undefined;
}

export const listCandidates = (input: ListInput, ctx: AssistantContext) => {
  const limit = Math.min(Math.max(Math.round(input.limit ?? 15), 1), 40);
  const from = parseHHMM(input.fromLocal);
  const to = parseHHMM(input.toLocal);
  const lang = input.language?.trim().toLowerCase();
  const minScore = input.minLevel === "likely" ? 2 : input.minLevel === "possible" ? 1 : 0;
  const rank = (level: string) => (level === "likely" ? 2 : level === "possible" ? 1 : 0);

  const matching = ctx.slots
    .filter((s) => bandMatches(s.band.label, s.band.id, input.band))
    .filter((s) => rank(s.bestLevel) >= minScore)
    .filter((s) => overlapsLocal(s.from, s.to, from, to))
    .filter((s) => {
      if (!lang) return true;
      const b = s.broadcast;
      const name = (ctx.schedule.labels.lang[b.lang] ?? "").toLowerCase();
      return name.includes(lang) || b.lang.toLowerCase() === lang;
    })
    .toSorted((a, b) => b.best - a.best);

  const rows = matching.slice(0, limit).map((s) => candidateRow(s, ctx));
  const acts = ctx.activities
    .filter((a) => !lang && bandMatches(a.band.label, a.band.id, input.band))
    .filter((a) => overlapsLocal(a.from, a.to, from, to))
    .map(activityRow)
    .filter((r) => rank(r.level) >= minScore)
    .toSorted((a, b) => b.score - a.score)
    .slice(0, Math.min(5, limit));

  return {
    timeZone: localZone(),
    totalMatching: matching.length,
    shown: rows.length,
    note: "Times are local. score 0-100 is a heuristic. Rows with activity:true are unscheduled ham/utility activity, not broadcasts.",
    candidates: rows,
    activities: acts,
  };
};

// ---- get_broadcast ---------------------------------------------------------

export const getBroadcast = (input: { id: string }, ctx: AssistantContext) => {
  const slot = ctx.slots.find((s) => s.broadcast.id === input.id);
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
  const b = slot.broadcast;
  const first = slot.samples[0]?.prediction;
  const best = bestSample(slot);
  const others = ctx.slots
    .filter(
      (s) =>
        s.broadcast.id !== b.id &&
        Math.abs(s.broadcast.khz - b.khz) < 1 &&
        s.from < slot.to &&
        s.to > slot.from,
    )
    .slice(0, 6)
    .map((s) => ({
      id: s.broadcast.id,
      station: s.broadcast.station,
      language: ctx.schedule.labels.lang[s.broadcast.lang] ?? s.broadcast.lang,
      local: `${hhmm(s.from)}-${hhmm(s.to)}`,
    }));
  const neighbours = ctx.slots
    .filter(
      (s) =>
        s.broadcast.id !== b.id &&
        s.broadcast.khz !== b.khz &&
        Math.abs(s.broadcast.khz - b.khz) <= 5 &&
        s.from < slot.to &&
        s.to > slot.from,
    )
    .slice(0, 4)
    .map((s) => `${s.broadcast.khz} kHz ${s.broadcast.station}`);
  return {
    ...candidateRow(slot, ctx),
    country: ctx.schedule.labels.country[b.country] ?? b.country,
    days: scheduleText(b),
    transmitterSite: b.siteKey ? { key: b.siteKey, guessed: b.siteGuessed === true } : undefined,
    bearingDeg:
      best?.prediction.bearingDeg === undefined ? undefined : round(best.prediction.bearingDeg),
    mufMHz: first?.mufKhz === undefined ? undefined : round(first.mufKhz / 1000, 1),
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
      text: r.text,
    })),
    sameFrequencyOverlap: others,
    nearbyFrequencies: neighbours,
  };
};

// ---- get_location ----------------------------------------------------------

const asDate = (v: unknown): Date | undefined => {
  if (v instanceof Date && !Number.isNaN(v.getTime())) return v;
  if (typeof v === "number" || typeof v === "string") {
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? undefined : d;
  }
  return undefined;
};

export const getLocation = async (ctx: AssistantContext) => {
  const { place, window } = ctx;
  const out: Record<string, unknown> = {
    place: {
      label: place.label,
      lat: round(place.lat, 2),
      lon: round(place.lon, 2),
      source: place.source,
    },
    timeZone: localZone(),
    window: `${hhmm(window.from)}-${hhmm(window.to)} local`,
    windowUtc: `${window.from.toISOString().slice(11, 16)}-${window.to.toISOString().slice(11, 16)} UTC`,
  };
  const t = sunTimes(place.lat, place.lon, window.from);
  const sun: Record<string, string> = {};
  for (const k of ["sunrise", "sunset", "dusk", "dawn"] as const) {
    const d = asDate(t[k]);
    if (d) sun[k] = hhmm(d);
  }
  out.sunLocal =
    Object.keys(sun).length > 0 ? sun : "no sunrise/sunset on this day (polar day or night)";
  out.sunNote =
    "dusk = end of civil twilight; shortwave bands from ~7 MHz down open as the sun sets over the path.";
  return out;
};

// ---- get_weather -----------------------------------------------------------

interface OpenMeteo {
  hourly?: {
    time?: string[];
    weather_code?: number[];
    cape?: number[];
    precipitation?: number[];
    temperature_2m?: number[];
    wind_speed_10m?: number[];
  };
}

const fetchWeather = async (
  ctx: AssistantContext,
  signal?: AbortSignal,
): Promise<WeatherHour[]> => {
  const { lat, lon } = ctx.place;
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}` +
    "&hourly=weather_code,cape,precipitation,temperature_2m,wind_speed_10m&timezone=UTC&forecast_days=2";
  const res = await fetch(url, signal ? { signal } : {});
  if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
  const h = ((await res.json()) as OpenMeteo).hourly;
  const times = h?.time ?? [];
  return times.map((t, i) => ({
    time: `${t}:00Z`.replace(/:00:00Z$/u, ":00Z"),
    code: h?.weather_code?.[i] ?? 0,
    ...(h?.cape?.[i] === undefined ? {} : { cape: h.cape[i] }),
    ...(h?.precipitation?.[i] === undefined ? {} : { precipitationMm: h.precipitation[i] }),
    ...(h?.temperature_2m?.[i] === undefined ? {} : { temperatureC: h.temperature_2m[i] }),
  }));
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
  const capes = inWin.map((h) => h.cape ?? 0);
  const maxCape = Math.max(...capes);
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
      "Weather barely affects the ionosphere. It mostly affects local NOISE: thunderstorms within a few hundred km add crackling static, strongest on LW/MW and low shortwave (below ~8 MHz) and in the evening.",
  };
};

export const getWeather = async (ctx: AssistantContext, signal?: AbortSignal) => {
  let hours = ctx.conditions.weather;
  let refetched = false;
  if (!hours || hours.length === 0) {
    try {
      hours = await fetchWeather(ctx, signal);
      refetched = true;
    } catch (error) {
      return { available: false, error: error instanceof Error ? error.message : String(error) };
    }
  }
  return { ...summariseWeather(hours, ctx), ...(refetched ? { fetchedLive: true } : {}) };
};

// ---- get_space_weather -----------------------------------------------------

const lastNumber = (rows: unknown[], pick: (row: unknown) => unknown): number | undefined => {
  for (let i = rows.length - 1; i >= 0; i--) {
    const v = Number(pick(rows[i]));
    if (Number.isFinite(v) && pick(rows[i]) !== null && pick(rows[i]) !== "") return v;
  }
  return undefined;
};

export const parseFlux = (json: unknown): number | undefined =>
  Array.isArray(json) ? lastNumber(json, (r) => (r as { flux?: unknown } | null)?.flux) : undefined;

export const parseKp = (json: unknown): number | undefined => {
  if (!Array.isArray(json) || json.length === 0) return undefined;
  if (Array.isArray(json[0])) {
    const header = (json[0] as unknown[]).map((x) => String(x).toLowerCase());
    const idx = Math.max(header.indexOf("kp"), 1);
    return lastNumber(json.slice(1), (r) => (r as unknown[])[idx]);
  }
  return lastNumber(
    json,
    (r) =>
      (r as { Kp?: unknown; kp_index?: unknown } | null)?.Kp ??
      (r as { kp_index?: unknown } | null)?.kp_index,
  );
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

export const getSpaceWeather = async (ctx: AssistantContext, signal?: AbortSignal) => {
  let { sfi, kp } = ctx.conditions;
  let live = false;
  const opt = signal ? { signal } : {};
  if (sfi === undefined) {
    try {
      const r = await fetch("https://services.swpc.noaa.gov/json/f107_cm_flux.json", opt);
      sfi = parseFlux(await r.json());
      live = true;
    } catch {
      /* leave undefined */
    }
  }
  if (kp === undefined) {
    try {
      const r = await fetch(
        "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json",
        opt,
      );
      kp = parseKp(await r.json());
      live = true;
    } catch {
      /* leave undefined */
    }
  }
  return {
    sfi: sfi === undefined ? "unavailable" : round(sfi),
    ...(sfi === undefined ? {} : { sfiMeaning: sfiMeaning(sfi) }),
    kp: kp === undefined ? "unavailable" : round(kp, 1),
    ...(kp === undefined ? {} : { kpMeaning: kpMeaning(kp) }),
    source: "NOAA SWPC",
    ...(live ? { fetchedLive: true } : {}),
    ...(ctx.conditions.errors.length > 0
      ? { fetchProblems: ctx.conditions.errors.slice(0, 3) }
      : {}),
  };
};

// ---- get_radio_tips --------------------------------------------------------

export const getRadioTips = (input: { mode: "AM" | "FM" | "USB" | "LSB" | "MW" }) => ({
  mode: input.mode,
  tips: RADIO_TIPS[input.mode],
  general: RADIO_TIPS.general,
});

// ---- Tool specs ------------------------------------------------------------

const hhmmSchema = z
  .string()
  .regex(/^\d{1,2}:\d{2}$/u)
  .describe('Local time "HH:MM"');

export const SCHEMAS = {
  get_location: z.object({}),
  get_weather: z.object({}),
  get_space_weather: z.object({}),
  list_candidates: z.object({
    band: z.string().optional().describe('Band label such as "49 m", "MW", "41 m"'),
    language: z.string().optional().describe('Language name such as "English" or "German"'),
    minLevel: z.enum(["likely", "possible"]).optional(),
    fromLocal: hhmmSchema.optional(),
    toLocal: hhmmSchema.optional(),
    limit: z.number().int().min(1).max(40).optional().describe("Default 15, max 40"),
  }),
  get_broadcast: z.object({ id: z.string().describe("id from list_candidates") }),
  get_radio_tips: z.object({ mode: z.enum(["AM", "FM", "USB", "LSB", "MW"]) }),
} as const;

export const DESCRIPTIONS: Record<keyof typeof SCHEMAS, string> = {
  get_location:
    "The receiver's location, local time zone, the evening window, and local sunset/dusk times.",
  get_weather:
    "Hourly weather near the receiver for the window: thunderstorms, CAPE, precipitation. Mainly matters for local noise.",
  get_space_weather: "Current solar flux (SFI) and planetary Kp index, with plain meaning.",
  list_candidates:
    "Top broadcasts and ham/utility activity for the window, best first, with local times, kHz, language and reasons. Optional filters.",
  get_broadcast:
    "Full detail for one broadcast id: score over time, reasons, MUF, other broadcasts on the same frequency.",
  get_radio_tips: "Concise settings for the ATS Mini V4 (Berndt firmware) for a given mode.",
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
    case "get_location":
      return getLocation(ctx);
    case "get_weather":
      return getWeather(ctx, signal);
    case "get_space_weather":
      return getSpaceWeather(ctx, signal);
    case "list_candidates":
      return listCandidates(parsed as ListInput, ctx);
    case "get_broadcast":
      return getBroadcast(parsed as { id: string }, ctx);
    case "get_radio_tips":
      return getRadioTips(parsed as { mode: "AM" | "FM" | "USB" | "LSB" | "MW" });
  }
};
