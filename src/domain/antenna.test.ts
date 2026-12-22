import { expect, test } from "vite-plus/test";
import { adviseAntenna, dipole, DIPOLE, FLOOR_DB, rod, ROD, wire, WIRE } from "./antenna.ts";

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

const level = (cm: number) => ROD.levelDb(cm, 98000);

test("level: 0 dB at the tuned size, lower on both sides, with a floor", () => {
  const tuned = ROD.tunedCm(98000);
  expect(level(tuned)).toBeCloseTo(0, 3);
  expect(level(tuned * 0.9)).toBeLessThan(-1);
  expect(level(tuned * 0.9)).toBeGreaterThan(-3);
  expect(level(tuned * 1.4)).toBeLessThan(-3);
  expect(level(50)).toBeLessThan(level(60));
  expect(level(1)).toBe(FLOOR_DB);
  // A dipole of twice the size behaves like the rod; a thin wire tunes more sharply.
  expect(DIPOLE.levelDb(100, 98000)).toBeCloseTo(level(50), 6);
  expect(WIRE.levelDb(60, 98000)).toBeLessThan(level(60));
});

test("sweet spot: on a matched socket, or for a dipole on a cable", () => {
  expect(ROD.hasSweetSpot("high-impedance")).toBe(false);
  expect(WIRE.hasSweetSpot("high-impedance")).toBe(false);
  expect(ROD.hasSweetSpot("matched")).toBe(true);
  expect(DIPOLE.hasSweetSpot("high-impedance")).toBe(true);
});

test("advice on a high-impedance socket: longer is better up to a fifth of the wave", () => {
  const short = rod({ id: "a", label: "A", maxCm: 50 });
  const long = rod({ id: "b", label: "B", maxCm: 100 });
  expect(adviseAntenna(short, 6160, "high-impedance").regime).toBe("probe");
  expect(adviseAntenna(short, 94500, "high-impedance")).toMatchObject({
    regime: "longer",
    setCm: 50,
  });
  const open = adviseAntenna(long, 94500, "high-impedance");
  expect(open).toMatchObject({ regime: "open", setCm: 100 });
  expect(open.longerBelowCm).toBeCloseTo(63.5, 1);
  const w = wire({ id: "w", label: "W", maxCm: 700 });
  expect(adviseAntenna(w, 3300, "high-impedance").regime).toBe("probe");
  expect(adviseAntenna(w, 6160, "high-impedance").regime).toBe("longer");
  expect(adviseAntenna(w, 9500, "high-impedance").regime).toBe("open");
});

test("advice with a sweet spot: short, tuned", () => {
  const short = rod({ id: "a", label: "A", maxCm: 50 });
  const long = rod({ id: "b", label: "B", maxCm: 100 });
  expect(adviseAntenna(short, 6160, "matched")).toMatchObject({ regime: "probe", setCm: 50 });
  expect(adviseAntenna(short, 98000, "matched")).toMatchObject({ regime: "short", setCm: 50 });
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
