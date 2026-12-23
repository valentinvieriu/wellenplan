// Contract test for the EiBi adapter: a tiny CSV + README through a fake IngestIO.
import { readFile } from "node:fs/promises";
import { describe, it, expect } from "vite-plus/test";
import type { IngestIO } from "../../../ports/index.ts";
import { eibi } from "./index.ts";
import { parseReadme, parseSkedCsv, resolveSites } from "./parse.ts";
import { seasonRange } from "../season.ts";

const dir = new URL("./fixtures/", import.meta.url);
const csv = await readFile(new URL("sked-b26.csv", dir));
// parseReadme looks for its headings after line 158 (skipping the table of contents).
const readme = new TextEncoder().encode(
  "\n".repeat(158) + (await readFile(new URL("README-excerpt.txt", dir), "utf8")),
);

function fakeIO(): IngestIO {
  const files: Record<string, Uint8Array> = { "sked-b26.csv": csv, "README.TXT": readme };
  return {
    offline: false,
    fetch: async (input: string | URL | Request) => {
      const name = (
        typeof input === "string" ? input : input instanceof URL ? input.href : input.url
      )
        .split("/")
        .pop()!;
      const body = files[name];
      return body ? new Response(body as BodyInit) : new Response("", { status: 404 });
    },
    cached: async () => undefined,
    store: async () => {},
    log: () => {},
  };
}

describe("eibi adapter", () => {
  it("normalizes the fixture", async () => {
    const { schedule, rawHash, label } = await eibi({ season: "B26" }).ingest(fakeIO());
    expect(label).toBe("B26");
    expect(rawHash).toMatch(/^[0-9a-f]{64}$/);
    const by = (khz: number) => schedule.broadcasts.find((b) => b.khz === khz);

    // Weekday bitmask Mon=1 … Sun=64; target tags; lastHeard as YYYY-MM.
    const monFri = by(6070)!;
    expect(monFri.utcWeekdays).toBe(1 | 2 | 4 | 8 | 16);
    expect(monFri.lastHeard).toBe("2025-05");
    expect(monFri.target).toEqual({ key: "CEu", tags: ["CEu", "Eu"], areas: ["CEu"] });
    expect(monFri.lang).toBe("G");
    expect(monFri.siteKey).toBe("D-b");
    // Digits: 1245 = Mon, Tue, Thu, Fri.
    expect(
      schedule.broadcasts.find((b) => b.khz === 6070 && b.startUtc === 1380)!.utcWeekdays,
    ).toBe(1 | 2 | 8 | 16);
    expect(by(6070)!.target.tags).toContain("Eu");

    // Special rules are expanded to dates over the season (B26: 2026-10-25..2027-03-28).
    const range = seasonRange("B26");
    expect(range).toEqual({ from: "2026-10-25", to: "2027-03-28" });
    expect(by(7300)!.dates).toEqual([
      "2026-10-25",
      "2026-11-29",
      "2026-12-27",
      "2027-01-31",
      "2027-02-28",
      "2027-03-28",
    ]);
    expect(by(7310)!.dates![0]).toBe("2026-11-07");
    // Persistence 6: DDMM "2810".."2412" becomes a validity range; the rule becomes a date.
    expect(by(5900)!.dates).toEqual(["2026-12-24"]);
    expect(by(5900)!.valid).toEqual({ from: "2026-10-28", to: "2026-12-24" });
    // Persistence 4 = winter only: valid for the whole season.
    expect(by(5940)!.valid).toEqual(range);
    // irr → status.
    expect(by(5910)!.status).toBe("irregular");

    // Dropped: never rule (alt), summer-only in a winter season, persistence 8, time signal.
    for (const khz of [5920, 5930, 5950, 5960]) expect(by(khz)).toBeUndefined();
    // "-MX" (music) stays.
    expect(by(5970)).toBeDefined();

    // Labels come from the README; sites only the used ones.
    expect(schedule.labels.target.CEu).toBe("Central Europe");
    expect(schedule.labels.lang.G).toMatch(/German/);
    expect(Object.keys(schedule.sites)).toEqual(expect.arrayContaining(["D-b"]));
  });

  it("parses persistence-6 Start/Stop as DDMM", () => {
    const rows = resolveSites(
      parseSkedCsv(new TextDecoder().decode(csv)),
      parseReadme(new TextDecoder().decode(readme)).sites,
    );
    const xmas = rows.find((r) => r.khz === 5900)!;
    expect([xmas.validFrom, xmas.validTo]).toEqual(["1028", "1224"]);
  });
});
