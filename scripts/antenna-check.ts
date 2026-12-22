// Checks the antenna rules in src/domain/antenna.ts against a thin-wire simulation
// (scripts/lib/antenna-sim.ts). Research tool, not part of the site; prints to stdout.
//
//   vp run antenna
//
// docs/planner/how-we-calculate.md#antenna-size and the antenna pages under docs/learn/antennas/
// quote these numbers. When you change a rule or a set-up here, run it and update them.
// Every set-up is a model, not a measurement: an ideal thin rod, ideal or crude ground sides,
// and assumed input circuits.

import { LONGER_BETTER_CM_KHZ, ROD, WAVE_CM_KHZ, WIRE } from "../src/domain/antenna.ts";
import {
  C0,
  capacitor,
  coil,
  dB,
  div,
  efie,
  type Complex,
  type Feed,
  monopole,
  parallel,
  abs,
  add,
  mul,
  segments,
  voltageAt,
} from "./lib/antenna-sim.ts";

const ROD_RADIUS = 0.0025;
const WIRE_RADIUS = 0.0005;
const pF = 1e-12;
const cm = (m: number) => `${Math.round(m * 100)} cm`;
const signed = (x: number) => `${x >= 0 ? "+" : "−"}${Math.abs(x).toFixed(1)}`;

/** Voltage per field strength, metres, for an antenna of `length` metres. */
type Scenario = (length: number, f: number) => number;

/** The antenna and the radio's ground side, as seen from the socket. */
interface Ground {
  readonly name: string;
  feed(length: number, f: number): Feed;
  /** Length step for scans, metres: coarser where each length is a larger solve. */
  readonly step: number;
}

/** What the socket connects the antenna to: its load, and the share of the socket's voltage the chip gets. */
interface Input {
  readonly name: string;
  load(f: number): Complex;
  gain(f: number): Complex;
}

const memo = <T>(fn: (length: number, f: number) => T) => {
  const seen = new Map<string, T>();
  return (length: number, f: number): T => {
    const key = `${length.toFixed(4)}|${f}`;
    if (!seen.has(key)) seen.set(key, fn(length, f));
    return seen.get(key)!;
  };
};

/** A rod against a short ground side in free space: the radio alone, or a lead on its ground. */
const againstStub = (stub: number) =>
  memo((length, f) => {
    const D = 0.025;
    const N = Math.round((length + stub) / D);
    return efie({ zA: -stub, zB: -stub + N * D, N, f, radiusAt: () => ROD_RADIUS, feedAt: 0 });
  });

const overGround = memo((length, f) => monopole(length, ROD_RADIUS, f));
const GROUNDS = {
  ideal: { name: "ideal ground", feed: overGround, step: 0.01 },
  hand: {
    name: "ideal ground, 100 ohms in it (a hand)",
    feed: (length: number, f: number) => {
      const r = overGround(length, f);
      return { Z: add(r.Z, [100, 0]), heff: r.heff };
    },
    step: 0.01,
  },
  alone: { name: "radio alone (10 cm ground side)", feed: againstStub(0.1), step: 0.025 },
  lead: { name: "1 m lead on the ground side", feed: againstStub(1.0), step: 0.025 },
} satisfies Record<string, Ground>;

const capacitive = (pf: number): Input => ({
  name: `${pf} pF`,
  load: (f) => capacitor(f, pf * pF),
  gain: () => [1, 0],
});

/**
 * An FM input with a coil: `series` farads from the socket to the chip's FM pin, which has a
 * coil of `henry` to ground and its own 5 pF and 4 kilohms. Silicon Labs' reference for a whip
 * (AN383, figure 29): 18 pF and 180 nH. The ATS Mini V1 to V3 as described in
 * esp32-si4732/ats-mini discussion 73: 18 pF (C28) and 150 nH. The V4's values are not published.
 */
const withCoil = (name: string, series: number, henry: number): Input => {
  const pin = (f: number) => parallel(parallel(coil(f, henry), capacitor(f, 5 * pF)), [4000, 0]);
  const branch = (f: number) => add(capacitor(f, series), pin(f));
  return { name, load: branch, gain: (f) => div(pin(f), branch(f)) };
};
const AN383 = withCoil("AN383 input (18 pF, 180 nH)", 18 * pF, 180e-9);
const ATS = withCoil("ATS Mini V1-V3 input (18 pF, 150 nH)", 18 * pF, 150e-9);

const scenario =
  (g: Ground, input: Input): Scenario =>
  (length, f) => {
    const feed = g.feed(length, f);
    const load = input.load(f);
    return abs(mul(mul(feed.heff, div(load, add(feed.Z, load))), input.gain(f)));
  };

/** Best length, the lengths within 3 dB of it, and up to which length a longer rod is better. */
function scan(v: Scenario, f: number, from = 0.2, to = 2.2, step = 0.01) {
  const points: { L: number; v: number }[] = [];
  for (let L = from; L <= to + 1e-9; L += step) points.push({ L, v: v(L, f) });
  const top = points.reduce((m, p, i) => (p.v > points[m].v ? i : m), 0);
  const best = points[top];
  // The stretch around the best length that stays within 3 dB of it.
  let lo = top;
  let hi = top;
  while (lo > 0 && dB(points[lo - 1].v / best.v) > -3) lo--;
  while (hi < points.length - 1 && dB(points[hi + 1].v / best.v) > -3) hi++;
  const fall = points.findIndex((p, i) => i > 0 && p.v < points[i - 1].v);
  const rising = fall > 0 ? points[fall - 1].L : to;
  const at = (L: number) =>
    dB(points.reduce((m, p) => (Math.abs(p.L - L) < Math.abs(m.L - L) ? p : m)).v / best.v);
  return { best: best.L, lo: points[lo].L, hi: points[hi].L, rising, at };
}

const FM = 94.5e6;
const lambda = (f: number) => C0 / f;

console.log(`== 1. Rod 5 mm thick on a high-impedance socket at ${FM / 1e6} MHz`);
console.log(
  `   A fifth of the wave is ${cm(lambda(FM) / 5)}. dB against each set-up's best length.`,
);
const setups: [string, Scenario, number][] = (
  [
    [GROUNDS.ideal, capacitive(25)],
    [GROUNDS.ideal, capacitive(10)],
    [GROUNDS.ideal, capacitive(5)],
    [GROUNDS.ideal, AN383],
    [GROUNDS.ideal, ATS],
    [GROUNDS.hand, capacitive(25)],
    [GROUNDS.hand, ATS],
    [GROUNDS.alone, capacitive(25)],
    [GROUNDS.alone, ATS],
    [GROUNDS.lead, capacitive(25)],
    [GROUNDS.lead, ATS],
  ] as [Ground, Input][]
).map(([g, i]) => [`${g.name}, ${i.name}`, scenario(g, i), g.step]);
for (const [name, v, step] of setups) {
  const s = scan(v, FM, 0.2, 2.2, step);
  console.log(
    `   ${name.padEnd(62)} best ${cm(s.best).padStart(6)} (${(s.best / lambda(FM)).toFixed(2)} λ), within 3 dB ${cm(s.lo)} to ${cm(s.hi)}; longer is better up to ${cm(s.rising)} (${(s.rising / lambda(FM)).toFixed(2)} λ) | 50 cm ${signed(s.at(0.5))}, 76 cm ${signed(s.at(0.76))}, 100 cm ${signed(s.at(1.0))}, 121 cm ${signed(s.at(1.21))}`,
  );
}

console.log("\n== 2. Band edges, rod over ideal ground, 25 pF");
for (const f of [87.5e6, 108e6]) {
  const s = scan(scenario(GROUNDS.ideal, capacitive(25)), f);
  console.log(
    `   ${(f / 1e6).toFixed(1)} MHz: best ${cm(s.best)} (${(s.best / lambda(f)).toFixed(2)} λ); longer is better up to ${cm(s.rising)}`,
  );
}

console.log(
  "\n== 3. 7 m of 1 mm wire on shortwave, ideal ground, 25 pF, against the capacitive divider",
);
{
  const L = 7;
  const ca = (55.6 * pF * L) / (Math.log(L / WIRE_RADIUS) - 1);
  const divider = (L / 2) * (ca / (ca + 25 * pF));
  console.log(
    `   Divider: wire ${(ca / pF).toFixed(1)} pF, ${divider.toFixed(2)} m of effective height`,
  );
  for (const mhz of [3.9, 6.1, 7.3, 9.6, 11.8, 13.7, 15.4, 17.7, 21.6, 25.8]) {
    const f = mhz * 1e6;
    const v = voltageAt(monopole(L, WIRE_RADIUS, f), capacitor(f, 25 * pF));
    console.log(
      `   ${String(mhz).padStart(5)} MHz, ${(L / lambda(f)).toFixed(2)} λ: ${v.toFixed(2)} m, ${signed(dB(v / divider))} dB against the divider`,
    );
  }
}

console.log("\n== 4. The planner's matched-socket curve against the simulation, 94.5 MHz");
for (const [name, design, a] of [
  ["Rod 5 mm", ROD, ROD_RADIUS],
  ["Wire 1 mm", WIRE, WIRE_RADIUS],
] as const) {
  // The load is the resistance at the simulated resonance, as the curve's is at the tuned size.
  let res = 0.6;
  for (let L = 0.6; L <= 0.9; L += 0.005)
    if (Math.abs(monopole(L, a, FM).Z[1]) < Math.abs(monopole(res, a, FM).Z[1])) res = L;
  const r0 = monopole(res, a, FM).Z[0];
  const share = (L: number) => {
    const z = monopole(L, a, FM).Z;
    return 10 * Math.log10((4 * z[0] * r0) / ((z[0] + r0) ** 2 + z[1] ** 2));
  };
  let worst110 = 0;
  let worst121 = 0;
  for (let L = 0.4; L <= 1.21 + 1e-9; L += 0.01) {
    const diff = Math.abs(design.levelDb(L * 100, FM / 1000) - share(L));
    if (L <= 1.1 + 1e-9) worst110 = Math.max(worst110, diff);
    worst121 = Math.max(worst121, diff);
  }
  console.log(
    `   ${name}: resonant at ${cm(res)} (planner: ${cm(design.tunedCm(FM / 1000) / 100)}); largest difference ${worst110.toFixed(1)} dB from 40 to 110 cm, ${worst121.toFixed(1)} dB up to 121 cm`,
  );
}

console.log(
  "\n== 5. What fully out costs: dB below the best length a rod can be pushed in to (0.0: fully out is best)",
);
{
  const freqs = [87.5e6, 98e6, 108e6];
  console.log(
    `   ${"".padEnd(62)} ${freqs.map((f) => `${(f / 1e6).toFixed(1)} MHz`.padStart(28)).join("")}`,
  );
  console.log(
    `   ${"".padEnd(62)} ${freqs.map(() => "50 cm   76 cm  100 cm".padStart(28)).join("")}`,
  );
  for (const [name, v, step] of setups) {
    const cells = freqs.map((f) =>
      [0.5, 0.76, 1.0]
        .map((full) => {
          const st = step;
          let best = 0;
          for (let L = 0.2; L <= full + 1e-9; L += st) best = Math.max(best, v(L, f));
          return dB(v(full, f) / best)
            .toFixed(1)
            .replace("-0.0", "0.0")
            .padStart(7);
        })
        .join(" "),
    );
    console.log(`   ${name.padEnd(62)} ${cells.map((c) => c.padStart(28)).join("")}`);
  }
}

console.log("\n== 6. Up to which length a longer rod is better (LONGER_BETTER_CM_KHZ)");
{
  // Without a lead the rule must hold; with one, the lead is part of the antenna and it may not.
  const rule = LONGER_BETTER_CM_KHZ / WAVE_CM_KHZ;
  for (const [label, rows] of [
    ["Without a lead", setups.filter(([name]) => !name.includes("lead"))],
    ["With a 1 m lead", setups.filter(([name]) => name.includes("lead"))],
  ] as const) {
    let worst = { waves: Infinity, name: "", f: 0 };
    for (const f of [87.5e6, 94.5e6, 108e6])
      for (const [name, v, step] of rows) {
        const waves = scan(v, f, 0.2, 2.2, step).rising / lambda(f);
        if (waves < worst.waves) worst = { waves, name, f };
      }
    console.log(
      `   ${label}: up to ${worst.waves.toFixed(2)} λ (${worst.name}, ${(worst.f / 1e6).toFixed(1)} MHz). The planner's ${rule.toFixed(2)} λ ${rule <= worst.waves + 1e-9 ? "holds" : "does not hold"}.`,
    );
  }
}

console.log(`\nSegments per dipole: ${segments(2, ROD_RADIUS)} (Hallén), 2.5 cm (free space).`);
