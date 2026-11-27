import { describe, it, expect } from "vite-plus/test";
import { isActiveOn, occurrences, scheduleText, statusText } from "./schedule.ts";
import type { NormalizedBroadcast } from "./types.ts";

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
