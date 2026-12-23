// The small globe in a station's details: the path from a transmitter to the
// listener on a round Earth, seen from low orbit across the path, and the way
// the signal takes between the ground and the ionosphere. Positions on the
// ground are true. Heights are drawn too tall on long paths, or the hops would
// be flat. Pure, so it can be tested.

import type { LatLon } from "../domain/geo.ts";
import { n, join, unpack, type XY, type PackedLine } from "./map-geometry.ts";
import type { Route } from "./signal-path.ts";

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

/** Round the crest where the ionosphere turns the signal back. */
function arch(t: number) {
  const s = Math.abs(2 * t - 1);
  const soft = 0.3;
  return (s > soft ? 1 - s : 1 - soft / 2 - (s * s) / (2 * soft)) / (1 - soft / 2);
}

export function globe(o: Route, sunPosition: LatLon, width: number) {
  const { km, hops, reach, along } = o;
  // -------------------------------------------------------------- the camera
  const up = vec(along(reach / 2));
  const ahead = vec(along(reach / 2 + 1));
  const across = unit(cross(up, mix(ahead, 1, up, -dot(ahead, up))));
  /** Horizontal, across the path, on its northern side: north is away from you. */
  const away: Vec = across[2] >= 0 ? across : mix(across, -1, across, 0);
  const right = cross(away, up);
  const span = 2 * EARTH_KM * Math.sin(Math.min(Math.PI, reach / EARTH_KM) / 2);
  const scale = Math.min((width - 84) / Math.max(span, 1), 0.3);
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
  const shift = { x: width / 2, y: frameHeight - bottom };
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
  const near = (p: XY) => p.x > -60 && p.x < width + 60 && p.y > -60 && p.y < frameHeight + 60;
  const vectors = (line: PackedLine) => unpack(line, 10).map(vec);
  /** Filled shapes: what lies behind the planet runs along its edge. */
  const land = (lines: readonly PackedLine[]) =>
    lines
      .map(vectors)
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
      for (const v of vectors(line)) {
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
    const sun = vec(sunPosition);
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

  const beam = o.outlines.map((line) => `M${join(line.map((p) => place(edge(vec(p)))))}Z`).join("");

  // The trace is indexed by ground distance, with height only added here.
  const points = o.track.map((pt, i) => {
    if (o.way === "ground" || o.way === "direct") return on(pt, 2);
    const t = (i * hops) / (o.track.length - 1);
    if (o.way === "absorbed") return on(pt, height(D_KM) * t);
    if (o.way === "escape") return on(pt, crest * 1.42 * t);
    return on(pt, crest * arch(t % 1));
  });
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
    ground: (p: LatLon) => on(p),
    points,
    layer: `M${join(layer)}`,
    /** Just above the layer at the left edge, for its name. */
    layerName: { x: 10, y: n(Math.max(16, leftOfLayer.y - 8)) },
    northDeg: n(northDeg),
    beam,
    night: night(),
    land,
    borders,
  };
}
