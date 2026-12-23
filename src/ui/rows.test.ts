import { describe, expect, it } from "vite-plus/test";
import { BANDS, bandFor } from "../domain/bands.ts";
import type { FmEntry, Level, RuntimeSchedule, Slot } from "../domain/types.ts";
import { mergeFm } from "./composables/use-imported.ts";
import { findText, nearestAudible, parseFrequency } from "./find.ts";
import { defaultFilters } from "./helpers.ts";
import { buildLanes } from "./lanes.ts";
import { shortwaveBands } from "./radio-weather.ts";
import {
  byFrequency,
  currentOrNext,
  laterRows,
  passes,
  rowsAt,
  sortRows,
  stretchesOf,
  untilOf,
  untilText,
} from "./rows.ts";

const T0 = Date.UTC(2026, 10, 27, 16, 0);
const MIN = 60_000;
const at = (min: number) => new Date(T0 + min * MIN);
const level = (score: number): Level =>
  score >= 65 ? "likely" : score >= 40 ? "possible" : "unlikely";
const labels: RuntimeSchedule["labels"] = {
  lang: { D: "German: Germany (80m)", E: "English" },
  country: {},
  target: {},
};

/** A synthetic slot from `from` to `to` minutes with one score. */
function slot(khz: number, station: string, from: number, to: number, score: number, p = {}): Slot {
  return {
    broadcast: {
      id: `${station}:${khz}:${from}`,
      khz,
      startUtc: 0,
      endUtc: 1440,
      station,
      lang: "E",
      country: "D",
      target: { key: "Eu", tags: ["Eu"] },
      ...p,
    },
    band: bandFor(khz)!,
    from: at(from),
    to: at(to),
    end: at(to),
    samples: [{ at: at(from), prediction: { score, level: level(score), reasons: [] } }],
    best: score,
    bestLevel: level(score),
  };
}

describe("passes", () => {
  const f = defaultFilters();
  const both = slot(6070, "Channel", 0, 60, 80, { lang: "D,E" });
  it("finds a station that lists several languages under each of them", () => {
    expect(passes(both, { ...f, langs: ["D"] }, labels, [])).toBe(true);
    expect(passes(both, { ...f, langs: ["E"] }, labels, [])).toBe(true);
    expect(passes(both, { ...f, langs: ["F"] }, labels, [])).toBe(false);
  });
  it("hides utility stations until asked for or searched for", () => {
    const volmet = slot(5505, "Shannon Volmet", 0, 60, 80, { service: "utility" });
    expect(passes(volmet, f, labels, [])).toBe(false);
    expect(passes(volmet, { ...f, show: { ...f.show, utility: true } }, labels, [])).toBe(true);
    expect(passes(volmet, { ...f, text: "volmet" }, labels, [])).toBe(true);
  });
});

describe("rowsAt", () => {
  it("suggests shortwave bands from the filtered frequencies without double-counting relays", () => {
    const list = byFrequency([
      slot(900, "Mediumwave", 0, 60, 90),
      slot(6100, "One", 0, 60, 70),
      slot(6100, "Relay", 0, 60, 75),
      slot(9700, "Two", 0, 60, 45),
    ]);
    const rows = rowsAt(list, list, T0);
    const lanes = buildLanes({ bands: BANDS });
    expect(shortwaveBands(rows, lanes, false)).toMatchObject([
      { lane: { label: "49 m" }, likely: 1 },
      { lane: { label: "31 m" }, possible: 1 },
    ]);
    expect(shortwaveBands(rows, lanes, true)).toHaveLength(1);
  });
  it("draws the list strip at the same minutes as the selected forecast", () => {
    const first = slot(6000, "One", 2, 27, 68);
    const change = slot(6000, "One", 12, 27, 38);
    const line = { ...first, samples: [...first.samples, ...change.samples] };
    const spans = stretchesOf([line], { from: at(0), to: at(60) });
    expect(spans.map((s) => [(s.from - T0) / MIN, (s.to - T0) / MIN, s.top.level])).toEqual([
      [2, 12, "likely"],
      [12, 27, "unlikely"],
    ]);
  });
  it("excludes unlikely signals and relays but counts audible rivals hidden by filters", () => {
    const top = slot(6000, "One", 0, 60, 68);
    const weak = slot(6000, "Two", 0, 60, 0);
    const relay = slot(6000, "One", 0, 60, 61, { siteKey: "other" });
    const rival = slot(6000, "Three", 0, 60, 60, { service: "digital" });
    const shown = byFrequency([top]);
    expect(rowsAt(byFrequency([weak]), byFrequency([top, weak, rival]), T0)[0].close).toBe(false);
    expect(rowsAt(shown, byFrequency([top, weak, relay]), T0)[0]).toMatchObject({
      others: 0,
      close: false,
    });
    expect(rowsAt(shown, byFrequency([top, weak, relay, rival]), T0)[0]).toMatchObject({
      others: 1,
      close: true,
    });
  });
  it("gives one row per frequency, best first or in dial order", () => {
    const slots = [
      slot(6160, "Weak", 0, 60, 45),
      slot(6160, "Strong", 0, 60, 80),
      slot(5900, "Low", 0, 60, 60),
      slot(5905, "Later", 30, 60, 90),
    ];
    const rows = rowsAt(byFrequency(slots), byFrequency(slots), T0);
    expect(sortRows(rows, "best").map((r) => r.khz)).toEqual([6160, 5900]);
    expect(sortRows(rows, "dial").map((r) => r.khz)).toEqual([5900, 6160]);
    const shared = rows.find((r) => r.khz === 6160)!;
    expect(shared.top.slot.broadcast.station).toBe("Strong");
    expect(shared.others).toBe(1);
    expect(currentOrNext([slots[3]], at(0))).toBe(slots[3]);
    expect(laterRows(byFrequency(slots), at(0))).toEqual([slots[3]]);
  });
});

describe("untilOf", () => {
  it("says when a transmission ends soon, and that a service never ends", () => {
    expect(untilOf(slot(6160, "A", 0, 60, 80), at(35)).soon).toBe(true);
    expect(untilOf(slot(6160, "A", 0, 60, 80), at(5)).soon).toBe(false);
    const always = { ...slot(6160, "A", 0, 60, 80), end: undefined };
    expect(untilOf(always, at(0))).toEqual({ text: "24 h", soon: false });
    expect(untilText(always)).toBe("around the clock");
  });
});

describe("find box", () => {
  it("reads frequencies", () => {
    expect(parseFrequency("6070")).toBe(6070);
    expect(parseFrequency("6070 kHz")).toBe(6070);
    expect(parseFrequency("95,5")).toBe(95_500);
    expect(parseFrequency("98 khz")).toBe(98);
    expect(parseFrequency("6.07 MHz")).toBe(6070);
    expect(parseFrequency("BBC")).toBeUndefined();
    expect(parseFrequency("4KQ")).toBeUndefined();
  });
  it("finds the nearest audible neighbours and what a text matches", () => {
    const slots = [
      slot(6060, "Below", 0, 60, 70),
      slot(6065, "Faint", 0, 60, 10),
      slot(6090, "Above", 60, 90, 70),
    ];
    const near = nearestAudible(slots, 6070, T0);
    expect(near.below?.khz).toBe(6060);
    expect(near.above).toBeUndefined();
    const hits = findText("ab", slots, [], labels, T0);
    expect(hits.now).toEqual([]);
    expect(hits.later.map((s) => s.broadcast.khz)).toEqual([6090]);
  });
  it("puts stations of that name first and digital signals last", () => {
    const slots = [
      slot(5900, "Radio Romania DIGITAL", 0, 60, 90, { service: "digital" }),
      slot(1197, "Radio Neumarkt", 0, 60, 80, { country: "ROU" }),
      slot(6160, "Radio Romania Int.", 0, 60, 70),
    ];
    const named = { ...labels, country: { ROU: "Romania" } };
    const { now } = findText("romania", slots, [], named, T0);
    expect(now.map((c) => c.slot.broadcast.khz)).toEqual([6160, 1197, 5900]);
  });
});

describe("mergeFm", () => {
  const rds: FmEntry = { mhz: 98.5, name: "BR24", verified: "rds" };
  const memory: FmEntry = { mhz: 98.5, name: "My note", verified: "scan" };
  it("keeps the name a station sent itself", () => {
    expect(mergeFm(rds, memory, true)).toBe(rds);
    expect(mergeFm(memory, rds, true)).toBe(rds);
    expect(mergeFm(memory, { ...memory, name: "Scan 98.5" }, false).name).toBe("My note");
  });
});
