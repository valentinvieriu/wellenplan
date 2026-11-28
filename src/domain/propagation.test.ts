import { describe, expect, it } from "vite-plus/test";
import { activities } from "../../regions/bavaria/activities.ts";
import { destinationPoint } from "./geo.ts";
import { bandFor, buildActivities } from "./bands.ts";
import { groundwaveKm, predictPath } from "./propagation.ts";
import { solarElevationDeg, sunTimes } from "./sun.ts";
import type { Conditions, Place } from "./types.ts";

const rx: Place = { lat: 48.137, lon: 11.576, label: "Munich", source: "default" };
const cond: Conditions = { fetched: "", errors: [] };
const at = (h: number, m = 0) => new Date(Date.UTC(2026, 10, 27, h, m));
const ROU = { lat: 44.75, lon: 26.08 };

describe("propagation sanity", () => {
  it("6000 kHz from Romania to Eu: night beats noon", () => {
    const run = (h: number) =>
      predictPath({ khz: 6000, tx: ROU, rx, at: at(h), conditions: cond, targetTags: ["Eu"] });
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
  it("6000 kHz from 450 km at noon: winter is easier than summer", () => {
    const tx = destinationPoint(rx, 300, 450);
    const run = (d: Date) => predictPath({ khz: 6000, tx, rx, at: d, conditions: cond });
    const winter = run(at(11));
    const summer = run(new Date(Date.UTC(2026, 5, 21, 11)));
    expect(winter.score).toBeGreaterThan(summer.score + 10);
    expect(winter.level).not.toBe("unlikely");
  });
  it("ground-wave reach falls with frequency", () => {
    expect(groundwaveKm(225)).toBe(600);
    expect(groundwaveKm(531)).toBe(300);
    expect(groundwaveKm(1700)).toBeLessThan(160);
  });
  it("LW ground wave carries further than MW by day", () => {
    const tx = destinationPoint(rx, 30, 700);
    const run = (khz: number) => predictPath({ khz, tx, rx, at: at(12), conditions: cond });
    expect(run(225).reasons.some((r) => r.code === "groundwave")).toBe(true);
    expect(run(225).score).toBeGreaterThan(run(1000).score + 30);
  });
  it("unknown site scores 40", () => {
    expect(predictPath({ khz: 6000, rx, at: at(20), conditions: cond }).score).toBe(40);
  });
  it("every reason has a code, tags drive targeting", () => {
    const wx: Conditions = {
      fetched: "",
      errors: [],
      kp: 5,
      weather: [{ time: at(20).toISOString(), code: 1, lightningPotential: 3 }],
    };
    const p = predictPath({
      khz: 6000,
      tx: ROU,
      rx,
      at: at(20),
      conditions: wx,
      targetTags: ["Eu"],
      status: "irregular",
      lastHeard: "2026-06",
    });
    expect(p.reasons.length).toBeGreaterThan(4);
    for (const r of p.reasons) expect(r.code).toBeTruthy();
    const codes = p.reasons.map((r) => r.code);
    for (const c of ["target-match", "thunderstorm", "irregular", "heard-recently"]) {
      expect(codes).toContain(c);
    }
    const far = predictPath({
      khz: 6000,
      tx: ROU,
      rx,
      at: at(20),
      conditions: cond,
      targetTags: ["SAm"],
    });
    expect(far.reasons.map((r) => r.code)).toContain("target-elsewhere");
    const multi = predictPath({
      khz: 6000,
      tx: ROU,
      rx,
      at: at(20),
      conditions: cond,
      targetTags: ["SAm", "CEu"],
    });
    expect(multi.reasons.map((r) => r.code)).toContain("target-match");
    const none = predictPath({ khz: 6000, rx, at: at(20), conditions: cond });
    expect(none.reasons[0].code).toBe("site-unknown");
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
        targetTags: ["Eu"],
      });
    }
    const ms = performance.now() - t0;
    console.log(`60k predictions: ${Math.round(ms)} ms`);
    expect(ms).toBeLessThan(3000);
  });
});
