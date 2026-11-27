// Browser-side schedule logic: which broadcasts are on air in a window, with predictions.
import { bandFor } from "./bands.ts";
import type {
  Band,
  Broadcast,
  Conditions,
  EibiDataset,
  Level,
  Place,
  Prediction,
  PredictionSample,
  Site,
  Slot,
  Window,
} from "./types.ts";

export type PredictFn = (
  b: Broadcast,
  site: Site | undefined,
  rx: Place,
  at: Date,
  c: Conditions,
) => Prediction;

const MIN = 60_000;
const DAY = 86_400_000;

/** Fetches eibi.json and restores fields the build script omits (ids, empty strings). */
export async function loadDataset(url: string): Promise<EibiDataset> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load schedule data (${res.status})`);
  const raw = (await res.json()) as EibiDataset;
  const broadcasts = (raw.broadcasts as unknown as Record<string, unknown>[]).map((r, i) => ({
    id: String(i),
    days: "",
    country: "",
    station: "",
    language: "",
    target: "",
    siteRemark: "",
    ...r,
  })) as unknown as Broadcast[];
  return { ...raw, broadcasts };
}

export function codeName(map: Readonly<Record<string, string>>, code: string): string {
  return map[code] ?? code;
}

// ------------------------------------------------------------------ days field

const DOW = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** (year, month 0-11, day of month, weekday 0=Sunday) */
type DayTest = (y: number, m: number, d: number, dow: number) => boolean;

const ALWAYS: DayTest = () => true;
const NEVER: DayTest = () => false;

function dowSet(tokens: string): Set<number> | undefined {
  // "Mo-Fr,Sa", "MoWeFr", "We-Mo", "Tu,Fr"
  const set = new Set<number>();
  const re = /(Mo|Tu|We|Th|Fr|Sa|Su)(?:-(Mo|Tu|We|Th|Fr|Sa|Su))?/y;
  let i = 0;
  while (i < tokens.length) {
    if (tokens[i] === ",") {
      i++;
      continue;
    }
    re.lastIndex = i;
    const m = re.exec(tokens);
    if (!m) return undefined;
    const a = DOW.indexOf(m[1]);
    if (m[2]) {
      const b = DOW.indexOf(m[2]);
      for (let d = a; ; d = (d + 1) % 7) {
        set.add(d);
        if (d === b) break;
      }
    } else set.add(a);
    i = re.lastIndex;
  }
  return set;
}

const daysCache = new Map<string, DayTest>();

function compileDays(days: string): DayTest {
  const s = days.trim();
  if (s === "") return ALWAYS;
  const lower = s.toLowerCase();
  if (["irr", "test", "tent", "usb", "lsb", "spur"].includes(lower))
    return lower === "spur" ? NEVER : ALWAYS;

  // Mo,Tu / Mo-Fr / MoWeFr / We-Mo
  const set = dowSet(s);
  if (set) return (_y, _m, _d, dow) => set.has(dow);

  // 1245 (1 = Monday ... 7 = Sunday)
  if (/^[1-7]+$/.test(s)) {
    const w = new Set(s.split("").map((c) => Number(c) % 7));
    return (_y, _m, _d, dow) => w.has(dow);
  }

  // Last7 = last Sunday of the month
  let m = s.match(/^Last([1-7])$/);
  if (m) {
    const want = Number(m[1]) % 7;
    return (y, mo, d, dow) => dow === want && d + 7 > new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  }

  // 1.Sa = first Saturday; 1WeFr = first Wednesday and the following Friday
  m = s.match(/^([1-5])\.?((?:Mo|Tu|We|Th|Fr|Sa|Su)+)$/);
  if (m) {
    const n = Number(m[1]);
    const toks = m[2].match(/../g)!.map((t) => DOW.indexOf(t));
    return (y, mo, d) => {
      const first = new Date(Date.UTC(y, mo, 1)).getUTCDay();
      const nth = 1 + ((toks[0] - first + 7) % 7) + (n - 1) * 7;
      for (const t of toks) {
        const off = (t - toks[0] + 7) % 7;
        if (d === nth + off) return true;
      }
      return false;
    };
  }

  // 3Nov, 24Dec
  m = s.match(/^(\d{1,2})([A-Z][a-z]{2})$/);
  if (m && MONTHS.includes(m[2])) {
    const dd = Number(m[1]);
    const mm = MONTHS.indexOf(m[2]);
    return (_y, mo, d) => mo === mm && d === dd;
  }

  // alt, harm, imod, Ram, Haj, anything unknown: not reliably on air.
  return NEVER;
}

function daysTest(days: string): DayTest {
  let t = daysCache.get(days);
  if (!t) daysCache.set(days, (t = compileDays(days)));
  return t;
}

function lastSunday(y: number, month: number): number {
  const last = new Date(Date.UTC(y, month + 1, 0));
  return last.getUTCDate() - last.getUTCDay();
}

/** EiBi seasons: A = last Sunday of March .. last Sunday of October (summer). */
function isSummer(y: number, mo: number, d: number): boolean {
  const key = mo * 100 + d;
  return key >= 200 + lastSunday(y, 2) && key < 900 + lastSunday(y, 9);
}

/** Is the broadcast scheduled on the UTC calendar day containing `utcDay`? (Time of day is ignored.) */
export function isActiveOn(b: Broadcast, utcDay: Date): boolean {
  const y = utcDay.getUTCFullYear();
  const mo = utcDay.getUTCMonth();
  const d = utcDay.getUTCDate();
  const dow = utcDay.getUTCDay();
  switch (b.persistence) {
    case 8:
      return false;
    case 4:
      if (isSummer(y, mo, d)) return false;
      break;
    case 5:
      if (!isSummer(y, mo, d)) return false;
      break;
    case 6:
      if (b.validFrom && b.validTo) {
        const k = String((mo + 1) * 100 + d).padStart(4, "0");
        const inside =
          b.validFrom <= b.validTo
            ? k >= b.validFrom && k <= b.validTo
            : k >= b.validFrom || k <= b.validTo;
        if (!inside) return false;
      }
      break;
  }
  return daysTest(b.days)(y, mo, d, dow);
}

/** Short note for entries the UI should flag; undefined for regular schedules. */
export function isUnusual(b: Broadcast): string | undefined {
  switch (b.days.toLowerCase()) {
    case "irr":
      return "Irregular schedule";
    case "test":
      return "Test transmission";
    case "tent":
      return "Tentative, unconfirmed";
    case "alt":
      return "Alternative frequency, used occasionally";
    case "harm":
      return "Harmonic of another frequency";
    case "imod":
      return "Intermodulation product";
    default:
      return undefined;
  }
}

// ----------------------------------------------------------------- occurrences

/** Every on-air interval of `b` that intersects `window`, clipped to it. */
export function occurrences(b: Broadcast, window: Window): Window[] {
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

function skipLanguage(lang: string): boolean {
  return lang.startsWith("-") && lang !== "-MX";
}

/**
 * One Slot per on-air occurrence inside the window, sampled at the start,
 * every `stepMin` minutes, and just before the end. Sorted by best score.
 */
export function buildSlots(
  dataset: EibiDataset,
  rx: Place,
  window: Window,
  conditions: Conditions,
  predict: PredictFn,
  stepMin = 30,
): Slot[] {
  const slots: Slot[] = [];
  const bandCache = new Map<number, Band | undefined>();
  const step = Math.max(1, stepMin) * MIN;
  for (const b of dataset.broadcasts) {
    if (b.persistence === 8 || skipLanguage(b.language)) continue;
    let band = bandCache.get(b.khz);
    if (band === undefined && !bandCache.has(b.khz)) {
      band = bandFor(b.khz);
      bandCache.set(b.khz, band);
    }
    if (!band) continue;
    const occ = occurrences(b, window);
    if (!occ.length) continue;
    const site = b.siteKey ? dataset.sites[b.siteKey] : undefined;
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
        const prediction = predict(b, site, rx, at, conditions);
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
