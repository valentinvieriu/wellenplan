// The F2 layer, which returns shortwave to the ground: the usual critical
// frequency for a place, month and hour, and the geometry of one hop on a round
// Earth. The numbers are monthly medians, not today's ionosphere.

import { FOF2_ROWS } from "./fof2-table.ts";
import type { LatLon } from "./geo.ts";

const R_KM = 6371;
const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));
/** Height of the reflection, one value for all hours. */
const F2_KM = 300;
/** Nominal hop for long-path control points and the schematic map. */
export const HOP_KM = 4000;
/** A ray leaves horizontally here. Continuing the triangle beyond this
 * distance would send it through the ground and make the MUF fall again. */
const HORIZON_KM = 2 * R_KM * Math.acos(R_KM / (R_KM + F2_KM));

const LATS = 15;
const HOURS = 12;
/** [month x 2 + (0 or 1 for sunspot number 0 or 100)][latitude][hour], MHz */
const TABLE = FOF2_ROWS.map((row) =>
  Float32Array.from(
    { length: LATS * HOURS },
    (_, i) => parseInt(row.slice(2 * i, 2 * i + 2), 36) / 10,
  ),
);

/** Smoothed sunspot number that goes with a solar flux (the usual ITU conversion, solved). */
export function sunspots(sfi: number): number {
  const b = 0.728;
  const a = 0.00089;
  return clamp((-b + Math.sqrt(b * b + 4 * a * Math.max(0, sfi - 63.7))) / (2 * a), 0, 160);
}

/** foF2 in MHz: the highest frequency that comes back from straight above. */
export function foF2At(p: LatLon, at: Date, spots: number): number {
  const year = at.getUTCFullYear();
  const day = (at.getTime() - Date.UTC(year, 0, 15)) / 86_400_000;
  const month = ((day / 365.25) * 12 + 12) % 12;
  const hour = (at.getTime() / 3_600_000 + p.lon / 15 + 48) % 24;
  const lat = clamp((p.lat + 70) / 10, 0, LATS - 1);
  const [m, h, l] = [Math.floor(month), Math.floor(hour / 2), Math.min(Math.floor(lat), LATS - 2)];
  const [fm, fh, fl] = [month - m, hour / 2 - h, lat - l];
  const read = (row: number) => {
    const t = TABLE[row];
    const at2 = (i: number) => {
      const [a, b] = [t[i * HOURS + (h % HOURS)], t[i * HOURS + ((h + 1) % HOURS)]];
      return a + (b - a) * fh;
    };
    return at2(l) * (1 - fl) + at2(l + 1) * fl;
  };
  const byMonth = (spot: 0 | 1) =>
    read(2 * (m % 12) + spot) * (1 - fm) + read(2 * ((m + 1) % 12) + spot) * fm;
  const quiet = byMonth(0);
  return quiet + ((byMonth(1) - quiet) * spots) / 100;
}

/**
 * How many times foF2 a hop of this length returns: 1 straight up, 3.4 at 4000
 * km. A flat ray meets the layer at a slant, and the layer bends it more easily.
 */
export function hopFactor(km: number): number {
  const half = Math.min(km, HORIZON_KM) / 2 / R_KM;
  const slant = Math.atan2(Math.sin(half), 1 + F2_KM / R_KM - Math.cos(half));
  return 1 / Math.cos(slant);
}

const MAX_HOP_FACTOR = hopFactor(HORIZON_KM);

/** The shortest hop that returns `factor` times foF2, km: hopFactor the other way round. */
export function hopKm(factor: number): number {
  if (factor <= 1) return 0;
  if (factor > MAX_HOP_FACTOR) return Infinity;
  if (factor === MAX_HOP_FACTOR) return HORIZON_KM;
  const slant = Math.acos(1 / factor);
  const s = (1 + F2_KM / R_KM) * Math.sin(slant);
  return 2 * R_KM * (Math.asin(Math.min(1, s)) - slant);
}
