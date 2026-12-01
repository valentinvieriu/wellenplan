import { describe, it, expect } from "vite-plus/test";
import type { FmEntry, Place } from "../domain/types.ts";
import {
  fmFor,
  fmProximity,
  fmSummary,
  sameChannelAs,
  sameProgramme,
  evidenceDetail,
} from "./fm.ts";

// Synthetic: a town at 48 N 11 E with a mast 5 km north and a big one 60 km east.
const place: Place = { lat: 48, lon: 11, label: "Testtown", source: "manual" };
const TOWER = { site: "Town tower", lat: 48.045, lon: 11, erpKw: 0.3, polarization: "h" } as const;
const HILL = { site: "Far hill", lat: 48, lon: 11.81, erpKw: 100, polarization: "h" } as const;
const LISTED = { verified: "listed", source: "list" } as const;

const listed: FmEntry[] = [
  {
    mhz: 93.3,
    name: "City FM",
    ...TOWER,
    ...LISTED,
    links: { site: "https://example.org/tower" },
  },
  { mhz: 92.4, name: "Radio One", ...TOWER, ...LISTED },
  { mhz: 92.4, name: "Radio Two", ...TOWER, ...LISTED },
  { mhz: 89.5, name: "Kultur-Radio (KR)", ...HILL, ...LISTED },
  { mhz: 89.5, name: "Town Radio", ...TOWER, ...LISTED },
  { mhz: 99.9, name: "Kultur Radio", ...TOWER, ...LISTED },
  // Same channel as City FM, far and weak: drowned out.
  { mhz: 93.3, name: "Elsewhere", site: "Small", lat: 48, lon: 11.5, erpKw: 0.1, ...LISTED },
];

const region = (fm: FmEntry[]) => ({ bounds: { south: 47, west: 10, north: 49, east: 12 }, fm });
const HEARD = { heardAt: { lat: 48, lon: 11, label: "Testtown" } } as const;

describe("fmProximity", () => {
  it("has three tiers by distance", () => {
    expect([5, 30, 31, 80, 81].map(fmProximity)).toEqual([
      "near",
      "near",
      "regional",
      "regional",
      "distant",
    ]);
  });
});

describe("fmFor", () => {
  it("gives a listed transmitter its place-dependent facts", () => {
    const st = fmFor(region([]), place, [], listed).find((s) => s.name === "City FM")!;
    expect(st.transmitter).toMatchObject({
      site: "Town tower",
      erpKw: 0.3,
      polarization: "h",
      proximity: "near",
      reachKm: 40,
      siteUrl: "https://example.org/tower",
    });
    expect(st.transmitter!.distanceKm).toBeCloseTo(5, 0);
    expect(st.transmitter!.bearingDeg).toBeCloseTo(0, 0);
    expect(fmSummary(st)).toBe("Town tower · 5 km · 0.3 kW · listed");
    expect(fmFor(region([]), place, [], listed).some((s) => s.name === "Elsewhere")).toBe(false);
  });

  it("makes one station of the programmes that share a transmitter", () => {
    const shared = fmFor(region([]), place, [], listed).filter((s) => s.mhz === 92.4);
    expect(shared.map((s) => s.name)).toEqual(["Radio One / Radio Two"]);
    expect(shared[0].evidence).toHaveLength(2);
  });

  it("joins a scan to the transmitter on its channel instead of hiding it", () => {
    const curated: FmEntry[] = [
      { mhz: 93.3, name: "CITY", verified: "scan", source: "scan", ...HEARD, note: "Loud." },
      { mhz: 92.4, name: "Shared channel", verified: "scan", ...HEARD },
    ];
    const out = fmFor(region(curated), place, [], listed);
    const city = out.filter((s) => s.mhz === 93.3);
    expect(city).toHaveLength(1);
    expect(city[0]).toMatchObject({ name: "CITY", verified: "scan", note: "Loud." });
    expect(city[0].transmitter).toMatchObject({ site: "Town tower", erpKw: 0.3 });
    expect(city[0].evidence.map((e) => e.layer)).toEqual(["curated", "listed"]);
    expect(fmSummary(city[0])).toBe("Town tower · 5 km · 0.3 kW · scan, verify by RDS");
    expect(evidenceDetail(city[0].evidence[0])).toBe("scan · heard in Testtown");
    // The programmes sharing the mast fold into the scanned station.
    const shared = out.filter((s) => s.mhz === 92.4);
    expect(shared.map((s) => s.name)).toEqual(["Shared channel"]);
    expect(shared[0].evidence.map((e) => e.name)).toEqual([
      "Shared channel",
      "Radio One",
      "Radio Two",
    ]);
    // 40 km away the scan says nothing; the list still does not reach either.
    const away = fmFor(region(curated), { ...place, lon: 11.54 }, [], listed);
    expect(away.some((s) => s.mhz === 92.4)).toBe(false);
  });

  it("takes the name from RDS, but not from a bare scan", () => {
    const rds: FmEntry = { mhz: 93.3, name: "CITY FM", verified: "rds", lat: 48, lon: 11 };
    const bare: FmEntry = { mhz: 92.4, name: "Scan 92.4", verified: "scan", ...HEARD };
    const lone: FmEntry = { mhz: 104.6, name: "Scan 104.6", verified: "scan", ...HEARD };
    const out = fmFor(region([]), place, [rds, bare, lone], listed);
    const city = out.find((s) => s.mhz === 93.3)!;
    expect(city.name).toBe("CITY FM");
    expect(city.evidence[0]).toMatchObject({ layer: "measured", verified: "rds" });
    // Old imports stored the radio's position as lat/lon: it is not the mast.
    expect(city.transmitter!.site).toBe("Town tower");
    expect(out.find((s) => s.mhz === 92.4)!.name).toBe("Radio One / Radio Two");
    const unknown = out.find((s) => s.mhz === 104.6)!;
    expect(unknown.transmitter).toBeUndefined();
    expect(fmSummary(unknown)).toBe("transmitter not known · your scan, verify by RDS");
  });
});

describe("neighbours", () => {
  it("finds the same programme elsewhere and the co-channel stations", () => {
    const out = fmFor(region([]), place, [], listed);
    const kultur = out.find((s) => s.mhz === 89.5)!;
    expect(kultur.transmitter!.proximity).toBe("regional");
    expect(sameProgramme(kultur, out).map((s) => s.mhz)).toEqual([99.9]);
    expect(sameChannelAs(kultur, out).map((s) => s.name)).toEqual(["Town Radio"]);
  });
});
