// The geometry of the home page's picture: one hop from a transmitter to the
// listener, seen from the side, on the curved Earth. Distances and heights are
// to scale; only the mast and the radio are not. Pure, so it can be tested.

import { OUTLOOK_KM } from "./outlook.ts";

const EARTH_KM = 6371;
/** The layers' heights in km, as on the Learn page "Day, night and the sun". */
export const D_LAYER = [60, 90] as const;
export const F2_LAYER = [250, 400] as const;

export interface HopOptions {
  /** Width of the picture. */
  width: number;
  /** From either edge of the picture to the ends of the path. */
  inset: number;
  /** Sky above the F2 layer. */
  top: number;
  /** Ground below the edges, for the names of the two ends. */
  foot: number;
  /** Heights of the mast and of the radio with its rod. */
  mast: number;
  rod: number;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

const n = (v: number) => Number(v.toFixed(1));

export function hopGeometry(o: HopOptions) {
  const half = OUTLOOK_KM / 2 / EARTH_KM;
  /** Pixels per km. */
  const scale = (o.width - 2 * o.inset) / (2 * EARTH_KM * Math.sin(half));
  const cx = o.width / 2;
  const crest = o.top + F2_LAYER[1] * scale;
  const cy = crest + EARTH_KM * scale;

  /** A point `km` along the ground from the transmitter, `up` km above it. */
  const at = (km: number, up: number): Point => {
    const a = km / EARTH_KM - half;
    const r = (EARTH_KM + up) * scale;
    return { x: n(cx + r * Math.sin(a)), y: n(cy - r * Math.cos(a)) };
  };
  /** Height of the arc `up` km above the ground, at a horizontal position. */
  const yAt = (x: number, up: number) =>
    n(cy - Math.sqrt(((EARTH_KM + up) * scale) ** 2 - (x - cx) ** 2));

  const [x0, x1] = [-4, o.width + 4];
  const arc = (up: number, back = false) => {
    const r = n((EARTH_KM + up) * scale);
    const [a, b] = back ? [x1, x0] : [x0, x1];
    return `${back ? "L" : "M"}${a} ${yAt(a, up)}A${r} ${r} 0 0 ${back ? 0 : 1} ${b} ${yAt(b, up)}`;
  };
  const layer = ([low, high]: readonly [number, number]) => `${arc(high)}${arc(low, true)}Z`;

  const height = n(yAt(0, 0) + o.foot);
  const [tx, rx] = [at(0, 0), at(OUTLOOK_KM, 0)];
  const from: Point = { x: tx.x, y: n(tx.y - o.mast) };
  const to: Point = { x: rx.x, y: n(rx.y - o.rod) };

  /** Up, bent back by the layer, and down. `up` is where the straight lines would meet. */
  const bounce = (up: number) => {
    const v = at(OUTLOOK_KM / 2, up);
    const on = (p: Point, t: number) => `${n(p.x + (v.x - p.x) * t)} ${n(p.y + (v.y - p.y) * t)}`;
    return `M${from.x} ${from.y}L${on(from, 0.78)}Q${v.x} ${v.y} ${on(to, 0.78)}L${to.x} ${to.y}`;
  };
  const line = (end: Point) => `M${from.x} ${from.y}L${end.x} ${end.y}`;
  const absorbed = at(330, 84);
  const escaped: Point = { x: at(640, 0).x, y: 12 };

  return {
    height,
    scale,
    tx,
    rx,
    from,
    to,
    ground: `${arc(0)}V${height + 4}H${x0}Z`,
    f2: layer(F2_LAYER),
    d: layer(D_LAYER),
    yAt,
    at,
    absorbed,
    escaped,
    rays: {
      likely: bounce(350),
      possible: bounce(300),
      absorbed: line(absorbed),
      escapes: line(escaped),
    },
  };
}
