// EiBi's day rules and persistence codes, turned into the normalized timing
// fields (utcWeekdays, dates, valid, status). All EiBi-specific knowledge about
// "when is it on air" lives here; the runtime only sees the normalized fields.

import type { NormalizedBroadcast } from "../../../domain/types.ts";
import type { EibiRow } from "./parse.ts";
import { seasonHalf } from "../season.ts";

export type Timing = Pick<NormalizedBroadcast, "utcWeekdays" | "dates" | "valid" | "status">;
type Range = { readonly from: string; readonly to: string };

const DOW = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_MS = 86_400_000;

/** Bit of a JS weekday (0 = Sunday) in the normalized mask: Mon=1 … Sun=64. */
const bit = (dow: number): number => 1 << ((dow + 6) % 7);

/** (year, month 0-11, day of month, weekday 0=Sunday) */
type DayTest = (y: number, m: number, d: number, dow: number) => boolean;

type Parsed =
  | { kind: "daily"; status?: NonNullable<NormalizedBroadcast["status"]> }
  | { kind: "never" }
  | { kind: "weekdays"; mask: number }
  | { kind: "dates"; test: DayTest };

function weekdayMask(tokens: string): number | undefined {
  // "Mo-Fr,Sa", "MoWeFr", "We-Mo", "Tu,Fr"
  let mask = 0;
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
        mask |= bit(d);
        if (d === b) break;
      }
    } else mask |= bit(a);
    i = re.lastIndex;
  }
  return mask;
}

export function parseDays(days: string): Parsed {
  const s = days.trim();
  if (s === "") return { kind: "daily" };
  const lower = s.toLowerCase();
  if (lower === "irr") return { kind: "daily", status: "irregular" };
  if (lower === "test") return { kind: "daily", status: "test" };
  if (lower === "tent") return { kind: "daily", status: "tentative" };
  if (lower === "usb" || lower === "lsb") return { kind: "daily" };

  const mask = weekdayMask(s);
  if (mask !== undefined) return { kind: "weekdays", mask };

  // 1245 (1 = Monday ... 7 = Sunday)
  if (/^[1-7]+$/.test(s)) {
    let m = 0;
    for (const c of s) m |= 1 << (Number(c) - 1);
    return { kind: "weekdays", mask: m };
  }

  // Last7 = last Sunday of the month
  let m = s.match(/^Last([1-7])$/);
  if (m) {
    const want = Number(m[1]) % 7;
    return {
      kind: "dates",
      test: (y, mo, d, dow) =>
        dow === want && d + 7 > new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(),
    };
  }

  // 1.Sa = first Saturday; 1WeFr = first Wednesday and the following Friday
  m = s.match(/^([1-5])\.?((?:Mo|Tu|We|Th|Fr|Sa|Su)+)$/);
  if (m) {
    const n = Number(m[1]);
    const toks = m[2].match(/../g)!.map((t) => DOW.indexOf(t));
    return {
      kind: "dates",
      test: (y, mo, d) => {
        const first = new Date(Date.UTC(y, mo, 1)).getUTCDay();
        const nth = 1 + ((toks[0] - first + 7) % 7) + (n - 1) * 7;
        return toks.some((t) => d === nth + ((t - toks[0] + 7) % 7));
      },
    };
  }

  // 3Nov, 24Dec
  m = s.match(/^(\d{1,2})([A-Z][a-z]{2})$/);
  if (m && MONTHS.includes(m[2])) {
    const dd = Number(m[1]);
    const mm = MONTHS.indexOf(m[2]);
    return { kind: "dates", test: (_y, mo, d) => mo === mm && d === dd };
  }

  // alt, harm, imod, spur, Ram, Haj, anything unknown: not reliably on air.
  return { kind: "never" };
}

const isoDate = (ms: number): string => new Date(ms).toISOString().slice(0, 10);
const parseIso = (s: string): number => Date.parse(`${s}T00:00:00Z`);

/** First date, as ms, with this MMDD on or after `fromMs`. */
function nextMmdd(mmdd: string, fromMs: number): number {
  const start = new Date(fromMs);
  for (let y = start.getUTCFullYear(); y < start.getUTCFullYear() + 8; y++) {
    const t = Date.UTC(y, Number(mmdd.slice(0, 2)) - 1, Number(mmdd.slice(2)));
    // Skip impossible dates such as 0229 in a common year (Date rolls to Mar 1).
    if (new Date(t).getUTCMonth() !== Number(mmdd.slice(0, 2)) - 1) continue;
    if (t >= fromMs) return t;
  }
  return fromMs;
}

/**
 * Persistence 6: Start/Stop as MMDD, resolved to the year that overlaps the
 * season. Returns undefined when the rule never applies in this season.
 */
function resolveValid(from: string, to: string, season: Range): Range | undefined {
  const s0 = parseIso(season.from);
  const s1 = parseIso(season.to);
  const y0 = new Date(s0).getUTCFullYear();
  for (const y of [y0 - 1, y0, y0 + 1]) {
    const f = Date.UTC(y, Number(from.slice(0, 2)) - 1, Number(from.slice(2)));
    if (new Date(f).getUTCMonth() !== Number(from.slice(0, 2)) - 1) continue;
    const t = nextMmdd(to, f);
    if (t >= s0 && f <= s1) return { from: isoDate(f), to: isoDate(t) };
  }
  return undefined;
}

/**
 * The normalized timing of one EiBi row within a season, or undefined when the
 * row can never be heard that season (a "never" rule, persistence 8, the other
 * season half, a special-day rule with no matching day, a validity range
 * outside the season).
 */
export function timingFor(row: EibiRow, season: { code: string } & Range): Timing | undefined {
  if (row.persistence === 8) return undefined;
  const half = seasonHalf(season.code);
  // 4 = winter only, 5 = summer only (A = summer season, B = winter).
  if (row.persistence === 4 && half !== "B") return undefined;
  if (row.persistence === 5 && half !== "A") return undefined;

  const parsed = parseDays(row.days);
  if (parsed.kind === "never") return undefined;

  const out: { -readonly [K in keyof Timing]: Timing[K] } = {};
  if (parsed.kind === "weekdays") {
    if (parsed.mask !== 127) out.utcWeekdays = parsed.mask;
  } else if (parsed.kind === "daily") {
    if (parsed.status) out.status = parsed.status;
  } else {
    const dates: string[] = [];
    for (let t = parseIso(season.from); t <= parseIso(season.to); t += DAY_MS) {
      const d = new Date(t);
      if (parsed.test(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCDay()))
        dates.push(isoDate(t));
    }
    if (!dates.length) return undefined;
    out.dates = dates;
  }

  if (row.persistence === 4 || row.persistence === 5) {
    out.valid = { from: season.from, to: season.to };
  } else if (row.persistence === 6 && row.validFrom && row.validTo) {
    const v = resolveValid(row.validFrom, row.validTo, season);
    if (!v) return undefined;
    out.valid = v;
  }
  return out;
}

/** Non-broadcast "languages" (time signals, carriers, digital): "-MX" (music) stays. */
export function skipLanguage(lang: string): boolean {
  return lang.startsWith("-") && lang !== "-MX";
}

/** MMYY from the EiBi remark → "YYYY-MM". */
export function lastHeard(mmyy: string | undefined): string | undefined {
  if (!mmyy || !/^\d{4}$/.test(mmyy)) return undefined;
  const mm = Number(mmyy.slice(0, 2));
  if (mm < 1 || mm > 12) return undefined;
  return `20${mmyy.slice(2)}-${mmyy.slice(0, 2)}`;
}
