// How to set and hold a telescopic rod for one frequency, for the Learn
// lesson "Your antenna": the Planner's own advice (src/domain/antenna.ts,
// src/app/antenna.ts) in the lesson's words, and the positions of a slider that
// runs over the broadcast bands from mediumwave to FM. Pure.

import { adviceText, fmtFrequency, fmtSize } from "../app/antenna.ts";
import { adviseAntenna, rod, WAVE_CM_KHZ } from "../domain/antenna.ts";

/** Stretches of the slider: positions `at` to `end` run from `lo` to `hi` kHz, evenly in octaves. */
const DIAL = [
  { at: 0, end: 40, lo: 531, hi: 1602, grid: 9 },
  { at: 41, end: 150, lo: 2300, hi: 26100, grid: 5 },
  { at: 151, end: 200, lo: 87500, hi: 108000, grid: 100 },
] as const;
export const DIAL_MAX = 200;

/** The frequency at a position of the slider, kHz, on the band's own grid. */
export function dialKhz(pos: number): number {
  const d = DIAL.find((s) => pos <= s.end) ?? DIAL[2];
  const t = Math.max(0, pos - d.at) / (d.end - d.at);
  return Math.round((d.lo * (d.hi / d.lo) ** t) / d.grid) * d.grid;
}

/** The position of a frequency on the slider, to the nearest step. */
export function dialPos(khz: number): number {
  const d = DIAL.find((s) => khz <= s.hi) ?? DIAL[2];
  const t = Math.log(Math.max(khz, d.lo) / d.lo) / Math.log(d.hi / d.lo);
  return Math.round(d.at + t * (d.end - d.at));
}

export interface RodSetting {
  /** FM: the rod lies flat. Below it: upright. */
  readonly fm: boolean;
  readonly wave: string;
  /** The rod's length as a share of the wave. */
  readonly share: number;
  /** A fifth of the wave: up to here more rod is more signal. */
  readonly fifth: string;
  readonly fifthCm: number;
  /** Longer than a fifth: also try it shorter. */
  readonly tryShorter: boolean;
  /** What to do, from the Planner: "Fully out (50 cm)." */
  readonly set: string;
  readonly why: string;
}

const metres = (cm: number) =>
  cm >= 10000
    ? `${Math.round(cm / 100)} m`
    : cm >= 200
      ? `${(cm / 100).toFixed(1)} m`
      : fmtSize(cm);

/** A rod straight on a high-impedance socket, as on most portables. */
export function rodSetting(khz: number, cm: number): RodSetting {
  const antenna = rod({ id: "rod", label: "Telescopic rod", maxCm: cm });
  const advice = adviseAntenna(antenna, khz, "high-impedance");
  const waveCm = WAVE_CM_KHZ / khz;
  const share = cm / waveCm;
  const percent = `${Number((share * 100).toFixed(share < 0.095 ? 1 : 0))} %`;
  const fifth = metres(advice.longerBelowCm);
  const tryShorter = advice.regime === "open";
  return {
    fm: khz >= 30000,
    wave: metres(waveCm),
    share,
    fifth,
    fifthCm: advice.longerBelowCm,
    tryShorter,
    set: adviceText(antenna, advice, khz).set,
    why: tryShorter
      ? `Your rod is ${percent} of the wave. Past a fifth the best length depends on the radio and your hand: try shorter, down to ${fifth}, and keep the better second number.`
      : advice.regime === "probe"
        ? `Your rod is ${percent} of the wave, only a short probe. There is no length to tune: more rod is more signal.`
        : `Your rod is ${percent} of the wave. That is less than a fifth, so more rod is more signal.`,
  };
}

export { fmtFrequency };
