import { describe, it, expect } from "vite-plus/test";
import { isActiveOn, occurrences, isUnusual } from "./schedule.ts";
import type { Broadcast } from "./types.ts";

function bc(p: Partial<Broadcast>): Broadcast {
  return {
    id: "0",
    khz: 9500,
    startUtc: 0,
    endUtc: 1440,
    days: "",
    country: "D",
    station: "T",
    language: "E",
    target: "Eu",
    siteRemark: "",
    persistence: 1,
    ...p,
  };
}
const d = (s: string) => new Date(s + "T00:00:00Z");

describe("isActiveOn", () => {
  // 2026-11-23 is a Monday
  it("handles ranges, wrap-around, digits and lists", () => {
    expect(isActiveOn(bc({ days: "" }), d("2026-11-25"))).toBe(true);
    expect(isActiveOn(bc({ days: "Mo-Fr" }), d("2026-11-28"))).toBe(false);
    expect(isActiveOn(bc({ days: "Mo-Fr" }), d("2026-11-27"))).toBe(true);
    expect(isActiveOn(bc({ days: "We-Mo" }), d("2026-11-24"))).toBe(false); // Tuesday
    expect(isActiveOn(bc({ days: "We-Mo" }), d("2026-11-29"))).toBe(true); // Sunday
  });
  it("digits use 1=Monday", () => {
    expect(isActiveOn(bc({ days: "1245" }), d("2026-11-23"))).toBe(true);
    expect(isActiveOn(bc({ days: "1245" }), d("2026-11-25"))).toBe(false);
    expect(isActiveOn(bc({ days: "MoWeFr" }), d("2026-11-25"))).toBe(true);
    expect(isActiveOn(bc({ days: "Tu,Fr" }), d("2026-11-24"))).toBe(true);
  });
  it("persistence and specials", () => {
    expect(isActiveOn(bc({ persistence: 5 }), d("2026-11-25"))).toBe(false);
    expect(isActiveOn(bc({ persistence: 4 }), d("2026-11-25"))).toBe(true);
    expect(isActiveOn(bc({ days: "irr" }), d("2026-11-25"))).toBe(true);
    expect(isActiveOn(bc({ days: "alt" }), d("2026-11-25"))).toBe(false);
    expect(isActiveOn(bc({ days: "1.Sa" }), d("2026-11-07"))).toBe(true);
    expect(isActiveOn(bc({ days: "1.Sa" }), d("2026-11-14"))).toBe(false);
    expect(isActiveOn(bc({ days: "Last7" }), d("2026-11-29"))).toBe(true);
    expect(
      isActiveOn(
        bc({ days: "24Dec", persistence: 6, validFrom: "1028", validTo: "1224" }),
        d("2026-12-24"),
      ),
    ).toBe(true);
    const wrap = bc({ persistence: 6, validFrom: "1101", validTo: "0127" });
    expect(isActiveOn(wrap, d("2027-01-10"))).toBe(true);
    expect(isActiveOn(wrap, d("2026-12-31"))).toBe(true);
    expect(isActiveOn(wrap, d("2026-10-31"))).toBe(false);
    expect(isUnusual(bc({ days: "test" }))).toBeTruthy();
    expect(isUnusual(bc({ days: "Mo" }))).toBeUndefined();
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
    const b = bc({ startUtc: 23 * 60, endUtc: 60, days: "Fr" }); // Fridays 23:00-01:00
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
