import { describe, it, expect } from "vite-plus/test";
import type { Activity, FmStation, Level, Slot } from "../domain/types.ts";
import { targetOf, whatIsOn } from "./on-radio.ts";

const T = Date.UTC(2026, 11, 23, 19);
const HOUR = 3_600_000;

const slot = (khz: number, station: string, score: number, startsIn = -1): Slot => {
  const from = new Date(T + startsIn * HOUR);
  return {
    broadcast: { id: station, khz, station, lang: "E", target: { key: "", tags: [] } },
    from,
    to: new Date(from.getTime() + 2 * HOUR),
    samples: [{ at: from, prediction: { score, level: "likely" as Level, reasons: [] } }],
    best: score,
    bestLevel: "likely",
  } as unknown as Slot;
};
const fm = (mhz: number, name: string, distanceKm?: number) =>
  ({ mhz, name, transmitter: distanceKm && { distanceKm } }) as unknown as FmStation;
const ham = { id: "40m", label: "40 m", fromKhz: 7000, toKhz: 7200, mode: "LSB" } as Activity;

const plan = {
  slots: [
    slot(6160, "Strong", 80),
    slot(6160, "Weak", 40),
    slot(6165, "Neighbour", 90),
    slot(6170, "Later", 90, 2),
    slot(7105, "Broadcast", 60),
  ],
  activities: [ham],
  fm: [fm(94.5, "Far", 80), fm(94.5, "Near", 5), fm(94.6, "Next", 3)],
};
const on = (khz: number, mode: "AM" | "FM" | "LSB" = "AM") => {
  const sel = whatIsOn({ khz, mode }, plan, T);
  if (sel.kind === "slot") return sel.slot.broadcast.station;
  if (sel.kind === "fm") return sel.station.name;
  return sel.kind === "activity" ? sel.activity.label : sel.khz;
};

describe("what is on the radio", () => {
  it("finds the best station on the nearest frequency, on air now", () => {
    expect(on(6160)).toBe("Strong");
    expect(on(6162)).toBe("Strong");
    expect(on(6170)).toBe(6170);
    expect(on(6300)).toBe(6300);
  });

  it("takes the closest mast in FM", () => {
    expect(on(94_500, "FM")).toBe("Near");
    expect(on(94_610, "FM")).toBe("Next");
    expect(on(99_000, "FM")).toBe(99_000);
  });

  it("looks for amateurs first in sideband", () => {
    expect(on(7105)).toBe("Broadcast");
    expect(on(7105, "LSB")).toBe("40 m");
    expect(on(7110)).toBe("40 m");
  });

  it("reads a bare frequency as FM or AM", () => {
    expect(targetOf({ kind: "khz", khz: 6160 })).toEqual({ khz: 6160, mode: "AM" });
    expect(targetOf({ kind: "khz", khz: 94_500 })).toEqual({ khz: 94_500, mode: "FM" });
  });
});
