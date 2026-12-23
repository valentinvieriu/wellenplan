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
  it("a small or unregistered shortwave transmitter is possible at best", () => {
    const run = (powerKw?: number | "unlisted", khz = 6000) =>
      predictPath({
        khz,
        tx: ROU,
        rx,
        at: at(20),
        conditions: cond,
        targetTags: ["Eu"],
        lastHeard: "2026-11",
        powerKw,
      });
    expect(run(300).score).toBe(run().score);
    expect(run(300).level).toBe("likely");
    expect(run(50).score).toBe(run().score - 10);
    for (const kw of [1, 15, "unlisted"] as const) expect(run(kw).level).toBe("possible");
    // Not on medium wave: the register is shortwave only.
    expect(run("unlisted", 1000).score).toBe(run(undefined, 1000).score);
  });
  it("the beam counts where it is known, else the target area", () => {
    const run = (beam?: number | "all", khz = 6000) =>
      predictPath({
        khz,
        tx: ROU,
        rx,
        at: at(20),
        conditions: cond,
        targetTags: ["SAm"],
        beam,
      }).score;
    const none = run() + 8;
    // Munich lies at about 292 degrees from Tiganesti.
    expect(run(290)).toBe(none + 15);
    expect(run(250)).toBe(none - 8);
    expect(run(110)).toBe(none - 20);
    expect(run("all")).toBe(run());
    expect(run(290, 1000)).toBe(run(undefined, 1000));
  });
  it("a frequency over the MUF skips you or escapes", () => {
    const codes = (khz: number, km: number) =>
      predictPath({
        khz,
        tx: destinationPoint(rx, 90, km),
        rx,
        at: at(20),
        conditions: cond,
      }).reasons.map((r) => r.code);
    expect(codes(6000, 400)).toContain("skip-zone");
    expect(codes(6000, 1500)).toContain("below-muf");
    expect(codes(21500, 1500)).toContain("above-muf");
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

describe("score accounting", () => {
  it("uses the right starting points and clamps only the final total", () => {
    const c = { ...cond, kp: 5, weather: [{ time: at(20).toISOString(), code: 95 }] };
    for (const tx of [undefined, ROU, destinationPoint(rx, 0, 7000)]) {
      const p = predictPath({
        khz: 21500,
        tx,
        rx,
        at: at(20),
        conditions: c,
        powerKw: "unlisted",
        status: "test",
      });
      expect(p.baseScore).toBe(tx ? 50 : 40);
      expect(p.score).toBe(
        Math.max(
          0,
          p.reasons.reduce((sum, r) => sum + r.effect, p.baseScore!),
        ),
      );
      if (!tx) expect(p.score).toBe(30);
    }
  });
  it("counts storm risk once, and only penalizes a polar route on shortwave", () => {
    const weather = [{ time: at(19).toISOString(), code: 95, cape: 1500, lightningPotential: 3 }];
    const run = (khz: number, hour: number) =>
      predictPath({
        khz,
        tx: destinationPoint(rx, 0, 1500),
        rx,
        at: at(hour),
        conditions: { ...cond, kp: 5, weather },
      }).reasons;
    expect(
      run(6000, 20)
        .filter((r) => r.code === "thunderstorm")
        .map((r) => r.effect),
    ).toEqual([-15]);
    expect(run(10000, 20).find((r) => r.code === "thunderstorm")?.effect).toBe(-5);
    expect(run(6000, 23).some((r) => r.code === "thunderstorm")).toBe(false);
    expect(run(6000, 20).find((r) => r.code === "space-weather")?.effect).toBe(-15);
    expect(run(1000, 20).some((r) => r.code === "space-weather")).toBe(false);
  });
});
