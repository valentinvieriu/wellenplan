// A thin-wire antenna simulation (method of moments), used by scripts/antenna-check.ts to
// check the rules in src/domain/antenna.ts. Research tool, not part of the site. Pure.
//
// Two solvers on a straight wire of radius `a`, frequency `f` in Hz, lengths in metres:
//   hallen()  a centre-fed dipole: Hallén's equation, pulses on the nodes, point matching,
//             current zero at the tips. A rod over an ideal ground is half of it (monopole()).
//   efie()    any feed point and radius along the wire: the electric-field integral equation in
//             Harrington's form (pulses on the interior nodes, finite differences for the charge).
//             Used for a rod against a short ground side (a radio alone).
// The kernel's static part is integrated in closed form (asinh), the rest by 8-point Gauss.
// Keep segments at least 4 radii long: the reduced kernel fails below about 2.
// Both return the impedance at the feed, Z = V / I, and the effective height for a field along
// the wire, heff = (1 / I) x the integral of the current: the open-circuit voltage is E x heff.

export type Complex = readonly [number, number];

export const C0 = 299_792_458;
const MU0 = 4e-7 * Math.PI;
const EPS0 = 1 / (MU0 * C0 * C0);
const ETA = MU0 * C0;

export const add = (a: Complex, b: Complex): Complex => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: Complex, b: Complex): Complex => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: Complex, b: Complex): Complex => [
  a[0] * b[0] - a[1] * b[1],
  a[0] * b[1] + a[1] * b[0],
];
export const div = (a: Complex, b: Complex): Complex => {
  const d = b[0] * b[0] + b[1] * b[1];
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
};
export const abs = (a: Complex): number => Math.hypot(a[0], a[1]);
export const scale = (a: Complex, s: number): Complex => [a[0] * s, a[1] * s];
/** Two impedances in parallel. */
export const parallel = (a: Complex, b: Complex): Complex => div(mul(a, b), add(a, b));
/** A capacitor's impedance, ohms. */
export const capacitor = (f: number, farad: number): Complex => [0, -1 / (2 * Math.PI * f * farad)];
/** A coil's impedance, ohms. */
export const coil = (f: number, henry: number): Complex => [0, 2 * Math.PI * f * henry];
export const dB = (ratio: number): number => 20 * Math.log10(ratio);

// 8-point Gauss-Legendre, the positive half.
const GX = [0.1834346424956498, 0.525532409916329, 0.7966664774136267, 0.9602898564975363];
const GW = [0.362683783378362, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763];

/** The integral of e^(-jkR) / (4 pi R) over z' from z1 to z2, R = sqrt((zm - z')^2 + a^2). */
function psi(zm: number, z1: number, z2: number, a: number, k: number): Complex {
  const exact = Math.asinh((z2 - zm) / a) - Math.asinh((z1 - zm) / a);
  let re = 0;
  let im = 0;
  const mid = (z1 + z2) / 2;
  const half = (z2 - z1) / 2;
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1]) {
      const z = mid + s * half * GX[i];
      const r = Math.hypot(zm - z, a);
      const w = GW[i] * half;
      re += (w * (Math.cos(k * r) - 1)) / r;
      im -= (w * Math.sin(k * r)) / r;
    }
  return [(exact + re) / (4 * Math.PI), im / (4 * Math.PI)];
}

/** Solves A x = b by Gaussian elimination with partial pivoting. */
function solve(matrix: readonly Complex[][], rhs: readonly Complex[]): Complex[] {
  const n = rhs.length;
  const A = matrix.map((r) => r.slice());
  const b = rhs.slice();
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (abs(A[r][i]) > abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]];
    [b[i], b[p]] = [b[p], b[i]];
    for (let r = i + 1; r < n; r++) {
      const f = div(A[r][i], A[i][i]);
      for (let c = i; c < n; c++) A[r][c] = sub(A[r][c], mul(f, A[i][c]));
      b[r] = sub(b[r], mul(f, b[i]));
    }
  }
  const x: Complex[] = Array.from({ length: n }, () => [0, 0]);
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i];
    for (let c = i + 1; c < n; c++) s = sub(s, mul(A[i][c], x[c]));
    x[i] = div(s, A[i][i]);
  }
  return x;
}

/** What a wire antenna presents at its feed. */
export interface Feed {
  /** Impedance at the feed, ohms. */
  readonly Z: Complex;
  /** Effective height, metres. */
  readonly heff: Complex;
}

/** Segments for a wire of this total length: `n`, fewer if a segment would be under 4 radii. */
export function segments(length: number, a: number, n = 42): number {
  let N = n;
  while (N > 8 && length / N < 4 * a) N -= 2;
  return N;
}

/** A centre-fed dipole of half-length L by Hallén's equation. N (even) segments over the whole dipole. */
export function hallen(L: number, a: number, f: number, N = segments(2 * L, a)): Feed {
  const k = (2 * Math.PI * f) / C0;
  const D = (2 * L) / N;
  const h = N / 2;
  // Unknowns: the current at nodes 0..h-1 (mirrored to the other arm; zero at the tip) and Hallén's constant.
  const A: Complex[][] = [];
  const b: Complex[] = [];
  for (let m = 0; m <= h; m++) {
    const zm = m * D;
    const row: Complex[] = [];
    for (let j = 0; j < h; j++) {
      let g = psi(zm, j * D - D / 2, j * D + D / 2, a, k);
      if (j > 0) g = add(g, psi(zm, -j * D - D / 2, -j * D + D / 2, a, k));
      row.push(g);
    }
    row.push([0, Math.cos(k * zm) / ETA]);
    A.push(row);
    b.push([0, -Math.sin(k * zm) / (2 * ETA)]); // a 1 V gap at the centre
  }
  const x = solve(A, b);
  let sum = scale(x[0], D);
  for (let j = 1; j < h; j++) sum = add(sum, scale(x[j], 2 * D));
  return { Z: div([1, 0], x[0]), heff: div(sum, x[0]) };
}

/** A rod of length L over an ideal ground: half a dipole's impedance and effective height. */
export function monopole(L: number, a: number, f: number): Feed {
  const d = hallen(L, a, f);
  return { Z: scale(d.Z, 0.5), heff: scale(d.heff, 0.5) };
}

/**
 * A straight wire from zA to zB, fed by a gap at `feedAt`, radius by position. N segments.
 * Free space, no ground.
 */
export function efie(o: {
  zA: number;
  zB: number;
  N: number;
  f: number;
  radiusAt: (z: number) => number;
  feedAt: number;
}): Feed {
  const k = (2 * Math.PI * o.f) / C0;
  const w = 2 * Math.PI * o.f;
  const D = (o.zB - o.zA) / o.N;
  const centres: number[] = [];
  for (let i = 1; i < o.N; i++) centres.push(o.zA + i * D);
  const Z = centres.map((zm) =>
    centres.map((zn) => {
      const a = Math.max(o.radiusAt(zm), o.radiusAt(zn));
      const vector = mul([0, w * MU0 * D], psi(zm, zn - D / 2, zn + D / 2, a, k));
      const p = (dm: number, dn: number) =>
        psi(zm + (dm * D) / 2, zn + (dn * D) / 2 - D / 2, zn + (dn * D) / 2 + D / 2, a, k);
      const charge = sub(add(p(1, 1), p(-1, -1)), add(p(1, -1), p(-1, 1)));
      return add(vector, div(charge, [0, w * EPS0 * D]));
    }),
  );
  let fi = 0;
  for (let i = 1; i < centres.length; i++)
    if (Math.abs(centres[i] - o.feedAt) < Math.abs(centres[fi] - o.feedAt)) fi = i;
  const I = solve(
    Z,
    centres.map((_, i): Complex => [i === fi ? 1 : 0, 0]),
  );
  let sum: Complex = [0, 0];
  for (const x of I) sum = add(sum, scale(x, D));
  return { Z: div([1, 0], I[fi]), heff: div(sum, I[fi]) };
}

/** |V at the load / E|, metres: the antenna (plus any series `extra` in its loop) into `load`. */
export function voltageAt(feed: Feed, load: Complex, extra: Complex = [0, 0]): number {
  return abs(mul(feed.heff, div(load, add(add(feed.Z, extra), load))));
}
