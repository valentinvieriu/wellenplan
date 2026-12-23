// The arithmetic behind the pictures of the lesson "Modes and filters": a
// sound put onto a wave in four ways, the shape of a sideband, and what a
// filter of a given width lets through. Pictures only: nothing here is a
// measurement, and the Planner does not use it.

export type Mode = "AM" | "FM" | "USB" | "LSB";

const TAU = 2 * Math.PI;
/** The example's sound, over a picture from 0 to 1: cycles and strength of its tones. */
const TONES = [
  [6, 0.6],
  [11, 0.4],
] as const;
/** Cycles of the carrier over the picture. Real ones: thousands for each cycle of sound. */
const CARRIER = 62;

/** How loud the sound is at t: two bursts with a pause between them. */
export function loudness(t: number): number {
  const edge = (from: number, to: number) => {
    const x = Math.min(1, Math.max(0, (t - from) / (to - from)));
    return x * x * (3 - 2 * x);
  };
  return edge(0, 0.05) - edge(0.36, 0.42) + edge(0.58, 0.64) - edge(0.95, 1);
}

export const sound = (t: number) =>
  loudness(t) * TONES.reduce((sum, [f, a]) => sum + a * Math.sin(TAU * f * t), 0);

/** The transmitted wave at t, from -1 to 1. */
export function wave(mode: Mode, t: number): number {
  if (mode === "AM") return (0.5 + 0.5 * sound(t)) * Math.cos(TAU * CARRIER * t);
  if (mode === "FM") {
    // The frequency follows the sound, so the phase follows the sound's sum.
    const phase = TONES.reduce((sum, [f, a]) => sum - (a / f) * Math.cos(TAU * f * t), 0);
    return 0.8 * Math.cos(TAU * CARRIER * t + 26 * loudness(t) * phase);
  }
  const side = mode === "USB" ? 1 : -1;
  return (
    loudness(t) *
    TONES.reduce((sum, [f, a]) => sum + a * Math.sin(TAU * (CARRIER + side * f) * t), 0)
  );
}

const round = (v: number) => Math.round(v * 10) / 10;

/** A curve over 0 to 1 as the path of a picture; `at` is the line of zero. */
export function curvePath(
  value: (t: number) => number,
  { width, at, height, points }: { width: number; at: number; height: number; points: number },
): string {
  const parts = Array.from({ length: points + 1 }, (_, i) => {
    const t = i / points;
    return `${round(t * width)} ${round(at - value(t) * height)}`;
  });
  return `M${parts.join("L")}`;
}

/** How far a broadcaster's sideband reaches from the carrier, in kHz (9 kHz for both). */
export const AM_SIDEBAND = 4.5;
/** The same for a voice in SSB. */
export const SSB_SIDEBAND = 3;

/** The level of a sideband at `khz` from the carrier: 1 beside it, 0 at its end. */
export const sideband = (khz: number, reach: number) => Math.max(0, 1 - (khz / reach) ** 2);

/** One sideband as a closed shape. `x` turns kHz into the picture's units. */
export function sidebandPath(o: {
  carrier: number;
  side: 1 | -1;
  reach: number;
  x: (khz: number) => number;
  base: number;
  height: number;
}): string {
  const steps = Array.from({ length: 25 }, (_, i) => {
    const khz = 0.12 + ((o.reach - 0.12) * i) / 24;
    return `${round(o.x(o.carrier + o.side * khz))} ${round(o.base - sideband(khz, o.reach) * o.height)}`;
  });
  return `M${round(o.x(o.carrier + o.side * 0.12))} ${o.base}L${steps.join("L")}Z`;
}

/**
 * The AM filters of the reference radio, in kHz (docs/receivers/ats-mini-berndt/controls.md#bandwidth).
 * The number is the highest tone that passes: 3.0 lets in 3 kHz on each side of
 * the station. Sources on the lesson's page; not measured on this radio.
 */
export const AM_FILTERS = [1, 1.8, 2, 2.5, 3, 4, 6] as const;

/** The integral of (1 - x²)², the power of a sideband, from 0 to x. */
const power = (x: number) => x - (2 * x ** 3) / 3 + x ** 5 / 5;
/** The power of a sideband from `from` kHz to its end, as a share of the whole sideband. */
const sidebandShare = (from: number, reach: number) =>
  1 - power(Math.min(1, Math.max(0, from / reach))) / power(1);

/**
 * What an ideal filter around the station lets through. `width` counts one
 * side, as on the radio, and `neighbour` is the distance to the next carrier.
 * Noise is even over the strip, so its power is proportional to the width.
 */
export function heard(width: number, neighbour = 5, widest = 6) {
  /** The neighbour's near sideband, and the start of its far one: 1 is a whole sideband. */
  const sidebands = (w: number) =>
    sidebandShare(neighbour - w, AM_SIDEBAND) + 1 - sidebandShare(w - neighbour, AM_SIDEBAND);
  return {
    /** The highest tone of the station that still passes, in kHz. */
    highestTone: Math.min(width, AM_SIDEBAND),
    noiseDb: 10 * Math.log10(width / widest),
    /** The neighbour's sound, compared with the widest filter: 1 is as much. */
    neighbour: sidebands(width) / sidebands(widest),
  };
}
