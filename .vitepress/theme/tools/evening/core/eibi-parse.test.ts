import { describe, it, expect } from "vite-plus/test";
import { parseCoord, parseReadme, parseSkedCsv, resolveSites } from "./eibi-parse.ts";

describe("parseCoord", () => {
  it("parses degrees-minutes and seconds, signs by hemisphere", () => {
    expect(parseCoord("34N32-69E20")).toEqual({ lat: 34.5333, lon: 69.3333 });
    const c = parseCoord(`Johannesburg 26S07'40"-28E12'20"`)!;
    expect(c.lat).toBeCloseTo(-26.1278, 3);
    expect(c.lon).toBeCloseTo(28.2056, 3);
    expect(parseCoord("18N13-63W01")!.lon).toBeCloseTo(-63.0167, 3);
    expect(parseCoord("no coordinates")).toBeUndefined();
  });
});

const README = [
  "x",
  "   IV) Transmitter site codes.",
  "   AFS: Meyerton 26S35-28E08 except:",
  `        j-Johannesburg 26S07'40"-28E12'20"`,
  "   ROU: b-Bucuresti 44N34-26E05",
  "        t-Tiganesti 300kW 44N45-26E05",
  "   AIA: The Valley 18N13-63W01",
].join("\n");

describe("parseReadme + resolveSites", () => {
  it("reads default and keyed sites", () => {
    const sites = parseReadme(README).sites;
    expect(sites.AFS.name).toBe("Meyerton");
    expect(sites["AFS-j"].lat).toBeCloseTo(-26.1278, 3);
    expect(sites["ROU-t"].lon).toBeCloseTo(26.0833, 3);
    expect(sites.AIA.country).toBe("AIA");
  });

  it("resolves explicit, host and guessed sites", () => {
    const csv =
      "h\n" +
      "9500;1200-1300;;ROU;Radio Romania;E;Eu;t;1;;\n" +
      "9600;1200-1300;;ROU;Radio Romania;E;Eu;;1;;\n" +
      "9700;2330-0030;Mo;G;BBC;E;Eu;/AFS-j;1;;\n";
    const sites = parseReadme(README).sites;
    const [a, b, c] = resolveSites(parseSkedCsv(csv), sites);
    expect(a.siteKey).toBe("ROU-t");
    expect(a.siteGuessed).toBeUndefined();
    expect(b.siteKey).toBe("ROU*");
    expect(b.siteGuessed).toBe(true);
    expect(sites["ROU*"]).toBeDefined();
    expect(c.siteKey).toBe("AFS-j");
    expect(c.startUtc).toBe(1410);
    expect(c.endUtc).toBe(30);
  });
});
