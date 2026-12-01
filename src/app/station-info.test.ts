import { describe, it, expect } from "vite-plus/test";
import type {
  FmStation,
  ListItem,
  ReceiverPreset,
  RuntimeBroadcast,
  RuntimeSchedule,
} from "../domain/types.ts";
import { stationInfoLookup } from "./station-info.ts";

const bc = (id: string, over: Partial<RuntimeBroadcast>): RuntimeBroadcast => ({
  id,
  khz: 6070,
  startUtc: 18 * 60,
  endUtc: 19 * 60,
  station: "Radio Alpha",
  lang: "E",
  country: "X",
  target: { key: "Eu", tags: ["Eu"] },
  ...over,
});

const schedule: RuntimeSchedule = {
  id: "test",
  broadcasts: [
    bc("t:0", {}),
    // Crosses midnight UTC.
    bc("t:1", { station: "Radio Night", startUtc: 22 * 60, endUtc: 60, lang: "G" }),
    // Mondays only, on another frequency.
    bc("t:2", { khz: 7200, station: "Radio Monday", utcWeekdays: 1, siteKey: "X-a" }),
    // A duplicate line of the first one.
    bc("t:3", {}),
  ],
  sites: { "X-a": { key: "X-a", country: "X", name: "Alphaville", lat: 1, lon: 2 } },
  labels: {
    lang: { E: "English", G: "German" },
    country: { X: "Xland" },
    target: { Eu: "Europe" },
  },
};

const fmStation = (name: string, mhz: number, distanceKm: number, site: string): FmStation => ({
  mhz,
  name,
  verified: "listed",
  evidence: [],
  transmitter: {
    site,
    lat: 0,
    lon: 0,
    erpKw: 10,
    distanceKm,
    bearingDeg: 0,
    proximity: "regional",
    reachKm: 100,
  },
});

const favourite: ListItem = {
  key: "broadcast:7200",
  kind: "broadcast",
  khz: 7200,
  mode: "AM",
  label: "My Monday",
};
const presets: ReceiverPreset[] = [{ label: "SW2", fromKhz: 5900, toKhz: 6200 }];
const d = (iso: string) => new Date(iso);

describe("stationInfoLookup", () => {
  const lookup = stationInfoLookup({
    schedule,
    presets,
    fm: [fmStation("Far FM", 93.3, 90, "Far hill"), fmStation("Near FM", 93.3, 12, "Near tower")],
    favourites: [favourite],
  });

  it("finds broadcasts on the whole kHz, merges identical lines, adds labels", () => {
    const i = lookup({ khz: 6070, mode: "AM" }, d("2026-06-10T12:00:00Z"));
    expect(i.broadcasts).toHaveLength(2);
    expect(i.broadcasts.map((b) => b.language)).toEqual(["English", "German"]);
    expect(i.broadcasts[0].when).toBe("1800–1900 UTC");
    expect(i.broadcasts[0].target).toBe("Europe");
    expect(i.preset).toBe("SW2");
    expect(i.band).toBeTruthy();
  });

  it("marks the broadcast on air and puts it first", () => {
    const i = lookup({ khz: 6070, mode: "AM" }, d("2026-06-10T22:30:00Z"));
    expect(i.broadcasts.map((b) => [b.station, b.onAir])).toEqual([
      ["Radio Night", true],
      ["Radio Alpha", false],
    ]);
    expect(i.name).toBe("Radio Night");
    expect(i.nameFrom).toBe("on-air");
    expect(i.summary).toBe("2 broadcasts, on air now: Radio Night (German)");
  });

  it("handles a span that crosses midnight UTC", () => {
    const after = lookup({ khz: 6070, mode: "AM" }, d("2026-06-11T00:30:00Z"));
    expect(after.broadcasts[0].onAir).toBe(true);
    const end = lookup({ khz: 6070, mode: "AM" }, d("2026-06-11T01:00:00Z"));
    expect(end.broadcasts.every((b) => !b.onAir)).toBe(true);
  });

  it("falls back to the first scheduled station when nothing is on air", () => {
    const i = lookup({ khz: 6070, mode: "AM" }, d("2026-06-10T12:00:00Z"));
    expect(i.nameFrom).toBe("schedule");
    expect(i.name).toBe("Radio Alpha");
  });

  it("respects the weekday and lets a favourite's label win", () => {
    // 2026-06-08 is a Monday, 2026-06-09 a Tuesday.
    const mon = stationInfoLookup({ schedule })(
      { khz: 7200, mode: "AM" },
      d("2026-06-08T18:30:00Z"),
    );
    expect(mon.broadcasts[0].onAir).toBe(true);
    expect(mon.broadcasts[0].site).toBe("Alphaville");
    const tue = stationInfoLookup({ schedule })(
      { khz: 7200, mode: "AM" },
      d("2026-06-09T18:30:00Z"),
    );
    expect(tue.broadcasts[0].onAir).toBe(false);
    expect(tue.broadcasts[0].when).toContain("Mon");
    const fav = lookup({ khz: 7200, mode: "AM" }, d("2026-06-08T18:30:00Z"));
    expect(fav.name).toBe("My Monday");
    expect(fav.nameFrom).toBe("favourite");
  });

  it("matches FM within 0.05 MHz and prefers the nearest transmitter", () => {
    const i = lookup({ khz: 93300, mode: "FM" }, d("2026-06-10T12:00:00Z"));
    expect(i.fm?.name).toBe("Near FM");
    expect(i.name).toBe("Near FM");
    expect(i.nameFrom).toBe("fm");
    expect(i.broadcasts).toEqual([]);
    expect(i.summary).toBe("FM, Near tower, 12 km");
    expect(lookup({ khz: 93400, mode: "FM" }, d("2026-06-10T12:00:00Z")).fm).toBeUndefined();
  });

  it("invents nothing for an unknown frequency", () => {
    const i = lookup({ khz: 9999, mode: "AM" }, d("2026-06-10T12:00:00Z"));
    expect(i.name).toBeUndefined();
    expect(i.broadcasts).toEqual([]);
  });
});
