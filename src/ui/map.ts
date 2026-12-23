// The Planner's map: the Earth laid flat around the listener. Every place keeps
// its true distance and compass direction from the centre (the azimuthal
// equidistant projection), so a straight line from a mast to the centre is the
// way the signal takes, and a ring is a distance. Positions are in kilometres,
// x to the east and y to the south. Pure, so it can be tested.

import { bearingDeg, distanceKm, wrapLon, type LatLon } from "../domain/geo.ts";
import type { PackedLine, XY } from "./globe.ts";

const RAD = Math.PI / 180;
/** The far side of the Earth, all around the edge. */
export const RIM_KM = Math.PI * 6371;

// ---------------------------------------------------------------- the ground

const n = (v: number) => Math.round(v * 10) / 10;
const join = (points: readonly XY[]) => points.map((p) => `${n(p.x)} ${n(p.y)}`).join("L");
const RIM = `M${-n(RIM_KM)} 0a${n(RIM_KM)} ${n(RIM_KM)} 0 1 0 ${n(2 * RIM_KM)} 0a${n(RIM_KM)} ${n(RIM_KM)} 0 1 0 ${-n(2 * RIM_KM)} 0Z`;

/** A line of map.json: the first point, then steps, in hundredths of a degree. */
function unpack(line: PackedLine): LatLon[] {
  const out: LatLon[] = [];
  let [lon, lat] = [0, 0];
  for (let i = 0; i < line.length; i += 2) {
    lon += line[i];
    lat += line[i + 1];
    out.push({ lat: lat / 100, lon: lon / 100 });
  }
  return out;
}

/** Whether a closed line on the usual flat map goes around a point. */
function holds(ring: readonly LatLon[], p: LatLon): boolean {
  let inside = false;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    if (a.lat > p.lat === b.lat > p.lat) continue;
    if (p.lon < a.lon + ((p.lat - a.lat) * (b.lon - a.lon)) / (b.lat - a.lat)) inside = !inside;
  }
  return inside;
}

/** All paths are for `fill-rule: evenodd`. */
export function flatMap(centre: LatLon) {
  const farSide: LatLon = { lat: -centre.lat, lon: wrapLon(centre.lon + 180) };
  const at = (p: LatLon): XY => {
    const km = distanceKm(centre.lat, centre.lon, p.lat, p.lon);
    const deg = bearingDeg(centre.lat, centre.lon, p.lat, p.lon) * RAD;
    return { x: km * Math.sin(deg), y: -km * Math.cos(deg) };
  };

  /** Long steps are cut up: they are straight on the usual flat map, not on this one. */
  function trace(points: readonly LatLon[]): XY[] {
    const out: XY[] = [];
    const step = (a: LatLon, p: XY, b: LatLon, q: XY, depth: number) => {
      const km = distanceKm(a.lat, a.lon, b.lat, b.lon);
      const drawn = Math.hypot(q.x - p.x, q.y - p.y);
      // Near the far side a short step can run around the edge.
      if (depth && (km > 250 || (drawn > 300 && drawn > 2 * km && km > 1))) {
        const m = { lat: (a.lat + b.lat) / 2, lon: (a.lon + b.lon) / 2 };
        const mid = at(m);
        step(a, p, m, mid, depth - 1);
        step(m, mid, b, q, depth - 1);
      } else out.push(q);
    };
    let [from, p] = [points[0], at(points[0])];
    out.push(p);
    for (const to of points.slice(1)) {
      const q = at(to);
      step(from, p, to, q, 8);
      [from, p] = [to, q];
    }
    return out;
  }

  return {
    at,
    /** Filled shapes. One that covers the far side reaches the edge all around. */
    areas: (lines: readonly PackedLine[]) =>
      lines
        .map(unpack)
        .map((l) => `M${join(trace(l))}Z${holds(l, farSide) ? RIM : ""}`)
        .join(""),
    lines: (lines: readonly PackedLine[]) =>
      lines.map((l) => `M${join(trace(unpack(l)))}`).join(""),
    outline: (points: readonly LatLon[]) => `M${join(points.map(at))}Z`,

    /** The dark half of the Earth; `sun` is where the sun stands overhead. */
    night(sun: LatLon): string {
      const away = distanceKm(centre.lat, centre.lon, sun.lat, sun.lon) / 6371;
      const [up, side] = [Math.cos(away), Math.sin(away)];
      const toSun = bearingDeg(centre.lat, centre.lon, sun.lat, sun.lon);
      const day = up > 0;
      const edge = Array.from({ length: 180 }, (_, i): XY => {
        const deg = i * 2;
        const c = side * Math.cos((deg - toSun) * RAD);
        const km = Math.atan2(Math.abs(up), day ? -c : c) * 6371;
        return { x: km * Math.sin(deg * RAD), y: -km * Math.cos(deg * RAD) };
      });
      return `M${join(edge)}Z${day ? RIM : ""}`;
    },
  };
}

// ------------------------------------------------------------------ the view

/** The part of the map on the screen: its middle in km, and pixels per km. */
export interface MapView {
  readonly x: number;
  readonly y: number;
  readonly k: number;
}
export interface Size {
  readonly width: number;
  readonly height: number;
}

export const toScreen = (p: XY, v: MapView, s: Size): XY => ({
  x: s.width / 2 + (p.x - v.x) * v.k,
  y: s.height / 2 + (p.y - v.y) * v.k,
});

/** From the whole Earth to about 20 km across. */
function bounded(v: MapView, s: Size): MapView {
  const least = Math.min(s.width, s.height) / (2.1 * RIM_KM);
  const inside = (d: number) => Math.min(RIM_KM, Math.max(-RIM_KM, d));
  return { x: inside(v.x), y: inside(v.y), k: Math.min(s.width / 20, Math.max(least, v.k)) };
}

export const moved = (v: MapView, s: Size, dx: number, dy: number): MapView =>
  bounded({ ...v, x: v.x - dx / v.k, y: v.y - dy / v.k }, s);

/** Closer or further, with the place under `p` (in pixels) staying where it is. */
export function zoomed(v: MapView, s: Size, by: number, p: XY): MapView {
  const { k } = bounded({ ...v, k: v.k * by }, s);
  const keep = (mid: number, off: number) => mid + off / v.k - off / k;
  return bounded({ x: keep(v.x, p.x - s.width / 2), y: keep(v.y, p.y - s.height / 2), k }, s);
}

/** You and all the points, with room for the names around them. */
export function fitted(points: readonly XY[], s: Size): MapView {
  const xs = [0, ...points.map((p) => p.x)];
  const ys = [0, ...points.map((p) => p.y)];
  const [left, right, top, bottom] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ];
  const k = Math.min(
    Math.max(80, s.width - 160) / Math.max(right - left, 80),
    Math.max(80, s.height - 88) / Math.max(bottom - top, 80),
  );
  return bounded({ x: (left + right) / 2, y: (top + bottom) / 2, k }, s);
}

const STEPS = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
/** The distances to draw rings at, in km: those that cross the view, 70 pixels apart or more. */
export function ringsIn(v: MapView, s: Size): number[] {
  const step = STEPS.find((d) => d * v.k >= 70) ?? 10_000;
  const [w, h] = [s.width / 2 / v.k, s.height / 2 / v.k];
  const near = Math.hypot(Math.max(0, Math.abs(v.x) - w), Math.max(0, Math.abs(v.y) - h));
  // The edge of the map is a ring already.
  const far = Math.min(RIM_KM - 500, Math.hypot(Math.abs(v.x) + w, Math.abs(v.y) + h));
  const out: number[] = [];
  for (let d = Math.max(step, Math.ceil(near / step) * step); d <= far; d += step) out.push(d);
  return out;
}

/** Where a compass direction from you leaves the view; nothing while you are outside it. */
export function atEdge(v: MapView, s: Size, deg: number, pad: number): XY | undefined {
  const you = toScreen({ x: 0, y: 0 }, v, s);
  const [dx, dy] = [Math.sin(deg * RAD), -Math.cos(deg * RAD)];
  const reach = (from: number, to: number, d: number) =>
    Math.abs(d) < 1e-9 ? Infinity : ((d > 0 ? to - pad : pad) - from) / d;
  const px = Math.min(reach(you.x, s.width, dx), reach(you.y, s.height, dy), RIM_KM * v.k);
  return px > 40 ? { x: you.x + dx * px, y: you.y + dy * px } : undefined;
}

// ----------------------------------------------------------------- the marks

/** Neighbours closer than this on the screen share a mark, in pixels. */
const TOGETHER = 15;

/** One mark for places that would cover each other; the first (best) one gives the position. */
export function gather<T extends { readonly pos: XY }>(
  best: readonly T[],
  k: number,
): { readonly pos: XY; readonly items: readonly T[] }[] {
  const out: { pos: XY; items: T[] }[] = [];
  for (const item of best) {
    const near = out.find(
      (m) => Math.hypot(m.pos.x - item.pos.x, m.pos.y - item.pos.y) * k < TOGETHER,
    );
    if (near) near.items.push(item);
    else out.push({ pos: item.pos, items: [item] });
  }
  return out;
}

export interface MapLabel {
  readonly x: number;
  readonly y: number;
  readonly anchor: "start" | "middle" | "end";
}

export type Rect = readonly [left: number, top: number, right: number, bottom: number];
export const overlap = (a: Rect, b: Rect): boolean =>
  a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

const CHAR = 6.6;
const LINE = 15;
/**
 * Names beside the marks, the first (most important) ones first: right, left,
 * below or above, and none where it would cover another mark or name.
 */
export function placeLabels(
  marks: readonly { readonly at: XY; readonly r: number; readonly text: string }[],
  s: Size,
  /** Parts of the view that something else covers. */
  covered: readonly Rect[] = [],
): { labels: (MapLabel | undefined)[]; taken: readonly Rect[] } {
  const taken: Rect[] = [
    ...marks.map(({ at: { x, y }, r }): Rect => [x - r, y - r, x + r, y + r]),
    ...covered,
  ];
  const labels = marks.map(({ at: { x, y }, r, text }, i) => {
    const w = text.length * CHAR;
    const gap = r + 4;
    const beside = (left: number, anchor: MapLabel["anchor"]): [Rect, MapLabel] => [
      [left, y - 6, left + w, y + 6],
      { x: anchor === "start" ? left : left + w, y: y + 4, anchor },
    ];
    const centred = (top: number): [Rect, MapLabel] => [
      [x - w / 2, top, x + w / 2, top + LINE],
      { x, y: top + 11, anchor: "middle" },
    ];
    const tries = [
      beside(x + gap, "start"),
      beside(x - gap - w, "end"),
      centred(y + r + 2),
      centred(y - r - 2 - LINE),
      centred(y + r + 9),
      centred(y - r - 9 - LINE),
    ];
    for (const [box, label] of tries) {
      if (box[0] < 4 || box[1] < 4 || box[2] > s.width - 4 || box[3] > s.height - 4) continue;
      if (taken.some((t, j) => j !== i && overlap(t, box))) continue;
      taken.push(box);
      return label;
    }
    return undefined;
  });
  return { labels, taken };
}

/** The nearest mark in the direction of an arrow key. */
export function neighbour(
  from: XY,
  marks: readonly XY[],
  dir: "ArrowRight" | "ArrowLeft" | "ArrowDown" | "ArrowUp",
): number | undefined {
  const [ux, uy] = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[
    dir
  ];
  let best: number | undefined;
  let cost = Infinity;
  for (const [i, m] of marks.entries()) {
    const [dx, dy] = [m.x - from.x, m.y - from.y];
    const ahead = dx * ux + dy * uy;
    const beside = Math.abs(dx * uy - dy * ux);
    if (ahead < 1 || beside > 2 * ahead) continue;
    if (ahead + 2 * beside < cost) [cost, best] = [ahead + 2 * beside, i];
  }
  return best;
}
