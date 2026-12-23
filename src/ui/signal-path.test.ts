import { describe, expect, it } from "vite-plus/test";
import { bandFor } from "../domain/bands.ts";
import { destinationPoint } from "../domain/geo.ts";
import { predictPath } from "../domain/propagation.ts";
import type { RuntimeSchedule, Slot } from "../domain/types.ts";
import { globe } from "./globe.ts";
import { flatMap } from "./map.ts";
import { pointAt } from "./map-geometry.ts";
import { onChannel, signalFor, stationAt } from "./signal-path.ts";

const rx = { lat: 48.137, lon: 11.576 };
const night = new Date(Date.UTC(2026, 10, 27, 20));
const noon = new Date(Date.UTC(2026, 10, 27, 12));
const site = (km: number) => ({
  ...destinationPoint(rx, 90, km),
  key: String(km),
  country: "X",
  name: "Site " + km,
});
const schedule: RuntimeSchedule = {
  id: "test",
  broadcasts: [],
  labels: { country: {}, lang: {}, target: {} },
  sites: Object.fromEntries([400, 1500, 6200].map((km) => [km, site(km)])),
};
function airing(khz: number, km: number, at = night, powerKw = 250): Slot {
  const tx = site(km);
  const beam = 270;
  const prediction = predictPath({
    rx,
    tx,
    at,
    khz,
    beam,
    powerKw,
    conditions: { fetched: "", errors: [] },
  });
  return {
    broadcast: {
      khz,
      beam,
      powerKw,
      siteKey: tx.key,
      station: "Radio",
      country: "X",
      lang: "E",
      id: [khz, km, powerKw].join("-"),
      target: { key: "", tags: [] },
      startUtc: 0,
      endUtc: 1440,
    },
    band: bandFor(khz)!,
    from: at,
    to: new Date(+at + 3600000),
    samples: [{ at, prediction }],
    best: prediction.score,
    bestLevel: prediction.level,
  };
}
const station = (slot: Slot, at = slot.from) => stationAt({ kind: "slot", slot }, schedule, at);
const path = (slot: Slot) => signalFor(station(slot), rx, slot.from)!;

describe("the signal on the map and globe", () => {
  it("keeps weaker relays, but only one airing per site, on the selected frequency and time", () => {
    const chosen = airing(6000, 1500, night, 1);
    const relay = airing(6000, 400);
    const all = [airing(6000, 1500), chosen, relay, airing(6000, 6200, noon), airing(6200, 6200)];
    const channel = onChannel(station(chosen), all, [], schedule, night);
    expect(channel.map((s) => s.key).toSorted()).toEqual(
      [station(chosen).key, station(relay).key].toSorted(),
    );
    expect(channel.some((s) => s.sample?.prediction.level === "unlikely")).toBe(true);
  });

  it("uses the same halfway ground contact and endpoint in both projections", () => {
    const s = path(airing(6000, 6200));
    const flat = s.track.map(flatMap(rx).at);
    const g = globe(s, s.sun, 320);
    expect(s.touches).toHaveLength(1);
    expect(pointAt(flat, 0.5).x).toBeCloseTo(3100);
    expect(pointAt(g.points, 0.5)).toEqual(g.ground(s.track[s.touches[0]]));
    expect(pointAt(flat, 1).x).toBeCloseTo(0);
    expect(pointAt(g.points, 1).x).toBeCloseTo(g.you.x);
  });

  it("distinguishes a missed return from loss of strength on a viable path", () => {
    const skip = path(airing(6000, 400));
    expect(skip.way).toBe("skip");
    expect(skip.outcome?.why).toContain("beyond you");
    expect(flatMap(rx).at(skip.track.at(-1)!).x).toBeLessThan(0);
    const high = path(airing(21500, 1500));
    const absorbed = path(airing(1000, 1500, noon));
    expect(high.way).toBe("escape");
    expect(absorbed.way).toBe("absorbed");
    for (const s of [high, absorbed]) {
      expect(s.outcome?.why).toBeTruthy();
      expect(s.touches).toHaveLength(0);
      expect(flatMap(rx).at(s.track.at(-1)!).x).toBeGreaterThan(0);
    }
    const weak = path(airing(6000, 6200, night, 1));
    expect(weak.way).toBe("bounce");
    expect(weak.outcome?.fade).toBe(true);
    expect(weak.outcome?.why).toContain("1 kW");
    expect(flatMap(rx).at(weak.track.at(-1)!).x).toBeCloseTo(0);
  });

  it("keeps the site but clears forecast, ray and beam at the end of the airing", () => {
    const slot = airing(6000, 1500);
    const off = station(slot, slot.to);
    expect(off.sample).toBeUndefined();
    expect(signalFor(off, rx, slot.to)).toMatchObject({ way: "off", track: [], outlines: [] });
    expect(signalFor(station(airing(6000, 999)), rx, night)).toBeUndefined();
  });
});
