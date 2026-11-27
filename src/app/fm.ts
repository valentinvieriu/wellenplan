// Which FM stations to show for a place. Three layers, strongest evidence first:
//   1. measured: stations imported from the receiver's own scans (per place)
//   2. curated: region.fm, checked by hand (broadcaster tables, RDS)
//   3. listed: build-time ingested public lists (e.g. Wikipedia), a lot of rows
// A station is shown when the place is within the reach of its transmitter.

import type { FmEntry, FmStation, Place } from "../domain/types.ts";
import type { RegionConfig } from "../ports/index.ts";
import { distanceKm } from "../domain/geo.ts";

/**
 * Reach by effective radiated power, in km. A rough "could be received on a
 * portable with a telescopic antenna" radius, generous on purpose:
 *   ERP >= 50 kW -> 180, >= 10 -> 140, >= 1 -> 80, >= 0.1 -> 40, less or unknown -> 30.
 * Curated and measured entries without an ERP keep the old 120 km: their power
 * is simply not recorded, and they are known to be receivable around there.
 */
const REACH_KM: readonly (readonly [number, number])[] = [
  [50, 180],
  [10, 140],
  [1, 80],
  [0.1, 40],
];
const UNKNOWN_ERP_REACH_KM = 30;
const NO_ERP_CURATED_REACH_KM = 120;

/** Same frequency within this MHz counts as the same channel. */
const SAME_CHANNEL_MHZ = 0.05;
/** Two entries closer than this are the same site. */
const SAME_SITE_KM = 10;
/**
 * A farther co-channel transmitter is kept only if its power over distance squared
 * is within 10 dB of the strongest one on that channel (otherwise it is drowned out).
 */
const CO_CHANNEL_RATIO = 0.1;

export function reachKm(e: FmEntry, curated: boolean): number {
  if (e.erpKw === undefined) return curated ? NO_ERP_CURATED_REACH_KM : UNKNOWN_ERP_REACH_KM;
  for (const [kw, km] of REACH_KM) if (e.erpKw >= kw) return km;
  return UNKNOWN_ERP_REACH_KM;
}

const inBox = (p: Place, r: RegionConfig) =>
  p.lat >= r.bounds.south &&
  p.lat <= r.bounds.north &&
  p.lon >= r.bounds.west &&
  p.lon <= r.bounds.east;

const LEVEL: Record<FmEntry["verified"], string> = {
  official: "official",
  listed: "listed on Wikipedia",
  rds: "RDS",
  scan: "your scan, verify by RDS",
  unverified: "unverified",
};

interface Candidate {
  e: FmEntry;
  rank: number; // 0 measured, 1 curated, 2 listed
  km?: number;
}

export function fmFor(
  region: RegionConfig,
  place: Place,
  measured: readonly FmEntry[] = [],
  listed: readonly FmEntry[] = [],
): FmStation[] {
  const cands: Candidate[] = [];
  const add = (list: readonly FmEntry[], rank: number) => {
    for (const e of list) {
      const has = e.lat !== undefined && e.lon !== undefined;
      const km = has ? distanceKm(place.lat, place.lon, e.lat, e.lon) : undefined;
      const ok = km !== undefined ? km <= reachKm(e, rank < 2) : inBox(place, region);
      if (ok) cands.push({ e, rank, km });
    }
  };
  add(measured, 0);
  add(region.fm, 1);
  add(listed, 2);
  // Strongest evidence first, then nearest.
  cands.sort((a, b) => a.rank - b.rank || (a.km ?? 0) - (b.km ?? 0));

  const kept: Candidate[] = [];
  for (const c of cands) {
    const same = kept.filter((k) => Math.abs(k.e.mhz - c.e.mhz) < SAME_CHANNEL_MHZ);
    const dup = same.some(
      (k) =>
        (k.km === undefined || c.km === undefined
          ? true
          : distanceKm(k.e.lat!, k.e.lon!, c.e.lat!, c.e.lon!) < SAME_SITE_KM) &&
        (k.rank < c.rank || k.e.name === c.e.name),
    );
    if (dup) continue;
    // Different site on the same channel: drop it when a much stronger one is on it.
    if (c.km !== undefined && same.some((k) => k.km !== undefined)) {
      const field = (x: Candidate) => (x.e.erpKw ?? 1) / Math.max(x.km!, 1) ** 2;
      const best = Math.max(...same.filter((k) => k.km !== undefined).map(field));
      if (field(c) < best * CO_CHANNEL_RATIO) continue;
    }
    kept.push(c);
  }

  return kept
    .map(({ e, km }) => {
      const parts = [
        e.site,
        km !== undefined ? `${Math.round(km)} km` : undefined,
        e.erpKw !== undefined ? `${e.erpKw} kW` : undefined,
        LEVEL[e.verified] + (e.verified === "official" && e.source ? ` (${e.source})` : ""),
      ].filter(Boolean);
      return {
        mhz: e.mhz,
        name: e.name,
        note: [parts.join(", "), e.note].filter(Boolean).join(". "),
      };
    })
    .sort((a, b) => a.mhz - b.mhz || a.name.localeCompare(b.name));
}
