// Pure helpers shared by the planner's views: who is on a frequency at a
// moment, and lanes for a shared frequency.
import type { Level, PredictionSample, Slot } from "../domain/types.ts";
import { LEVEL_RANK, slotKey } from "./helpers.ts";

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
 * One entry per station and language (schedules list some twice). For a map
 * comparison keep separate relay sites and prefer the selected airing.
 */
export function candidatesAt(slots: readonly Slot[], t: number, compare?: Slot): Candidate[] {
  const out: Candidate[] = [];
  const seen = new Map<string, number>();
  const selected = compare && slotKey(compare);
  for (const slot of slots) {
    if (slot.from.getTime() > t || t >= slot.to.getTime()) continue;
    const s = sampleAt(slot.samples, t);
    if (!s) continue;
    const c: Candidate = { slot, score: s.prediction.score, level: s.prediction.level };
    const b = slot.broadcast;
    const key = `${b.station}|${b.lang}` + (compare ? `|${b.siteKey ?? b.country}` : "");
    const i = seen.get(key);
    if (i === undefined) {
      seen.set(key, out.length);
      out.push(c);
    } else if (selected && slotKey(slot) === selected) out[i] = c;
    else if (c.score > out[i].score && (!selected || slotKey(out[i].slot) !== selected)) out[i] = c;
  }
  return out.sort((a, b) => b.score - a.score);
}

/** Two audible candidates whose scores are too close to say which one you will hear. */
export function isCloseCall(c: readonly Candidate[], selected?: Slot): boolean {
  return (
    c.length > 1 &&
    (!selected || c[0].slot === selected || c[1].slot === selected) &&
    LEVEL_RANK[c[1].level] >= 1 &&
    c[0].score - c[1].score <= CLOSE_CALL
  );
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
