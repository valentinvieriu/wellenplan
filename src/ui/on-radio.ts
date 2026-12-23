// Between the plan and a connected radio: where a selection is on the dial, and
// what the plan has on the frequency the radio is tuned to.
import type { Activity, FmStation, Mode, Slot } from "../domain/types.ts";
import type { ReceiverProfile } from "../ports/index.ts";
import type { Reading, TuneTarget } from "../app/radio-tune.ts";
import { candidatesAt } from "./dial.ts";
import { isFmKhz } from "./find.ts";
import type { Selection } from "./helpers.ts";
import { byFrequency, listItemOf } from "./rows.ts";

export function targetOf(sel: Selection): TuneTarget {
  const item = listItemOf(sel);
  if (item) return { khz: item.khz, mode: item.mode };
  const khz = sel.kind === "khz" ? sel.khz : 0;
  return { khz, mode: isFmKhz(khz) ? "FM" : "AM" };
}

/** Whether the receiver covers the frequency in that mode. */
export const receives = (receiver: ReceiverProfile, { khz, mode }: TuneTarget): boolean =>
  receiver.capabilities.ranges.some(
    (r) => khz >= r.fromKhz && khz <= r.toKhz && r.modes.includes(mode),
  );

/** The knob moves in 1 kHz steps on AM, so it may stop beside a station. */
const NEAR_AM_KHZ = 2;
const NEAR_FM_KHZ = 50;

/**
 * What the plan has where the radio is, at the time `t`: the nearest frequency
 * within reach, and on it the station with the best score (FM: the closest
 * mast). In sideband an amateur or utility range counts first.
 */
export function whatIsOn(
  { khz, mode }: { khz: number; mode: Mode },
  plan: {
    readonly slots: readonly Slot[];
    readonly activities: readonly Activity[];
    readonly fm: readonly FmStation[];
  },
  t: number,
): Selection {
  if (mode === "FM") {
    const off = (s: FmStation) => Math.abs(Math.round(s.mhz * 1000) - khz);
    const mast = (s: FmStation) => s.transmitter?.distanceKm ?? Infinity;
    const [station] = plan.fm
      .filter((s) => off(s) <= NEAR_FM_KHZ)
      .toSorted((a, b) => off(a) - off(b) || (mast(a) < mast(b) ? -1 : 1));
    return station ? { kind: "fm", station } : { kind: "khz", khz };
  }
  const activity = plan.activities.find((a) => khz >= a.fromKhz && khz <= a.toKhz);
  if (activity && mode !== "AM") return { kind: "activity", activity };
  const near = byFrequency(
    plan.slots.filter((s) => Math.abs(s.broadcast.khz - khz) <= NEAR_AM_KHZ),
  );
  const [best] = [...near]
    .map(([f, slots]) => ({ off: Math.abs(f - khz), top: candidatesAt(slots, t)[0] }))
    .filter((c) => c.top)
    .toSorted((a, b) => a.off - b.off);
  if (best) return { kind: "slot", slot: best.top.slot };
  return activity ? { kind: "activity", activity } : { kind: "khz", khz };
}

/** Conditions change: an older reading no longer says what is there now. */
const READING_MS = 60 * 60_000;
export const isFresh = (reading: Reading, now: number): boolean => now - reading.at < READING_MS;
