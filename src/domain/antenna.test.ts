import { expect, test } from "vite-plus/test";
import { adviseAntenna, dipole, DIPOLE, FLOOR_DB, rod, ROD } from "./antenna.ts";

test("tuned size: a quarter wave for a rod, a half wave for a dipole", () => {
  expect(ROD.tunedCm(98000)).toBeCloseTo(73, 0);
  expect(ROD.tunedCm(108000)).toBeCloseTo(66.2, 1);
  expect(DIPOLE.tunedCm(98000)).toBeCloseTo(145.9, 1);
});

test("probe limit: a tenth of the wavelength per arm", () => {
  expect(ROD.probeBelowCm(100000)).toBe(30);
  expect(DIPOLE.probeBelowCm(100000)).toBe(60);
  expect(ROD.probeBelowCm(6000)).toBe(500);
});

const matched = (cm: number) => ROD.levelDb(cm, 98000, "matched");
const probe = (cm: number) => ROD.levelDb(cm, 98000, "high-impedance");

test("matched socket: 0 dB at the tuned size, lower on both sides, with a floor", () => {
  const tuned = ROD.tunedCm(98000);
  expect(matched(tuned)).toBeCloseTo(0, 3);
  expect(matched(tuned * 0.9)).toBeLessThan(-1);
  expect(matched(tuned * 0.9)).toBeGreaterThan(-3);
  expect(matched(tuned * 1.4)).toBeLessThan(-3);
  expect(matched(50)).toBeLessThan(matched(60));
  expect(matched(1)).toBe(FLOOR_DB);
  // A dipole of twice the size behaves like the rod.
  expect(DIPOLE.levelDb(100, 98000, "matched")).toBeCloseTo(matched(50), 6);
});

test("high-impedance socket: a rod's voltage rises with its length, a dipole keeps its sweet spot", () => {
  expect(probe(ROD.tunedCm(98000))).toBeCloseTo(0, 6);
  // 50 cm against 76 cm: about 5 dB.
  expect(probe(76) - probe(50)).toBeCloseTo(4.9, 1);
  expect(probe(100)).toBeGreaterThan(4);
  expect(ROD.hasSweetSpot("high-impedance")).toBe(false);
  expect(DIPOLE.hasSweetSpot("high-impedance")).toBe(true);
  expect(DIPOLE.levelDb(100, 98000, "high-impedance")).toBeLessThan(-5);
});

test("advice: probe, untuned, short, tuned", () => {
  const short = rod({ id: "a", label: "A", maxCm: 50 });
  const long = rod({ id: "b", label: "B", maxCm: 100 });
  expect(adviseAntenna(short, 6160, "matched")).toMatchObject({ regime: "probe", setCm: 50 });
  expect(adviseAntenna(long, 6160, "high-impedance").regime).toBe("probe");
  expect(adviseAntenna(short, 98000, "matched")).toMatchObject({ regime: "short", setCm: 50 });
  expect(adviseAntenna(long, 98000, "high-impedance")).toMatchObject({
    regime: "untuned",
    setCm: 100,
  });
  const a = adviseAntenna(long, 98000, "matched");
  expect(a.regime).toBe("tuned");
  expect(a.setCm).toBeCloseTo(73, 0);
  // Within the tolerance of the tuned size: the whole rod.
  expect(adviseAntenna(rod({ id: "c", label: "C", maxCm: 72 }), 98000, "matched")).toMatchObject({
    regime: "tuned",
    setCm: 72,
  });
  const d = dipole({ id: "d", label: "D", maxCm: 200 });
  expect(adviseAntenna(d, 98000, "high-impedance").setCm).toBeCloseTo(145.9, 1);
});
