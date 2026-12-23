// The planner's one find box: a number is a frequency to tune to, anything
// else is looked up in the stations, languages, countries and target areas.
import type { FmStation, RuntimeSchedule, Slot } from "../domain/types.ts";
import { occurrences } from "../domain/schedule.ts";
import { fmSummary } from "../app/fm.ts";
import { candidatesAt, type Candidate } from "./dial.ts";
import { LEVEL_RANK } from "./helpers.ts";
import { byFrequency, haystack, showKind } from "./rows.ts";

const FM_MHZ = { from: 87.5, to: 108 };

/** "6070", "6 070 kHz", "95,5" or "95.5 MHz" in kHz; undefined when it is not a frequency. */
export function parseFrequency(text: string): number | undefined {
  const m = text
    .trim()
    .toLowerCase()
    .match(/^(\d[\d ]*(?:[.,]\d+)?)\s*(khz|mhz)?$/u);
  if (!m) return undefined;
  const n = Number(m[1].replaceAll(" ", "").replace(",", "."));
  if (!Number.isFinite(n) || n <= 0) return undefined;
  if (m[2] === "mhz") return Math.round(n * 1000);
  return m[2] !== "khz" && n >= FM_MHZ.from && n <= FM_MHZ.to ? Math.round(n * 1000) : n;
}
export const isFmKhz = (khz: number): boolean => khz >= FM_MHZ.from * 1000;

export interface Near {
  readonly khz: number;
  readonly top: Candidate;
  /** Distance on the dial, kHz. */
  readonly by: number;
}

/** The nearest frequency below and above with something audible at `t`, within `reach` kHz. */
export function nearestAudible(
  slots: readonly Slot[],
  khz: number,
  t: number,
  reach = 60,
): { below?: Near; above?: Near } {
  const out: { below?: Near; above?: Near } = {};
  for (const [f, list] of byFrequency(slots)) {
    const by = Math.abs(f - khz);
    if (by === 0 || by > reach) continue;
    const side = f < khz ? "below" : "above";
    const best = out[side];
    if (best && best.by <= by) continue;
    const top = candidatesAt(list, t)[0];
    if (top && LEVEL_RANK[top.level] >= 1) out[side] = { khz: f, top, by };
  }
  return out;
}

export interface TextHits {
  /** On air at the moment, best first: see `place`. */
  readonly now: readonly Candidate[];
  /** Starting later in the window, best first, then soonest. */
  readonly later: readonly Slot[];
  readonly fm: readonly FmStation[];
  /** Every frequency of the window with a match on it. */
  readonly total: number;
}

/** Stations named like the text come first, digital signals and jammers last. */
const place = (s: Slot, q: string): number =>
  (showKind(s.broadcast.service) === "noise" ? 2 : 0) +
  (s.broadcast.station.toLowerCase().includes(q) ? 0 : 1);

export function findText(
  query: string,
  slots: readonly Slot[],
  fm: readonly FmStation[],
  labels: RuntimeSchedule["labels"],
  t: number,
): TextHits {
  const q = query.trim().toLowerCase();
  const hits = slots.filter((s) => haystack(s.broadcast, labels).includes(q));
  const now: Candidate[] = [];
  for (const list of byFrequency(hits).values()) now.push(...candidatesAt(list, t));
  now.sort((a, b) => place(a.slot, q) - place(b.slot, q) || b.score - a.score);
  const later = hits
    .filter((s) => s.from.getTime() > t && LEVEL_RANK[s.bestLevel] >= 1)
    .toSorted(
      (a, b) => place(a, q) - place(b, q) || a.from.getTime() - b.from.getTime() || b.best - a.best,
    );
  return {
    now,
    later,
    fm: fm.filter((s) => `${s.name} ${fmSummary(s)}`.toLowerCase().includes(q)),
    total: byFrequency(hits).size,
  };
}

export interface Airing {
  readonly khz: number;
  readonly station: string;
  readonly lang: string;
  readonly from: Date;
}

/** The next airings of a text outside the window: for "nothing in these hours". */
export function nextAirings(
  query: string,
  schedule: RuntimeSchedule,
  after: Date,
  days = 7,
  limit = 5,
): Airing[] {
  const q = query.trim().toLowerCase();
  const span = { from: after, to: new Date(after.getTime() + days * 86_400_000) };
  const out: Airing[] = [];
  for (const b of schedule.broadcasts) {
    if (!haystack(b, schedule.labels).includes(q)) continue;
    const next = occurrences(b, span)[0];
    if (next) out.push({ khz: b.khz, station: b.station, lang: b.lang, from: next.from });
  }
  return out.toSorted((a, b) => a.from.getTime() - b.from.getTime()).slice(0, limit);
}
