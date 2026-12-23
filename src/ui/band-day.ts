// One whole day of the shortwave broadcast bands, for the lesson "Day, night
// and the sun": the Planner's model for one fixed path and date, every half
// hour. Nothing here is live, so the server and the browser compute the same.

import type { Band, Prediction } from "../domain/types.ts";
import { BANDS } from "../domain/bands.ts";
import { destinationPoint } from "../domain/geo.ts";
import { predictPath } from "../domain/propagation.ts";
import { solarElevationDeg } from "../domain/sun.ts";
import { OUTLOOK_KM, bandCentreKhz, bandsWith, outlookBands } from "./outlook.ts";

/** Local time in Munich: one hour ahead of UTC in winter, two in summer. */
export const SEASONS = {
  winter: { label: "23 December", month: 11, day: 23, ahead: 1 },
  summer: { label: "21 June", month: 5, day: 21, ahead: 2 },
} as const;
export type Season = keyof typeof SEASONS;

const RX = { lat: 48.1372, lon: 11.5756 };
const TX = destinationPoint(RX, 180, OUTLOOK_KM);

/** Half hours from midnight to midnight, both included. */
export const DAY_STEPS = 48;
/** 49 m to 16 m, low to high. */
export const DAY_BANDS = outlookBands(BANDS).filter((b) => b.fromKhz > 5500 && b.toKhz < 18000);

export interface DayRow {
  /** The sun's elevation at the listener, in degrees. */
  readonly elevation: number;
  /** The highest frequency the F2 layer still returns on this path. */
  readonly mufKhz: number;
  readonly cells: readonly Prediction[];
}

export function bandDay(season: Season): DayRow[] {
  const { month, day, ahead } = SEASONS[season];
  return Array.from({ length: DAY_STEPS + 1 }, (_, i) => {
    const at = new Date(Date.UTC(2026, month, day, -ahead, i * 30));
    const cells = DAY_BANDS.map((b) =>
      predictPath({
        khz: bandCentreKhz(b),
        tx: TX,
        rx: RX,
        at,
        targetTags: ["Eu"],
        // No live values: the model takes a solar flux of 100.
        conditions: { fetched: "", errors: [] },
      }),
    );
    return {
      elevation: solarElevationDeg(RX.lat, RX.lon, at),
      mufKhz: cells[0].mufKhz!,
      cells,
    };
  });
}

/** Where a frequency lies among the bands: 0 is the middle of 49 m, 1 that of 41 m. */
export function bandPosition(khz: number, bands: readonly Band[] = DAY_BANDS): number {
  const centres = bands.map(bandCentreKhz);
  const above = centres.findIndex((c) => c > khz);
  const i = Math.max(1, above < 0 ? centres.length - 1 : above);
  return i - 1 + (khz - centres[i - 1]) / (centres[i] - centres[i - 1]);
}

const LIMIT = new Set<string | undefined>(["near-muf", "above-muf", "skip-zone"]);
/** Around the MUF, where the F2 layer may or may not return it. */
export const isAtLimit = (p: Prediction) => p.reasons.some((r) => LIMIT.has(r.code));

/** The bands of one row, as text, by what happens to them and why. */
export function dayWords(row: DayRow) {
  const possible = (atLimit: boolean) => {
    const keep = row.cells.map((p) => isAtLimit(p) === atLimit);
    return bandsWith(
      "possible",
      DAY_BANDS.filter((_, i) => keep[i]),
      row.cells.filter((_, i) => keep[i]),
    );
  };
  return {
    likely: bandsWith("likely", DAY_BANDS, row.cells),
    /** Under the MUF, but the D layer takes a good part. */
    weakened: possible(false),
    /** Around the MUF. */
    atLimit: possible(true),
    escapes: bandsWith("escapes", DAY_BANDS, row.cells),
  };
}
