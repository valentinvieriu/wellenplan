import { addPower } from "../domain/transmitters.ts";
import { decodeSchedule, encodeSchedule } from "../domain/schedule-codec.ts";
import { buildSlots } from "../domain/schedule.ts";
import { isBeamedHere } from "./helpers.ts";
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
    expect(weak.outcome?.why).toContain("under 20 kW");
    expect(flatMap(rx).at(weak.track.at(-1)!).x).toBeCloseTo(0);
  });

  it("keeps the site but clears forecast, ray and beam at the end of the airing", () => {
    const slot = airing(6000, 1500);
    const off = station(slot, slot.to);
    expect(off.sample).toBeUndefined();
    expect(signalFor(off, rx, slot.to)?.aim).toBeUndefined();
    expect(signalFor(off, rx, slot.to)).toMatchObject({ way: "off", track: [], outlines: [] });
    expect(signalFor(station(airing(6000, 999)), rx, night)).toBeUndefined();
  });
});

it("changes the beam, map and score together mid-programme, even between half hours", () => {
  const b = airing(6000, 1500).broadcast;
  const entry = {
    ...b,
    target: { key: "Eu", tags: ["Eu"] },
    startUtc: 20 * 60,
    endUtc: 21 * 60,
    beam: undefined,
    powerKw: undefined,
  };
  const tx = schedule.sites["1500"];
  const record = {
    ...tx,
    khz: 6000,
    startUtc: 20 * 60,
    endUtc: 20 * 60 + 12,
    beam: 90,
    powerKw: 10,
  };
  const change = { ...record, startUtc: record.endUtc, endUtc: 21 * 60, beam: 270, powerKw: 250 };
  const registered = addPower({ ...schedule, broadcasts: [entry] }, [record, change]);
  const data = decodeSchedule(encodeSchedule("test", registered));
  const [slot] = buildSlots(
    { ...data, broadcasts: data.broadcasts.map((row) => ({ ...row, id: "test:1" })) },
    { ...rx, label: "", source: "default" },
    { from: night, to: new Date(+night + 3600000) },
    (q) => predictPath({ ...q, conditions: { fetched: "", errors: [] } }),
    bandFor,
  );
  const switchAt = new Date(+night + 12 * 60_000);
  const old = station(slot, new Date(+switchAt - 1));
  const next = station(slot, switchAt);
  expect(old.sample?.broadcast).toMatchObject({ beam: 90, powerKw: 10 });
  expect(next.sample?.broadcast).toMatchObject({ beam: 270, powerKw: 250 });
  expect(next.sample?.prediction.score).toBeGreaterThan(old.sample!.prediction.score);
  expect(signalFor(old, rx, night)?.aim?.hits).toBe("away");
  expect(signalFor(next, rx, switchAt)?.aim?.hits).toBe("at");
  expect(isBeamedHere(slot, ["Eu"], night)).toBe(false);
  expect(isBeamedHere(slot, [], switchAt)).toBe(true);
});
