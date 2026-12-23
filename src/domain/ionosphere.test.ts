import { describe, expect, it } from "vite-plus/test";
import { foF2At, hopFactor, hopKm, sunspots } from "./ionosphere.ts";

const PRAGUE = { lat: 50, lon: 14.6 };
const at = (month: number, hour: number) => new Date(Date.UTC(2026, month, 15, hour));

describe("ionosphere", () => {
  it("knows the seasons: high winter days, high summer nights", () => {
    const [winterDay, winterNight] = [
      foF2At(PRAGUE, at(11, 11), 30),
      foF2At(PRAGUE, at(11, 21), 30),
    ];
    const [summerDay, summerNight] = [foF2At(PRAGUE, at(6, 11), 30), foF2At(PRAGUE, at(6, 21), 30)];
    expect(winterDay).toBeGreaterThan(summerDay);
    expect(summerNight).toBeGreaterThan(winterNight + 1);
    // The full maps give 6.7 and 2.7 MHz here.
    expect(winterDay).toBeCloseTo(6.7, 0);
    expect(winterNight).toBeCloseTo(2.7, 0);
  });
  it("has no jump at midnight, at the turn of the year or at the date line", () => {
    const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(0.05);
    const ms = (iso: string) => new Date(iso);
    near(
      foF2At(PRAGUE, ms("2026-12-31T23:59:00Z"), 50),
      foF2At(PRAGUE, ms("2027-01-01T00:01:00Z"), 50),
    );
    near(foF2At({ lat: 10, lon: 180 }, at(3, 5), 50), foF2At({ lat: 10, lon: -180 }, at(3, 5), 50));
    for (const lat of [-90, 90]) expect(foF2At({ lat, lon: 0 }, at(0, 0), 50)).toBeGreaterThan(0);
  });
  it("hop length and factor undo each other", () => {
    expect(hopFactor(0)).toBe(1);
    expect(hopFactor(9000)).toBe(hopFactor(4000));
    for (const km of [300, 1200, 2500]) expect(hopKm(hopFactor(km))).toBeCloseTo(km, 0);
    expect(hopKm(0.9)).toBe(0);
    expect(hopKm(5)).toBe(Infinity);
  });
  it("turns solar flux into a sunspot number", () => {
    expect(sunspots(63)).toBe(0);
    expect(sunspots(100)).toBeCloseTo(47.2, 0);
    expect(sunspots(150)).toBeCloseTo(105, 0);
  });
  it("stops at the horizon instead of counting below-ground rays", () => {
    const max = hopFactor(4000);
    expect(max).toBeGreaterThanOrEqual(hopFactor(3800));
    expect(hopKm(max)).toBeCloseTo(3836, 0);
    expect(hopKm(max + 0.0001)).toBe(Infinity);
  });
});
