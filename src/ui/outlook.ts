// The band outlook on the home page: the model's score for one reference
// path on every band, for the hours ahead. Pure, so it can be tested.

import type { Band, Place, Prediction } from "../domain/types.ts";
import type { LatLon } from "../domain/geo.ts";
import type { PathPredictor } from "../ports/index.ts";
import { destinationPoint } from "../domain/geo.ts";
import { solarElevationDeg } from "../domain/sun.ts";

/** The reference path: a transmitter this far away, towards the equator. */
export const OUTLOOK_KM = 1500;
export const OUTLOOK_STEP_MIN = 60;
export const OUTLOOK_HOURS = 24;

export interface OutlookRow {
  readonly at: Date;
  /** The sun's elevation at the listener, in degrees. */
  readonly elevation: number;
  /** One prediction per band, in the order of `Outlook.bands`. */
  readonly cells: readonly Prediction[];
}

export interface Outlook {
  readonly bands: readonly Band[];
  readonly tx: LatLon;
  readonly rows: readonly OutlookRow[];
}

/**
 * The columns: mediumwave and the shortwave broadcast bands, low to high.
 * A catch-all lane (a band that contains another one) is left out.
 */
export function outlookBands(plan: readonly Band[]): Band[] {
  const sw = plan.filter((b) => b.kind === "sw");
  const named = sw.filter(
    (b) => !sw.some((o) => o !== b && o.fromKhz >= b.fromKhz && o.toKhz <= b.toKhz),
  );
  return [...plan.filter((b) => b.kind === "mw"), ...named].toSorted(
    (a, b) => a.fromKhz - b.fromKhz,
  );
}

/** The frequency a band is scored at: its middle. */
export function bandCentreKhz(b: Band): number {
  return Math.round((b.fromKhz + b.toKhz) / 2);
}

/** The start of the step (by default the hour) that contains `t`. */
export function floorToStep(t: Date, stepMin = OUTLOOK_STEP_MIN): Date {
  const ms = stepMin * 60_000;
  return new Date(Math.floor(t.getTime() / ms) * ms);
}

export function buildOutlook(o: {
  predict: PathPredictor;
  place: Place;
  bands: readonly Band[];
  targetTags: readonly string[];
  from: Date;
  hours?: number;
}): Outlook {
  const rx = { lat: o.place.lat, lon: o.place.lon };
  const tx = destinationPoint(rx, rx.lat >= 0 ? 180 : 0, OUTLOOK_KM);
  const steps = ((o.hours ?? OUTLOOK_HOURS) * 60) / OUTLOOK_STEP_MIN;
  const rows: OutlookRow[] = [];
  for (let i = 0; i < steps; i++) {
    // Each row is judged at its middle.
    const at = new Date(o.from.getTime() + (i + 0.5) * OUTLOOK_STEP_MIN * 60_000);
    rows.push({
      at: new Date(o.from.getTime() + i * OUTLOOK_STEP_MIN * 60_000),
      elevation: solarElevationDeg(rx.lat, rx.lon, at),
      cells: o.bands.map((b) =>
        o.predict({ tx, rx, khz: bandCentreKhz(b), at, targetTags: o.targetTags }),
      ),
    });
  }
  return { bands: o.bands, tx, rows };
}

/** What becomes of a signal: it arrives (likely or possible), or it is lost on the way. */
export type Fate = "likely" | "possible" | "absorbed" | "escapes";

/** A lost signal went through the F2 layer when the model says so; otherwise the D layer took it. */
export function fateOf(p: Prediction): Fate {
  if (p.level !== "unlikely") return p.level;
  return p.reasons.some((r) => r.code === "above-muf" || r.code === "skip-zone")
    ? "escapes"
    : "absorbed";
}

/**
 * The bands of one row that share a fate, as text: neighbours are joined
 * ("MW, 120 m to 41 m"). Empty when there is none.
 */
export function bandsWith(
  fate: Fate,
  bands: readonly Band[],
  cells: readonly Prediction[],
): string {
  const runs: Band[][] = [];
  let run: Band[] = [];
  bands.forEach((b, i) => {
    // A run does not cross from mediumwave into shortwave.
    const joins = run.length > 0 && run[run.length - 1].kind === b.kind;
    if (cells[i] && fateOf(cells[i]) === fate) {
      if (run.length && !joins) {
        runs.push(run);
        run = [];
      }
      run.push(b);
    } else if (run.length) {
      runs.push(run);
      run = [];
    }
  });
  if (run.length) runs.push(run);
  return runs
    .map((r) =>
      r.length > 2 ? `${r[0].label} to ${r[r.length - 1].label}` : r.map((b) => b.label).join(", "),
    )
    .join(", ");
}

/** How much daylight a row has, 0 (night) to 1 (day), smooth through twilight. */
export function daylightOf(elevation: number): number {
  const t = Math.max(0, Math.min(1, (elevation + 6) / 12));
  return t * t * (3 - 2 * t);
}
