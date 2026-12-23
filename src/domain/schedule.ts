// Browser-side schedule logic on the normalized schedule: which broadcasts are
// on air in a window, with predictions. Knows nothing about any one source.
import type { PathPredictor } from "../ports/index.ts";
import { decodeSchedule, type StoredSchedule } from "./schedule-codec.ts";
import type {
  AirTime,
  Band,
  Level,
  Mode,
  NormalizedBroadcast,
  NormalizedSchedule,
  Place,
  PredictionSample,
  Reason,
  RuntimeBroadcast,
  RuntimeSchedule,
  Slot,
  Window,
} from "./types.ts";

const MIN = 60_000;
const DAY = 86_400_000;

/** Fetches one source's schedule file and gives every broadcast an id ("eibi:12"). */
export async function loadSchedule(url: string): Promise<RuntimeSchedule> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load schedule data (${res.status})`);
  const s = decodeSchedule((await res.json()) as StoredSchedule);
  return {
    ...s,
    broadcasts: s.broadcasts.map((b, i) => ({ ...b, id: `${s.id}:${i}` })),
  };
}

/** One schedule from several sources (sites and labels are merged; later sources win clashes). */
export function mergeSchedules(list: readonly RuntimeSchedule[]): RuntimeSchedule {
  if (list.length === 1) return list[0];
  return {
    id: list.map((s) => s.id).join("+"),
    ...(list.some((s) => s.powerListed) ? { powerListed: true as const } : {}),
    broadcasts: list.flatMap((s) => s.broadcasts),
    sites: Object.assign({}, ...list.map((s) => s.sites)),
    labels: {
      lang: Object.assign({}, ...list.map((s) => s.labels.lang)),
      country: Object.assign({}, ...list.map((s) => s.labels.country)),
      target: Object.assign({}, ...list.map((s) => s.labels.target)),
    },
  };
}

export function codeName(map: Readonly<Record<string, string>>, code: string): string {
  return map[code] ?? code;
}

/** "Ukrainian: Ukraine (32m), …" → "Ukrainian"; "Spanish/Castellano" → "Spanish". */
export const shortName = (label: string): string => label.split(/[:(/]/)[0].trim() || label;

/** A reason in words: the model names target areas by their codes ("WEu"). */
export function reasonText(
  reason: Reason,
  target: NormalizedBroadcast["target"],
  labels: RuntimeSchedule["labels"],
): string {
  if (!reason.code?.startsWith("target")) return reason.text;
  const codes = new Set([target.key, ...target.tags]);
  return reason.text.replace(/[\w-]+/gu, (word) =>
    codes.has(word) ? shortName(labels.target[word] ?? labels.country[word] ?? word) : word,
  );
}

/**
 * The power of a shortwave transmitter in words. Undefined where no register was
 * read. Under 20 kW no number: small stations register it too loosely.
 */
export function powerText(
  b: Pick<NormalizedBroadcast, "khz" | "powerKw">,
  schedule: Pick<NormalizedSchedule, "powerListed">,
): string | undefined {
  if (b.powerKw !== undefined)
    return b.powerKw < 20 ? "under 20 kW" : `${b.powerKw.toLocaleString("en")} kW`;
  return schedule.powerListed && b.khz >= 1710 ? "power not registered" : undefined;
}

/** The language keys of a schedule entry: "D,E" lists two. */
export const langCodes = (lang: string): string[] =>
  lang
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

/**
 * The mode to receive an entry in. Schedules rarely say: utility stations use
 * single sideband (upper, by convention), broadcasters AM unless named "USB".
 */
export const listenMode = (b: Pick<RuntimeBroadcast, "station" | "service">): Mode =>
  b.service === "utility" || /\bUSB\b/u.test(b.station) ? "USB" : "AM";

// ------------------------------------------------------------------ text

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const niceDate = (iso: string, withYear = false): string => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTH_NAMES[m - 1]}${withYear ? ` ${y}` : ""}`;
};

/** Short note for entries the UI should flag; undefined for regular schedules. */
export function statusText(b: Pick<RuntimeBroadcast, "status">): string | undefined {
  switch (b.status) {
    case "irregular":
      return "Irregular schedule";
    case "test":
      return "Test transmission";
    case "tentative":
      return "Tentative, unconfirmed";
    default:
      return undefined;
  }
}

/** When a broadcast is on air, in plain words: days, dates, validity, status. */
export function scheduleText(
  b: Pick<RuntimeBroadcast, "utcWeekdays" | "dates" | "valid" | "status">,
): string {
  const parts: string[] = [];
  if (b.dates?.length) {
    const d = b.dates;
    parts.push(
      d.length <= 4
        ? `On ${d.map((x) => niceDate(x)).join(", ")} (UTC)`
        : `On ${d.length} dates, ${niceDate(d[0])} to ${niceDate(d[d.length - 1])} (UTC)`,
    );
  } else if (b.utcWeekdays === undefined || b.utcWeekdays === 127) {
    parts.push("Daily");
  } else {
    const days = DAY_NAMES.filter((_, i) => b.utcWeekdays! & (1 << i));
    parts.push(`${days.join(", ")} (UTC days)`);
  }
  if (b.valid) parts.push(`${niceDate(b.valid.from, true)} to ${niceDate(b.valid.to, true)} only`);
  const status = statusText(b);
  if (status) parts.push(status.toLowerCase());
  return parts.join(", ");
}

/** "2025-05" → "May 2025". */
export function lastHeardText(ym?: string): string | undefined {
  const m = ym?.match(/^(\d{4})-(\d{2})$/);
  return m ? `${MONTH_NAMES[Number(m[2]) - 1] ?? m[2]} ${m[1]}` : ym;
}

/** Whole years since a "last heard" month. */
export function yearsSince(ym: string, now: Date): number {
  const [y, m] = ym.split("-").map(Number);
  return Math.floor((now.getFullYear() * 12 + now.getMonth() + 1 - (y * 12 + m)) / 12);
}

// ------------------------------------------------------------------- days

/**
 * Is the broadcast scheduled on the UTC calendar day containing `utcDay`?
 * (Time of day is ignored.)
 */
export function isActiveOn(b: NormalizedTiming, utcDay: Date): boolean {
  const iso = utcDay.toISOString().slice(0, 10);
  if (b.valid && (iso < b.valid.from || iso > b.valid.to)) return false;
  if (b.dates) return b.dates.includes(iso);
  if (b.utcWeekdays === undefined) return true;
  return (b.utcWeekdays & (1 << ((utcDay.getUTCDay() + 6) % 7))) !== 0;
}

type NormalizedTiming = Pick<RuntimeBroadcast, "utcWeekdays" | "dates" | "valid">;

// ----------------------------------------------------------------- occurrences

/** Every on-air interval of `b` that intersects `window`, clipped to it. */
export function occurrences(b: AirTime, window: Window): Window[] {
  const out: Window[] = [];
  const w0 = window.from.getTime();
  const w1 = window.to.getTime();
  if (!(w1 > w0)) return out;
  const len = (b.endUtc > b.startUtc ? b.endUtc : b.endUtc + 1440) - b.startUtc;
  // A broadcast belongs to the UTC day it starts on; start one day early for midnight crossers.
  const firstDay = Math.floor(w0 / DAY) * DAY - DAY;
  for (let day = firstDay; day <= w1; day += DAY) {
    const start = day + b.startUtc * MIN;
    const end = start + len * MIN;
    if (end <= w0 || start >= w1) continue;
    if (!isActiveOn(b, new Date(day))) continue;
    out.push({ from: new Date(Math.max(start, w0)), to: new Date(Math.min(end, w1)) });
  }
  return out;
}

// --------------------------------------------------------------- transmissions

interface Part {
  readonly broadcast: RuntimeBroadcast;
  readonly from: number;
  to: number;
}

/** Split only the forecast, never the programme, at changes in the register.
 * The broadcast and each registration can start on different UTC days. */
function registeredParts(part: Part): Part[] {
  const b = part.broadcast;
  if (!b.transmitterHours) return [part];
  const window = { from: new Date(part.from), to: new Date(part.to) };
  const hits = b.transmitterHours.flatMap((h) =>
    occurrences(h, window).map(({ from, to }) => ({
      from: from.getTime(),
      to: to.getTime(),
      broadcast: { ...b, powerKw: h.powerKw, beam: h.beam, powerFromSite: undefined },
    })),
  );
  // The first matching entry wins. Fill any gaps with the site estimate.
  return [...hits, part];
}

/** One stretch on air: the entries of one station that follow each other without a gap. */
interface Transmission {
  readonly parts: Part[];
  to: number;
}

/** Entries that are one service to a listener: same frequency, station, language, target and site. */
const serviceKey = (b: RuntimeBroadcast): string =>
  [b.khz, b.station, b.lang, b.target.key, b.siteKey ?? ""].join("|");

/**
 * What is on air in `window`, with entries joined where one ends as the next of
 * the same service begins. Schedules cut a round-the-clock service at 00:00 UTC;
 * a listener hears no break there.
 */
function transmissions(schedule: RuntimeSchedule, window: Window): Transmission[] {
  const w0 = window.from.getTime();
  const w1 = window.to.getTime();
  const wide: Window = { from: new Date(w0), to: new Date(w1 + DAY) };
  const byService = new Map<string, Part[]>();
  for (const broadcast of schedule.broadcasts) {
    for (const o of occurrences(broadcast, wide)) {
      const key = serviceKey(broadcast);
      const part = { broadcast, from: o.from.getTime(), to: o.to.getTime() };
      const l = byService.get(key);
      if (l) l.push(part);
      else byService.set(key, [part]);
    }
  }
  const out: Transmission[] = [];
  for (const parts of byService.values()) {
    parts.sort((a, b) => a.from - b.from || b.to - a.to);
    let cur: Transmission | undefined;
    for (const p of parts) {
      if (cur && p.from <= cur.to) {
        cur.parts.push(p);
        cur.to = Math.max(cur.to, p.to);
      } else {
        if (p.from >= w1) break;
        cur = { parts: [p], to: p.to };
        out.push(cur);
      }
    }
  }
  return out;
}

// ----------------------------------------------------------------------- slots

const LEVEL_RANK: Record<Level, number> = { unlikely: 0, possible: 1, likely: 2 };

/**
 * One Slot per transmission inside the window, sampled at the start,
 * every `stepMin` minutes, at entry changes and just before the end. Sorted by best score.
 * `predictor` comes from IonospherePort.prepare(); `bandFor` from the region's band plan.
 */
export function buildSlots(
  schedule: RuntimeSchedule,
  rx: Place,
  window: Window,
  predictor: PathPredictor,
  bandFor: (khz: number) => Band | undefined,
  stepMin = 30,
): Slot[] {
  const slots: Slot[] = [];
  const bandCache = new Map<number, Band | undefined>();
  const step = Math.max(1, stepMin) * MIN;
  const w1 = window.to.getTime();
  for (const { parts, to } of transmissions(schedule, window)) {
    const b = parts[0].broadcast;
    let band = bandCache.get(b.khz);
    if (band === undefined && !bandCache.has(b.khz)) {
      band = bandFor(b.khz);
      bandCache.set(b.khz, band);
    }
    if (!band) continue;
    const site = b.siteKey ? schedule.sites[b.siteKey] : undefined;
    const t0 = parts[0].from;
    const t1 = Math.min(to, w1);
    const entries = parts.flatMap(registeredParts);
    const times = new Set<number>();
    for (let t = t0; t < t1; t += step) times.add(t);
    // A beam can turn between regular samples. For overlapping rows the
    // next entry can take over at the end of the earlier one.
    for (const part of entries) {
      if (part.from < t1) times.add(part.from);
      if (part.to < t1) times.add(part.to);
    }
    const ordered = [...times].toSorted((x, y) => x - y);
    const lastT = t1 - MIN;
    if (lastT - ordered[ordered.length - 1] >= 5 * MIN) ordered.push(lastT);
    const samples: PredictionSample[] = [];
    let best = -1;
    let bestLevel: Level = "unlikely";
    for (const t of ordered) {
      const at = new Date(t);
      const on = entries.find((p) => p.from <= t && t < p.to)?.broadcast ?? b;
      const prediction = predictor({
        tx: site,
        rx,
        khz: b.khz,
        at,
        targetTags: on.target.areas ?? on.target.tags,
        status: on.status,
        lastHeard: on.lastHeard,
        beam: on.beam,
        powerKw: on.powerKw ?? (schedule.powerListed ? "unlisted" : undefined),
      });
      samples.push({ at, prediction, broadcast: on });
      if (prediction.score > best) best = prediction.score;
      if (LEVEL_RANK[prediction.level] > LEVEL_RANK[bestLevel]) bestLevel = prediction.level;
    }
    slots.push({
      broadcast: samples[0]?.broadcast ?? b,
      band,
      from: new Date(t0),
      to: new Date(t1),
      ...(to < w1 + DAY ? { end: new Date(to) } : {}),
      samples,
      best: Math.max(best, 0),
      bestLevel,
    });
  }
  slots.sort((a, b) => b.best - a.best || a.from.getTime() - b.from.getTime());
  return slots;
}
