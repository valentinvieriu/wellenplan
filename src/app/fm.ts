// Which FM stations to show for a place: region entries near their site, plus
// stations imported from the receiver's own scans (measured, per place).

import type { FmEntry, FmStation, Place } from "../domain/types.ts";
import type { RegionConfig } from "../ports/index.ts";
import { distanceKm } from "../domain/geo.ts";

/** FM line-of-sight reach for a strong transmitter, generous on purpose. */
const SITE_RADIUS_KM = 120;

const inBox = (p: Place, r: RegionConfig) =>
  p.lat >= r.bounds.south &&
  p.lat <= r.bounds.north &&
  p.lon >= r.bounds.west &&
  p.lon <= r.bounds.east;

export function fmFor(
  region: RegionConfig,
  place: Place,
  extra: readonly FmEntry[] = [],
): FmStation[] {
  const near = (e: FmEntry) =>
    e.lat !== undefined && e.lon !== undefined
      ? distanceKm(place.lat, place.lon, e.lat, e.lon) <= SITE_RADIUS_KM
      : inBox(place, region);
  const seen = new Set<string>();
  const out: FmStation[] = [];
  // Measured stations first, so they win a tie on the same frequency.
  for (const e of [...extra, ...region.fm]) {
    if (!near(e)) continue;
    const key = e.mhz.toFixed(1);
    if (seen.has(key)) continue;
    seen.add(key);
    const where = e.site ? `${e.site}, ` : "";
    const how =
      e.verified === "official"
        ? `official (${e.source ?? "broadcaster"})`
        : e.verified === "rds"
          ? "RDS-verified"
          : e.verified === "scan"
            ? "frequency match from a scan, verify by RDS"
            : "unverified";
    out.push({ mhz: e.mhz, name: e.name, note: [where + how, e.note].filter(Boolean).join(". ") });
  }
  return out.sort((a, b) => a.mhz - b.mhz);
}
