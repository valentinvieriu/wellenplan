import { expect, test } from "vite-plus/test";
import { C0, capacitor, dB, efie, hallen, monopole, voltageAt } from "./antenna-sim.ts";

test("a thin half-wave dipole: about 73 + j42 ohms, a little more for a thicker wire", () => {
  const f = 300e6;
  const lambda = C0 / f;
  const d = hallen(lambda / 4, 1e-4 * lambda, f, 122);
  expect(d.Z[0]).toBeGreaterThan(73);
  expect(d.Z[0]).toBeLessThan(85);
  expect(d.Z[1]).toBeGreaterThan(38);
  expect(d.Z[1]).toBeLessThan(50);
});

test("a 1 mm rod over ground is resonant just short of a quarter wave", () => {
  const f = 94.5e6;
  expect(monopole(0.74, 0.0005, f).Z[1]).toBeLessThan(0);
  expect(monopole(0.8, 0.0005, f).Z[1]).toBeGreaterThan(0);
});

test("the two solvers agree on a centre-fed dipole", () => {
  const f = 94.5e6;
  const h = hallen(0.75, 0.0025, f, 42);
  const e = efie({ zA: -0.75, zB: 0.75, N: 42, f, radiusAt: () => 0.0025, feedAt: 0 });
  expect(Math.abs(h.Z[0] - e.Z[0])).toBeLessThan(5);
  expect(Math.abs(h.Z[1] - e.Z[1])).toBeLessThan(10);
});

test("a short rod into a capacitor is the site's capacitive divider", () => {
  const f = 6.1e6;
  const L = 0.5;
  const ca = (55.6e-12 * L) / (Math.log((2 * L) / 0.005) - 1);
  const divider = (L / 2) * (ca / (ca + 25e-12));
  const v = voltageAt(monopole(L, 0.0025, f), capacitor(f, 25e-12));
  expect(Math.abs(dB(v / divider))).toBeLessThan(0.5);
});
