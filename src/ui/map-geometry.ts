// Both projections read the same delta format, at different resolutions.
import type { LatLon } from "../domain/geo.ts";

export type PackedLine = readonly number[];
export interface XY {
  readonly x: number;
  readonly y: number;
}

export const n = (v: number) => Math.round(v * 10) / 10;
export const join = (points: readonly XY[]) => points.map((p) => `${n(p.x)} ${n(p.y)}`).join("L");

export function unpack(line: PackedLine, perDegree: 10 | 100): LatLon[] {
  const out: LatLon[] = [];
  let [lon, lat] = [0, 0];
  for (let i = 0; i < line.length; i += 2) {
    lon += line[i];
    lat += line[i + 1];
    out.push({ lat: lat / perDegree, lon: lon / perDegree });
  }
  return out;
}

/** Interpolate by distance along the ground, not by the length of a projected arc. */
export function pointAt(points: readonly XY[], fraction: number): XY {
  const step = fraction * (points.length - 1);
  const i = Math.floor(step);
  const p = points[i];
  const q = points[i + 1] ?? p;
  return { x: p.x + (q.x - p.x) * (step - i), y: p.y + (q.y - p.y) * (step - i) };
}
