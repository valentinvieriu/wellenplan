import { describe, expect, it } from "vite-plus/test";
import { activities } from "../../regions/bavaria/activities.ts";
import { destinationPoint } from "./geo.ts";
import { bandFor, buildActivities } from "./bands.ts";
import { predictPath } from "./propagation.ts";
import { solarElevationDeg, sunTimes } from "./sun.ts";
import type { Conditions, Place } from "./types.ts";

const rx: Place = { lat: 48.137, lon: 11.576, label: "Munich", source: "default" };
const cond: Conditions = { fetched: "", errors: [] };
const at = (h: number, m = 0) => new Date(Date.UTC(2026, 10, 27, h, m));
const ROU = { lat: 44.75, lon: 26.08 };

describe("propagation sanity", () => {
  it("6000 kHz from Romania to Eu: night beats noon", () => {
    const run = (h: number) =>
      predictPath({ khz: 6000, tx: ROU, rx, at: at(h), conditions: cond, targetCode: "Eu" });
    const night = run(20);
    const noon = run(12);
    expect(night.level).toBe("likely");
    expect(noon.score).toBeLessThan(night.score);
  });
  it("1000 kHz from 1200 km: noon unlikely, 22:00 better", () => {
    const tx = destinationPoint(rx, 0, 1200);
    const run = (h: number) => predictPath({ khz: 1000, tx, rx, at: at(h), conditions: cond });
    expect(run(12).level).toBe("unlikely");
    expect(run(22).score).toBeGreaterThan(run(12).score + 30);
  });
  it("21500 kHz at a winter night from 2000 km is unlikely", () => {
    const tx = destinationPoint(rx, 90, 2000);
    const p = predictPath({ khz: 21500, tx, rx, at: at(22), conditions: cond });
    expect(p.level).toBe("unlikely");
  });
  it("unknown site scores 40", () => {
    expect(predictPath({ khz: 6000, rx, at: at(20), conditions: cond }).score).toBe(40);
  });
  it("bands, sun and activities", () => {
    expect(bandFor(6000)?.id).toBe("49m");
    expect(bandFor(7150)?.id).toBe("sw-other");
    expect(bandFor(1600)?.id).toBe("mw");
    expect(bandFor(100)).toBeUndefined();
    expect(solarElevationDeg(48.137, 11.576, at(11))).toBeGreaterThan(10);
    const t = sunTimes(48.137, 11.576, at(12));
    expect(t.sunset!.getUTCHours()).toBe(15);
    const acts = buildActivities(activities, rx, { from: at(17), to: at(23) }, cond);
    expect(acts.length).toBe(6);
    expect(acts[0].samples.length).toBe(13);
  });
  it("60k predictions are fast", () => {
    const t0 = performance.now();
    for (let i = 0; i < 60000; i++) {
      predictPath({
        khz: 5000 + (i % 20000),
        tx: ROU,
        rx,
        at: at(i % 24),
        conditions: cond,
        targetCode: "Eu",
      });
    }
    const ms = performance.now() - t0;
    console.log(`60k predictions: ${Math.round(ms)} ms`);
    expect(ms).toBeLessThan(3000);
  });
});
