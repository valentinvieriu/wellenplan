import { describe, it, expect } from "vite-plus/test";
import { BANDS } from "../domain/bands.ts";
import { predictPath } from "../domain/propagation.ts";
import type { Level, Prediction } from "../domain/types.ts";
import { bandsWith, buildOutlook, daylightOf, fateOf, outlookBands } from "./outlook.ts";

const bands = outlookBands(BANDS);
const cell = (level: Level): Prediction => ({ score: 0, level, reasons: [] });

describe("outlookBands", () => {
  it("keeps mediumwave and the named shortwave bands, low to high", () => {
    const ids = bands.map((b) => b.id);
    expect(ids[0]).toBe("mw");
    expect(ids).toContain("49m");
    expect(ids).not.toContain("sw-other");
    expect(ids).not.toContain("fm");
    expect(ids.at(-1)).toBe("11m");
  });
});

describe("bandsWith", () => {
  it("joins neighbours and keeps mediumwave apart", () => {
    const likely = new Set(["mw", "120m", "90m", "75m", "31m", "25m"]);
    const cells = bands.map((b) => cell(likely.has(b.id) ? "likely" : "possible"));
    expect(bandsWith("likely", bands, cells)).toBe("MW, 120 m to 75 m, 31 m, 25 m");
  });
  it("is empty when nothing is likely", () => {
    expect(
      bandsWith(
        "likely",
        bands,
        bands.map(() => cell("unlikely")),
      ),
    ).toBe("");
  });
});

describe("buildOutlook", () => {
  const place = { lat: 48.1372, lon: 11.5756, label: "Munich", source: "default" as const };
  const conditions = { fetched: "", errors: [] };
  const outlook = buildOutlook({
    predict: (q) => predictPath({ ...q, conditions }),
    place,
    bands,
    targetTags: ["Eu"],
    // 27 November 2026, 12:00 UTC: the first row is midday, the ninth is 20:00 UTC.
    from: new Date(Date.UTC(2026, 10, 27, 12, 0)),
  });
  const at = (row: number, id: string) =>
    outlook.rows[row].cells[bands.findIndex((b) => b.id === id)];

  it("has one row per hour and one cell per band", () => {
    expect(outlook.rows).toHaveLength(24);
    expect(outlook.rows[0].cells).toHaveLength(bands.length);
  });
  it("opens the low bands at night and the high bands by day", () => {
    expect(at(8, "49m").level).toBe("likely");
    expect(at(8, "19m").level).toBe("unlikely");
    expect(at(0, "19m").level).toBe("likely");
    expect(at(0, "mw").level).toBe("unlikely");
    expect(at(8, "mw").level).toBe("likely");
  });
  it("says where a lost signal went", () => {
    expect(fateOf(at(0, "mw"))).toBe("absorbed");
    expect(fateOf(at(8, "19m"))).toBe("escapes");
    expect(fateOf(at(8, "49m"))).toBe("likely");
  });
  it("knows day from night at the listener", () => {
    expect(daylightOf(outlook.rows[0].elevation)).toBe(1);
    expect(daylightOf(outlook.rows[8].elevation)).toBe(0);
  });
});
