// The small globe in a station's details: the path from a transmitter to the
// listener on a round Earth, seen from low orbit across the path, and the way
// the signal takes between the ground and the ionosphere. Positions on the
// ground are true. Heights are drawn too tall on long paths, or the hops would
// be flat. Pure, so it can be tested.

import type { Beam } from "../domain/types.ts";
import {
  bearingDeg,
  destinationPoint,
  distanceKm,
  intermediatePoint,
  type LatLon,
} from "../domain/geo.ts";
import { HOP_KM } from "../domain/ionosphere.ts";

const EARTH_KM = 6371;
/** Where shortwave turns back, and where mediumwave does at night. */
const F2_KM = 300;
const E_KM = 110;
/** The daytime absorber. */
const D_KM = 75;
const RAD = Math.PI / 180;

type Vec = readonly [number, number, number];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const mix = (a: Vec, s: number, b: Vec, t: number): Vec => [
  a[0] * s + b[0] * t,
  a[1] * s + b[1] * t,
  a[2] * s + b[2] * t,
];
const unit = (a: Vec): Vec => mix(a, 1 / (Math.hypot(...a) || 1), a, 0);
const vec = ({ lat, lon }: LatLon): Vec => [
  Math.cos(lat * RAD) * Math.cos(lon * RAD),
  Math.cos(lat * RAD) * Math.sin(lon * RAD),
  Math.sin(lat * RAD),
];

/** What becomes of the signal on its way to the listener. */
export type Way =
  | "bounce"
  /** Comes down beyond the listener, `skipKm` from the transmitter. */
  | "skip"
  /** Through the ionosphere into space. */
  | "escape"
  | "ground"
  /** Lost in the D layer by day. */
  | "absorbed";

export interface GlobeInput {
  readonly tx: LatLon;
  readonly rx: LatLon;
  readonly khz: number;
  readonly way: Way;
  readonly skipKm?: number;
  readonly beam?: Beam;
  /** Where the sun stands overhead. */
  readonly sun: LatLon;
  readonly width: number;
}

/** A line of world.json: the first point, then steps, in tenths of a degree. */
export type PackedLine = readonly number[];

export interface XY {
  readonly x: number;
  readonly y: number;
}

/** Hops to the listener; the model's own limit for one is 4000 km. */
export function hopsFor(km: number, khz: number): number {
  return Math.max(1, Math.ceil(km / (khz < 1710 ? HOP_KM / 2 : HOP_KM)));
}

const n = (v: number) => Math.round(v * 10) / 10;
const join = (points: readonly XY[]) => points.map((p) => `${n(p.x)} ${n(p.y)}`).join("L");

export function globe(o: GlobeInput) {
  const km = distanceKm(o.tx.lat, o.tx.lon, o.rx.lat, o.rx.lon);
  const toYou = bearingDeg(o.tx.lat, o.tx.lon, o.rx.lat, o.rx.lon);
  /** A point on the great circle through both ends, `d` km from the transmitter. */
  const along = (d: number) => destinationPoint(o.tx, toYou, d);
  const reach = Math.max(km, o.way === "skip" ? (o.skipKm ?? 0) : 0);

  // -------------------------------------------------------------- the camera
  const up = vec(along(reach / 2));
  const ahead = vec(along(reach / 2 + 1));
  const across = unit(cross(up, mix(ahead, 1, up, -dot(ahead, up))));
  /** Horizontal, across the path, on its northern side: north is away from you. */
  const away: Vec = across[2] >= 0 ? across : mix(across, -1, across, 0);
  const right = cross(away, up);
  const span = 2 * EARTH_KM * Math.sin(Math.min(Math.PI, reach / EARTH_KM) / 2);
  const scale = Math.min((o.width - 84) / Math.max(span, 1), 0.3);
  const R = EARTH_KM * scale;
  // The horizon stands this far above the middle of the path, in pixels.
  const tilt = Math.min(45 * RAD, Math.max(15 * RAD, Math.acos(Math.max(0, 1 - 62 / R))));
  const [cosT, sinT] = [Math.cos(tilt), Math.sin(tilt)];
  const view = mix(up, sinT, away, -cosT);

  /** From the centre of the planet, y down. */
  const flat = (v: Vec, h = 0): XY => {
    const r = R + h;
    return { x: r * dot(v, right), y: -r * (dot(v, up) * cosT + dot(v, away) * sinT) };
  };
  const tall = Math.max(1, 38 / (F2_KM * scale * cosT));
  const height = (h: number) => h * scale * tall;
  const layerKm = o.khz < 1710 ? E_KM * 1.6 : F2_KM;
  const crest = height(layerKm);

  // --------------------------------------------------------------- the frame
  const ends = [0, reach].map((d) => flat(vec(along(d))));
  const top = Math.min(-R, flat(up, crest * (o.way === "escape" ? 1.45 : 1)).y) - 14;
  const bottom = Math.max(...ends.map((p) => p.y)) + 34;
  const frameHeight = Math.min(230, Math.max(150, bottom - top));
  const shift = { x: o.width / 2, y: frameHeight - bottom };
  const place = (p: XY): XY => ({ x: p.x + shift.x, y: p.y + shift.y });
  const on = (p: LatLon, h = 0) => place(flat(vec(p), h));
  const centre = place({ x: 0, y: 0 });

  // --------------------------------------------------------------- the ground
  /** On the near side as it is; behind the planet moved out to its edge. */
  const edge = (v: Vec): XY => {
    const p = flat(v);
    if (dot(v, view) >= 0) return p;
    const r = Math.hypot(p.x, p.y) || 1;
    return { x: (p.x / r) * R, y: (p.y / r) * R };
  };
  const near = (p: XY) => p.x > -60 && p.x < o.width + 60 && p.y > -60 && p.y < frameHeight + 60;
  function unpack(line: PackedLine): Vec[] {
    const out: Vec[] = [];
    let [lon, lat] = [0, 0];
    for (let i = 0; i < line.length; i += 2) {
      lon += line[i];
      lat += line[i + 1];
      out.push(vec({ lat: lat / 10, lon: lon / 10 }));
    }
    return out;
  }
  /** Filled shapes: what lies behind the planet runs along its edge. */
  const land = (lines: readonly PackedLine[]) =>
    lines
      .map(unpack)
      .filter((l) => l.some((v) => dot(v, view) > 0))
      .map((l) => l.map((v) => place(edge(v))))
      .filter((l) => l.some(near))
      .map((l) => `M${join(l)}Z`)
      .join("");
  /** Lines: only the visible pieces. */
  function borders(lines: readonly PackedLine[]): string {
    let d = "";
    for (const line of lines) {
      let pen = false;
      for (const v of unpack(line)) {
        const p = place(flat(v));
        const seen = dot(v, view) > 0 && near(p);
        if (seen) d += `${pen ? "L" : "M"}${n(p.x)} ${n(p.y)}`;
        pen = seen;
      }
    }
    return d;
  }

  /** The dark half: half the day-night line, then back along the edge of the planet. */
  function night(): string {
    const sun = vec(o.sun);
    const a = unit(cross(sun, view));
    const b0 = cross(sun, a);
    const b = dot(b0, view) >= 0 ? b0 : mix(b0, -1, b0, 0);
    const c0 = cross(view, a);
    const c = dot(c0, sun) <= 0 ? c0 : mix(c0, -1, c0, 0);
    const turn = Array.from({ length: 41 }, (_, i) => (i * Math.PI) / 40);
    const line = turn.map((t) => mix(a, Math.cos(t), b, Math.sin(t)));
    const back = turn.map((t) => mix(a, -Math.cos(t), c, Math.sin(t)));
    return `M${join([...line, ...back].map((v) => place(flat(v))))}Z`;
  }

  /** Where the beam lands: a leaf along its direction, or rings for all directions. */
  function beam(): string {
    if (o.beam === undefined) return "";
    const far = Math.min(16_000, Math.max(km * 1.3, 700));
    if (o.beam === "all")
      return [0.3, 0.6]
        .map((q) => {
          const ring = Array.from({ length: 36 }, (_, i) =>
            place(edge(vec(destinationPoint(o.tx, i * 10, km * q)))),
          );
          return `M${join(ring)}Z`;
        })
        .join("");
    const centreDeg = o.beam;
    const leaf = Array.from({ length: 61 }, (_, i) => {
      const t = -90 + 3 * i;
      const d = far * Math.cos(t * RAD) ** 7;
      return place(edge(vec(destinationPoint(o.tx, centreDeg + t, d))));
    });
    return `M${join(leaf)}Z`;
  }

  // --------------------------------------------------------------- the signal
  /** Straight up, turned around by the layer, straight down: 0 at the ends, 1 at the crest. */
  const arch = (t: number) => {
    const s = Math.abs(2 * t - 1);
    const soft = 0.3;
    return (s > soft ? 1 - s : 1 - soft / 2 - (s * s) / (2 * soft)) / (1 - soft / 2);
  };
  const hops = o.way === "bounce" ? hopsFor(km, o.khz) : 1;
  function ray(): XY[] {
    const steps = 28;
    const over = (length: number, count: number, until = 1) =>
      Array.from({ length: steps * count + 1 }, (_, i) => {
        const t = (i / steps) * until;
        return on(along((t * length) / count), crest * arch(t % 1 || (t ? 1 : 0)));
      });
    if (o.way === "ground") return over(km, 1).map((_, i) => on(along((i / steps) * km), 2));
    if (o.way === "skip") return over(reach, 1);
    if (o.way === "absorbed")
      return [on(o.tx), on(along(Math.min(km / 2, 250) * 0.8), height(D_KM) * 0.9)];
    if (o.way === "escape") {
      const lean = Math.min(km * 0.42, 1500);
      return [on(o.tx), on(along(lean), crest * 1.42)];
    }
    return over(km, hops);
  }
  const points = ray();
  const tip = points[points.length - 1];
  const before = points[points.length - 2];

  /** The layer that turns the signal, a little longer than the path. */
  const overhang = Math.max(200, reach * 0.12);
  const layer = Array.from({ length: 41 }, (_, i) =>
    on(along(-overhang + ((reach + 2 * overhang) * i) / 40), crest + 3),
  );

  const leftOfLayer = layer.reduce((a, b) => (Math.abs(b.x - 34) < Math.abs(a.x - 34) ? b : a));

  const northHere = unit(mix([0, 0, 1], 1, up, -up[2]));
  const northDeg =
    Math.atan2(dot(northHere, right), Math.max(0.02, dot(northHere, away)) * sinT) / RAD || 0;

  return {
    km,
    hops,
    height: n(frameHeight),
    planet: { x: n(centre.x), y: n(centre.y), r: n(R) },
    you: on(o.rx),
    tx: on(o.tx),
    /** On the ground, from the transmitter to you. */
    path: (steps: number) =>
      Array.from({ length: steps + 1 }, (_, i) =>
        on(intermediatePoint(o.tx.lat, o.tx.lon, o.rx.lat, o.rx.lon, i / steps)),
      ),
    ray: `M${join(points)}`,
    /** Where the signal touches the ground on its way, or lands beyond you. */
    touches:
      o.way === "skip"
        ? [tip]
        : Array.from({ length: hops - 1 }, (_, i) => on(along(((i + 1) * km) / hops))),
    tip,
    tipDeg: n(Math.atan2(tip.y - before.y, tip.x - before.x) / RAD),
    layer: `M${join(layer)}`,
    /** Just above the layer at the left edge, for its name. */
    layerName: { x: 10, y: n(Math.max(16, leftOfLayer.y - 8)) },
    northDeg: n(northDeg),
    beam: beam(),
    night: night(),
    land,
    borders,
  };
}
