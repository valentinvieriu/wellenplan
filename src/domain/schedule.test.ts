import { describe, it, expect } from "vite-plus/test";
import {
  buildSlots,
  isActiveOn,
  langCodes,
  occurrences,
  scheduleText,
  statusText,
} from "./schedule.ts";
import type { Band, NormalizedBroadcast, RuntimeSchedule } from "./types.ts";
import { decodeSchedule, encodeSchedule } from "./schedule-codec.ts";
import { predictPath } from "./propagation.ts";

function bc(p: Partial<NormalizedBroadcast>): NormalizedBroadcast {
  return {
    khz: 9500,
    startUtc: 0,
    endUtc: 1440,
    station: "T",
    lang: "E",
    country: "D",
    target: { key: "Eu", tags: ["Eu"] },
    ...p,
  };
}
const d = (s: string) => new Date(s + "T00:00:00Z");
const MO = 1;
const TU = 2;
const WE = 4;
const TH = 8;
const FR = 16;
const SA = 32;
const SU = 64;

describe("isActiveOn", () => {
  // 2026-11-23 is a Monday
  it("handles weekday masks", () => {
    expect(isActiveOn(bc({}), d("2026-11-25"))).toBe(true);
    const monFri = MO | TU | WE | TH | FR;
    expect(isActiveOn(bc({ utcWeekdays: monFri }), d("2026-11-28"))).toBe(false);
    expect(isActiveOn(bc({ utcWeekdays: monFri }), d("2026-11-27"))).toBe(true);
    expect(isActiveOn(bc({ utcWeekdays: SU }), d("2026-11-29"))).toBe(true);
    expect(isActiveOn(bc({ utcWeekdays: SA | SU }), d("2026-11-24"))).toBe(false);
  });
  it("explicit dates and validity ranges", () => {
    const first = bc({ dates: ["2026-11-07", "2026-12-05"] });
    expect(isActiveOn(first, d("2026-11-07"))).toBe(true);
    expect(isActiveOn(first, d("2026-11-14"))).toBe(false);
    const winter = bc({ valid: { from: "2026-10-25", to: "2027-03-28" } });
    expect(isActiveOn(winter, d("2026-11-25"))).toBe(true);
    expect(isActiveOn(winter, d("2027-04-01"))).toBe(false);
  });
});

describe("text", () => {
  it("describes schedules in words", () => {
    expect(scheduleText(bc({}))).toBe("Daily");
    expect(scheduleText(bc({ utcWeekdays: SA | SU }))).toBe("Sat, Sun (UTC days)");
    expect(scheduleText(bc({ dates: ["2026-12-24"], status: "irregular" }))).toBe(
      "On 24 Dec (UTC), irregular schedule",
    );
    expect(statusText(bc({ status: "test" }))).toBeTruthy();
    expect(statusText(bc({}))).toBeUndefined();
  });
});

describe("occurrences", () => {
  it("clips to the window", () => {
    const w = { from: new Date("2026-11-27T18:00:00Z"), to: new Date("2026-11-27T22:00:00Z") };
    const o = occurrences(bc({ startUtc: 19 * 60, endUtc: 23 * 60 }), w);
    expect(o).toHaveLength(1);
    expect(o[0].from.toISOString()).toBe("2026-11-27T19:00:00.000Z");
    expect(o[0].to.toISOString()).toBe("2026-11-27T22:00:00.000Z");
  });
  it("finds broadcasts crossing midnight on both sides, by start day", () => {
    const b = bc({ startUtc: 23 * 60, endUtc: 60, utcWeekdays: 16 }); // Fridays 23:00-01:00
    const w = { from: new Date("2026-11-27T22:00:00Z"), to: new Date("2026-11-28T03:00:00Z") };
    const o = occurrences(b, w);
    expect(o).toHaveLength(1);
    expect(o[0].to.toISOString()).toBe("2026-11-28T01:00:00.000Z");
    // window after midnight only: still caught, since it started Friday
    const w2 = { from: new Date("2026-11-28T00:30:00Z"), to: new Date("2026-11-28T03:00:00Z") };
    expect(occurrences(b, w2)).toHaveLength(1);
    // Saturday-start window does not match "Fr"
    const w3 = { from: new Date("2026-11-28T23:30:00Z"), to: new Date("2026-11-29T03:00:00Z") };
    expect(occurrences(b, w3)).toHaveLength(0);
  });
});

describe("buildSlots", () => {
  const sw: Band = {
    id: "31m",
    label: "31 m",
    kind: "sw",
    fromKhz: 9400,
    toKhz: 9900,
    mode: "AM",
    stepKhz: 5,
  };
  const schedule = (...list: Partial<NormalizedBroadcast>[]): RuntimeSchedule => ({
    id: "t",
    broadcasts: list.map((p, i) => ({ ...bc(p), id: `t:${i}` })),
    sites: {},
    labels: { lang: {}, country: {}, target: {} },
  });
  const slotsOf = (s: RuntimeSchedule, from: string, to: string) =>
    buildSlots(
      s,
      { lat: 48, lon: 11, label: "", source: "default" },
      { from: new Date(from), to: new Date(to) },
      () => ({ score: 50, level: "possible", reasons: [] }),
      () => sw,
    );

  it("joins a round-the-clock service across 00:00 UTC", () => {
    const all = slotsOf(schedule({}), "2026-11-27T18:00:00Z", "2026-11-28T06:00:00Z");
    expect(all).toHaveLength(1);
    expect(all[0].to.toISOString()).toBe("2026-11-28T06:00:00.000Z");
    expect(all[0].end).toBeUndefined();
  });
  it("joins entries that follow each other and says when the last one ends", () => {
    const s = schedule(
      { startUtc: 20 * 60, endUtc: 1440 },
      { startUtc: 0, endUtc: 120 },
      { startUtc: 120, endUtc: 180, station: "Other" },
    );
    const got = slotsOf(s, "2026-11-27T18:00:00Z", "2026-11-28T01:00:00Z");
    expect(got).toHaveLength(1);
    expect(got[0].to.toISOString()).toBe("2026-11-28T01:00:00.000Z");
    expect(got[0].end?.toISOString()).toBe("2026-11-28T02:00:00.000Z");
  });
  it("keeps separate transmissions apart", () => {
    const s = schedule({ startUtc: 1140, endUtc: 1170 }, { startUtc: 1200, endUtc: 1230 });
    expect(slotsOf(s, "2026-11-27T18:00:00Z", "2026-11-27T22:00:00Z")).toHaveLength(2);
  });
  it("uses the active entry at the exact handover, preserving a single airing", () => {
    const s = schedule(
      { startUtc: 1140, endUtc: 1152, beam: 90, powerKw: 250 },
      { startUtc: 1152, endUtc: 1200, beam: 270, powerKw: 100 },
    );
    const slots = slotsOf(s, "2026-11-27T19:00Z", "2026-11-27T20:00Z");
    expect(slots).toHaveLength(1);
    const [start, change] = slots[0].samples;
    expect(start.broadcast?.beam).toBe(90);
    expect(change.at).toEqual(new Date("2026-11-27T19:12Z"));
    expect(change.broadcast).toMatchObject({ id: "t:1", beam: 270, powerKw: 100 });
  });
  it("uses the registration's UTC start day across midnight and falls back outside it", () => {
    const s = schedule({
      powerKw: 10,
      powerFromSite: true,
      transmitterHours: [
        {
          startUtc: 1380,
          endUtc: 15,
          utcWeekdays: FR,
          valid: { from: "2026-11-27", to: "2026-11-27" },
          powerKw: 250,
          beam: 90,
        },
      ],
    });
    const [slot] = slotsOf(s, "2026-11-28T00:00Z", "2026-11-28T00:30Z");
    expect(slot.samples[0].broadcast).toMatchObject({ beam: 90, powerKw: 250 });
    expect(slot.samples[0].broadcast?.powerFromSite).toBeUndefined();
    expect(slot.samples[1].at).toEqual(new Date("2026-11-28T00:15Z"));
    expect(slot.samples[1].broadcast).toMatchObject({ powerFromSite: true, powerKw: 10 });
    expect(slot.samples[1].broadcast?.beam).toBeUndefined();
    const [expired] = slotsOf(s, "2026-12-05T00:00Z", "2026-12-05T00:30Z");
    expect(expired.samples[0].broadcast?.beam).toBeUndefined();
  });
  it("scores only intended areas while keeping parent tags and multiple real audiences", () => {
    const data = decodeSchedule(
      encodeSchedule(
        "t",
        schedule(
          { siteKey: "test", target: { key: "ROU", tags: ["ROU", "Eu"], areas: ["ROU"] } },
          { siteKey: "test", target: { key: "Both", tags: ["SAm", "CEu"] } },
        ),
      ),
    );
    const slots = buildSlots(
      {
        ...data,
        sites: { test: { key: "test", name: "Test", country: "X", lat: 45, lon: 26 } },
        broadcasts: data.broadcasts.map((b, i) => ({ ...b, id: String(i) })),
      },
      { lat: 48, lon: 11, label: "", source: "default" },
      { from: new Date("2026-11-27T19:00Z"), to: new Date("2026-11-27T20:00Z") },
      (q) => predictPath({ ...q, conditions: { fetched: "", errors: [] } }),
      () => sw,
    );
    expect(
      slots.map((s) => [
        s.broadcast.target.key,
        s.samples[0].prediction.reasons.find((r) => r.code?.startsWith("target"))?.effect,
      ]),
    ).toEqual([
      ["Both", 15],
      ["ROU", -8],
    ]);
    expect(slots[1].broadcast.target.tags).toContain("Eu");
  });
});

describe("langCodes", () => {
  it("splits an entry with several languages", () => {
    expect(langCodes("D,E")).toEqual(["D", "E"]);
    expect(langCodes("")).toEqual([]);
  });
});
