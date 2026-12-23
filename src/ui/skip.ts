// The skip zone at night, for the lesson "Day, night and the sun": the Planner's
// ionosphere over Munich on the course's evening, at a solar flux of 100.

import { foF2At, hopKm, sunspots } from "../domain/ionosphere.ts";
import { NIGHT_MARGIN, SW_GROUND_KM } from "../domain/propagation.ts";

const MUNICH = { lat: 48.1372, lon: 11.5756 };
export const SKIP_EVENING = new Date(Date.UTC(2026, 11, 23, 21));
/** The highest frequency that comes back from straight above, in kHz. */
const VERTICAL_KHZ = 1000 * NIGHT_MARGIN * foF2At(MUNICH, SKIP_EVENING, sunspots(100));

/** How far the ground wave helps on shortwave. */
export const GROUND_WAVE_KM = SW_GROUND_KM;

/** Where the sky wave first comes back down, in km; 0 when even the steepest ray returns. */
export function nightSkipKm(khz: number): number {
  return hopKm(khz / VERTICAL_KHZ);
}
