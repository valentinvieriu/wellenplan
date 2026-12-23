// The skip zone at night, for the lesson "Day, night and the sun": the same
// rule as in src/domain/propagation.ts, which keeps it to itself.

/** The highest frequency the F2 layer returns straight down on a dark path, at a solar flux of 100. */
const NIGHT_FOF2_KHZ = 3000 * 1.18;
/** How far the ground wave helps on shortwave. */
export const GROUND_WAVE_KM = 80;

/** Where the sky wave first comes back down, in km; 0 when even the steepest ray returns. */
export function nightSkipKm(khz: number): number {
  return khz <= NIGHT_FOF2_KHZ ? 0 : 600 * Math.sqrt((khz / NIGHT_FOF2_KHZ) ** 2 - 1);
}
