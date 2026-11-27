// Browser-side schedule logic on the normalized schedule: which broadcasts are
// on air in a window, with predictions. Knows nothing about any one source.
import type { PathPredictor } from "../ports/index.ts";
import { decodeSchedule, type StoredSchedule } from "./schedule-codec.ts";
import type {
  Band,
  Level,
  Place,
  PredictionSample,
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

/** "2025-05" → "05/2025". */
export function lastHeardText(ym?: string): string | undefined {
  const m = ym?.match(/^(\d{4})-(\d{2})$/);
  return m ? `${m[2]}/${m[1]}` : ym;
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
type Timed = NormalizedTiming & Pick<RuntimeBroadcast, "startUtc" | "endUtc">;

// ----------------------------------------------------------------- occurrences

/** Every on-air interval of `b` that intersects `window`, clipped to it. */
export function occurrences(b: Timed, window: Window): Window[] {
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

// ----------------------------------------------------------------------- slots

const LEVEL_RANK: Record<Level, number> = { unlikely: 0, possible: 1, likely: 2 };

/**
 * One Slot per on-air occurrence inside the window, sampled at the start,
 * every `stepMin` minutes, and just before the end. Sorted by best score.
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
  for (const b of schedule.broadcasts) {
    let band = bandCache.get(b.khz);
    if (band === undefined && !bandCache.has(b.khz)) {
      band = bandFor(b.khz);
      bandCache.set(b.khz, band);
    }
    if (!band) continue;
    const occ = occurrences(b, window);
    if (!occ.length) continue;
    const site = b.siteKey ? schedule.sites[b.siteKey] : undefined;
    for (const o of occ) {
      const t0 = o.from.getTime();
      const t1 = o.to.getTime();
      const times: number[] = [];
      for (let t = t0; t < t1; t += step) times.push(t);
      const lastT = Math.max(t0, t1 - MIN);
      if (times[times.length - 1] !== lastT && lastT - times[times.length - 1] >= 5 * MIN)
        times.push(lastT);
      const samples: PredictionSample[] = [];
      let best = -1;
      let bestLevel: Level = "unlikely";
      for (const t of times) {
        const at = new Date(t);
        const prediction = predictor({
          tx: site,
          rx,
          khz: b.khz,
          at,
          targetTags: b.target.tags,
          status: b.status,
          lastHeard: b.lastHeard,
        });
        samples.push({ at, prediction });
        if (prediction.score > best) best = prediction.score;
        if (LEVEL_RANK[prediction.level] > LEVEL_RANK[bestLevel]) bestLevel = prediction.level;
      }
      slots.push({
        broadcast: b,
        band,
        from: o.from,
        to: o.to,
        samples,
        best: Math.max(best, 0),
        bestLevel,
      });
    }
  }
  slots.sort((a, b) => b.best - a.best || a.from.getTime() - b.from.getTime());
  return slots;
}
