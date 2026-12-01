import { describe, it, expect } from "vite-plus/test";
import { BANDS, bandFor } from "../domain/bands.ts";
import type { Level, Slot } from "../domain/types.ts";
import { buildDial, candidatesAt, isCloseCall, layoutLanes } from "./dial.ts";

const T0 = Date.UTC(2026, 10, 27, 16, 0);
const MIN = 60_000;
const level = (score: number): Level =>
  score >= 65 ? "likely" : score >= 40 ? "possible" : "unlikely";

/** A synthetic slot: `scores` are one sample every 30 minutes from `fromMin`. */
function slot(
  khz: number,
  station: string,
  fromMin: number,
  toMin: number,
  scores: number[],
  lang = "E",
): Slot {
  const best = Math.max(...scores);
  return {
    broadcast: {
      id: `${station}:${khz}:${fromMin}:${lang}`,
      khz,
      startUtc: 0,
      endUtc: 1440,
      station,
      lang,
      country: "D",
      target: { key: "Eu", tags: ["Eu"] },
    },
    band: bandFor(khz)!,
    from: new Date(T0 + fromMin * MIN),
    to: new Date(T0 + toMin * MIN),
    samples: scores.map((score, i) => ({
      at: new Date(T0 + (fromMin + i * 30) * MIN),
      prediction: { score, level: level(score), reasons: [] },
    })),
    best,
    bestLevel: level(best),
  };
}

describe("candidatesAt", () => {
  const a = slot(6160, "Alpha", 0, 120, [80, 80, 30, 30]);
  const b = slot(6160, "Bravo", 60, 180, [50, 70, 70, 70]);
  it("lists what is on air, strongest at that moment first", () => {
    expect(candidatesAt([a, b], T0 + 30 * MIN).map((c) => c.slot)).toEqual([a]);
    expect(candidatesAt([a, b], T0 + 100 * MIN).map((c) => c.slot)).toEqual([b, a]);
    expect(candidatesAt([a, b], T0 + 180 * MIN)).toEqual([]);
  });
  it("keeps one entry per station and language", () => {
    const twin = slot(6160, "Alpha", 0, 120, [60, 60, 60, 60]);
    const c = candidatesAt([twin, a], T0);
    expect(c).toHaveLength(1);
    expect(c[0].score).toBe(80);
  });
  it("flags a close call only between audible candidates", () => {
    expect(isCloseCall(candidatesAt([a, b], T0 + 61 * MIN))).toBe(false); // 80 vs 50
    const near = slot(6160, "Charlie", 0, 60, [72, 72]);
    expect(isCloseCall(candidatesAt([a, near], T0))).toBe(true); // 80 vs 72
    const faint = slot(6160, "Delta", 60, 120, [25, 25]);
    expect(isCloseCall(candidatesAt([a, faint], T0 + 61 * MIN))).toBe(false); // 30 vs 25
  });
});

describe("layoutLanes", () => {
  it("gives the strongest the first lane and lets non-overlapping share it", () => {
    const strong = slot(6160, "Strong", 0, 60, [90, 90]);
    const later = slot(6160, "Later", 60, 120, [60, 60]);
    const clash = slot(6160, "Clash", 30, 90, [50, 50]);
    const l = layoutLanes([clash, later, strong], 1);
    expect(l.lanes).toBe(2);
    expect(l.placed.find((p) => p.slot === strong)?.lane).toBe(0);
    expect(l.placed.find((p) => p.slot === later)?.lane).toBe(0);
    expect(l.placed.find((p) => p.slot === clash)?.lane).toBe(1);
  });
  it("turns weak and surplus broadcasts into marks", () => {
    const all = [90, 80, 70, 60, 20].map((s, i) => slot(6160, `S${i}`, 0, 60, [s, s]));
    const l = layoutLanes(all, 1, 3);
    expect(l.lanes).toBe(3);
    expect(l.marks.map((s) => s.best)).toEqual([20, 60]);
  });
});

describe("buildDial", () => {
  const dial = buildDial(
    BANDS,
    [
      slot(6160, "In band", 0, 60, [80, 80]),
      slot(6500, "Between", 0, 60, [80, 80]),
      slot(3600, "In ham range", 0, 60, [80, 80]),
    ],
    [],
    [{ mhz: 95.5, name: "Local", verified: "listed", evidence: [] }],
  );
  const keys = dial.map((s) => s.key);
  it("runs in frequency order, with FM last", () => {
    const from = dial.map((s) => s.fromKhz);
    expect([...from].sort((a, b) => a - b)).toEqual(from);
    expect(keys.at(-1)).toBe("fm");
    expect(dial.at(-1)!.columns[0]).toMatchObject({ khz: 95500 });
  });
  it("puts out-of-band stations between the bands, or in the ham band they fall in", () => {
    expect(keys.indexOf("gap-ham-40")).toBe(keys.indexOf("49m") + 1);
    expect(dial.find((s) => s.key === "gap-ham-40")!.columns.map((c) => c.khz)).toEqual([6500]);
    expect(dial.find((s) => s.key === "ham-80")!.columns.map((c) => c.khz)).toEqual([3600]);
  });
  it("keeps every channel of a broadcast band", () => {
    const b49 = dial.find((s) => s.key === "49m")!;
    expect(b49.columns).toHaveLength(61); // 5900 to 6200 in 5 kHz steps
    expect(b49.columns.find((c) => c.khz === 6160)!.slots).toHaveLength(1);
    const mw = dial.find((s) => s.key === "mw")!;
    expect(mw.columns[0].khz).toBe(531);
    expect(mw.columns.at(-1)!.khz).toBe(1602);
  });
});
