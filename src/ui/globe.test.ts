import { describe, expect, it } from "vite-plus/test";
import { destinationPoint } from "../domain/geo.ts";
import { globe } from "./globe.ts";
import { hopsFor, routeFor, type Way } from "./signal-path.ts";

const rx = { lat: 48.1, lon: 11.6 };
const sun = { lat: -23, lon: 0 };
const make = (km: number, more: { way?: Way; skipKm?: number } = {}, deg = 100) =>
  globe(
    routeFor(destinationPoint(rx, deg, km), rx, 9570, more.way ?? "bounce", more.skipKm),
    sun,
    320,
  );

describe("globe", () => {
  it("keeps both ends inside the picture, near and far", () => {
    for (const km of [20, 300, 1100, 4000, 9000, 16000])
      for (const deg of [0, 100, 200, 300]) {
        const g = make(km, {}, deg);
        for (const p of [g.you, g.tx, g.points.at(-1)!]) {
          expect(p.x).toBeGreaterThan(10);
          expect(p.x).toBeLessThan(310);
          expect(p.y).toBeGreaterThan(10);
          expect(p.y).toBeLessThan(g.height - 10);
        }
      }
  });
  it("puts east on the right and bounces above the ground", () => {
    const g = make(1100);
    expect(g.tx.x).toBeGreaterThan(g.you.x);
    expect(g.northDeg).toBeGreaterThan(-90);
    expect(Math.abs(g.northDeg)).toBeLessThan(60);
    expect(g.points.at(-1)!.x).toBeCloseTo(g.you.x, 0);
    expect(g.points.at(-1)!.y).toBeCloseTo(g.you.y, 0);
  });
  it("counts the hops and lands a skipping signal beyond you", () => {
    expect([1100, 5000, 9000].map((km) => hopsFor(km, 9570))).toEqual([1, 2, 3]);
    expect(routeFor(destinationPoint(rx, 100, 9000), rx, 9570, "bounce").touches).toHaveLength(2);
    const skip = make(500, { way: "skip", skipKm: 1400 });
    expect(skip.points.at(-1)!.x).toBeLessThan(skip.you.x - 40);
  });
  it("draws only the near side of the borders", () => {
    const g = make(1100);
    // A line through Bavaria, and one near New Zealand.
    expect(g.borders([[100, 480, 20, 0]])).toMatch(/^M.*L/u);
    expect(g.borders([[1750, -400, 20, 0]])).toBe("");
  });
});
