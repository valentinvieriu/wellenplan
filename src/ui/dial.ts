// Pure helpers shared by the two schedule views: who is on a frequency at a
// moment, the dial laid out in frequency order, and lanes for a shared frequency.
import type { Activity, Band, FmStation, Level, PredictionSample, Slot } from "../domain/types.ts";
import { LEVEL_RANK } from "./helpers.ts";

/** The catch-all shortwave band: its stations sit between the named bands on the dial. */
const CATCH_ALL = "sw-other";

/**
 * The top two candidates on a frequency are within this many score points: the
 * views say "close call". A display rule on top of the model's score.
 */
export const CLOSE_CALL = 10;

// ------------------------------------------------------------ candidates

/** The sample that covers `t`: the latest one at or before it. */
export function sampleAt(
  samples: readonly PredictionSample[],
  t: number,
): PredictionSample | undefined {
  let cur = samples[0];
  for (const s of samples) {
    if (s.at.getTime() > t) break;
    cur = s;
  }
  return cur;
}

export interface Candidate {
  readonly slot: Slot;
  readonly score: number;
  readonly level: Level;
}

/**
 * The broadcasts among `slots` that are on air at `t`, strongest first.
 * One entry per station and language (schedules list some twice).
 */
export function candidatesAt(slots: readonly Slot[], t: number): Candidate[] {
  const out: Candidate[] = [];
  const seen = new Map<string, number>();
  for (const slot of slots) {
    if (slot.from.getTime() > t || t >= slot.to.getTime()) continue;
    const s = sampleAt(slot.samples, t);
    if (!s) continue;
    const c: Candidate = { slot, score: s.prediction.score, level: s.prediction.level };
    const key = `${slot.broadcast.station}|${slot.broadcast.lang}`;
    const i = seen.get(key);
    if (i === undefined) {
      seen.set(key, out.length);
      out.push(c);
    } else if (c.score > out[i].score) out[i] = c;
  }
  return out.sort((a, b) => b.score - a.score);
}

/** Two audible candidates whose scores are too close to say which one you will hear. */
export function isCloseCall(c: readonly Candidate[]): boolean {
  return c.length > 1 && LEVEL_RANK[c[1].level] >= 1 && c[0].score - c[1].score <= CLOSE_CALL;
}

// ------------------------------------------------------------------ dial

export interface DialColumn {
  /** Position on the dial in kHz, FM included (95.5 MHz = 95500). */
  readonly khz: number;
  readonly slots: readonly Slot[];
  readonly activity?: Activity;
  readonly fm?: readonly FmStation[];
}

export interface DialSegment {
  readonly key: string;
  /** The named band, or undefined for a stretch between bands. */
  readonly band?: Band;
  readonly fromKhz: number;
  readonly toKhz: number;
  readonly columns: readonly DialColumn[];
}

interface Col {
  khz: number;
  slots: Slot[];
  activity?: Activity;
  fm?: FmStation[];
}

/** Columns in dial order; an activity follows a broadcast on the same frequency. */
function sorted(m: Map<string, Col>): Col[] {
  return [...m.values()].sort(
    (a, b) => a.khz - b.khz || (a.activity ? 1 : 0) - (b.activity ? 1 : 0),
  );
}

/**
 * The dial in frequency order: every named band, and the stretches between
 * them that carry something. Broadcast bands get a column for every channel on
 * their raster (multiples of the band's step), used or not.
 */
export function buildDial(
  bands: readonly Band[],
  slots: readonly Slot[],
  activities: readonly Activity[],
  fm: readonly FmStation[],
): DialSegment[] {
  const named = bands.filter((b) => b.id !== CATCH_ALL).sort((a, b) => a.fromKhz - b.fromKhz);
  const inBand = named.map(() => new Map<string, Col>());
  // between[i] is the stretch just below named[i].
  const between = named.map(() => new Map<string, Col>());
  const home = (khz: number, band: Band): Map<string, Col> => {
    let i =
      band.id !== CATCH_ALL
        ? named.findIndex((n) => n.id === band.id)
        : named.findIndex((n) => n.kind === "ham" && khz >= n.fromKhz && khz <= n.toKhz);
    if (i >= 0) return inBand[i];
    i = named.findIndex((n) => n.fromKhz > khz);
    return between[i < 0 ? named.length - 1 : i];
  };

  for (const s of slots) {
    const cols = home(s.broadcast.khz, s.band);
    const key = `k${s.broadcast.khz}`;
    const c = cols.get(key);
    if (c) c.slots.push(s);
    else cols.set(key, { khz: s.broadcast.khz, slots: [s] });
  }
  for (const a of activities) {
    home(a.fromKhz, a.band).set(`a${a.id}`, { khz: a.fromKhz, slots: [], activity: a });
  }
  const fmAt = named.findIndex((n) => n.kind === "fm");
  if (fmAt >= 0) {
    for (const st of fm) {
      const khz = Math.round(st.mhz * 1000);
      const c = inBand[fmAt].get(`k${khz}`);
      if (c) c.fm!.push(st);
      else inBand[fmAt].set(`k${khz}`, { khz, slots: [], fm: [st] });
    }
  }
  named.forEach((b, i) => {
    if (b.kind !== "sw" && b.kind !== "mw" && b.kind !== "lw") return;
    const step = b.stepKhz;
    if (!(step >= 1)) return;
    for (let f = Math.ceil(b.fromKhz / step) * step; f <= b.toKhz; f += step) {
      if (!inBand[i].has(`k${f}`)) inBand[i].set(`k${f}`, { khz: f, slots: [] });
    }
  });

  const out: DialSegment[] = [];
  named.forEach((b, i) => {
    if (between[i].size) {
      out.push({
        key: `gap-${b.id}`,
        fromKhz: i ? named[i - 1].toKhz : 0,
        toKhz: b.fromKhz,
        columns: sorted(between[i]),
      });
    }
    if (inBand[i].size) {
      out.push({
        key: b.id,
        band: b,
        fromKhz: b.fromKhz,
        toKhz: b.toKhz,
        columns: sorted(inBand[i]),
      });
    }
  });
  return out;
}

// ----------------------------------------------------------------- lanes

export interface LaneLayout {
  readonly placed: readonly { readonly slot: Slot; readonly lane: number }[];
  readonly lanes: number;
  /** Broadcasts drawn as small marks: below the level filter, or beyond the last lane. */
  readonly marks: readonly Slot[];
}

/**
 * Side-by-side lanes for the broadcasts on one frequency. The strongest take
 * the first lane; broadcasts that do not overlap in time share a lane.
 */
export function layoutLanes(slots: readonly Slot[], minRank: number, maxLanes = 3): LaneLayout {
  const pass: Slot[] = [];
  const marks: Slot[] = [];
  for (const s of slots) (LEVEL_RANK[s.bestLevel] >= minRank ? pass : marks).push(s);
  pass.sort((a, b) => b.best - a.best || a.from.getTime() - b.from.getTime());
  const lanes: Slot[][] = [];
  const placed: { slot: Slot; lane: number }[] = [];
  for (const s of pass) {
    let lane = lanes.findIndex((l) =>
      l.every((o) => o.to.getTime() <= s.from.getTime() || o.from.getTime() >= s.to.getTime()),
    );
    if (lane < 0) {
      if (lanes.length >= maxLanes) {
        marks.push(s);
        continue;
      }
      lanes.push([]);
      lane = lanes.length - 1;
    }
    lanes[lane].push(s);
    placed.push({ slot: s, lane });
  }
  return { placed, lanes: lanes.length, marks };
}

/** "5900–6200 kHz" or "9.4–9.9 MHz". */
export function rangeLabel(fromKhz: number, toKhz: number): string {
  return toKhz >= 10000 ? `${fromKhz / 1000}–${toKhz / 1000} MHz` : `${fromKhz}–${toKhz} kHz`;
}
