import { describe, it, expect } from "vite-plus/test";
import { destinationPoint } from "../domain/geo.ts";
import { predictPath } from "../domain/propagation.ts";
import { SKIP_EVENING, nightSkipKm } from "./skip.ts";

describe("nightSkipKm", () => {
  const rx = { lat: 48.1372, lon: 11.5756 };
  const skipped = (khz: number, km: number) =>
    predictPath({
      khz,
      tx: destinationPoint(rx, 90, km),
      rx,
      at: SKIP_EVENING,
      conditions: { fetched: "", errors: [] },
    }).reasons.some((r) => r.code === "skip-zone");

  it("ends about where the model's skip zone ends", () => {
    for (const khz of [3950, 6050, 9650]) {
      const km = nightSkipKm(khz);
      expect(skipped(khz, km * 0.9)).toBe(true);
      expect(skipped(khz, km * 1.1)).toBe(false);
    }
  });
});
