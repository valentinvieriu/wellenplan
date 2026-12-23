// Joins a register of shortwave transmitters (HFCC) to a schedule, so that each
// broadcast carries its power and beam. Runs at build time, in scripts/ingest.ts.
//
// A register row and a schedule row name stations and sites differently. What
// they share is the frequency, the hours and where the mast stands.

import { distanceKm } from "./geo.ts";
import type { NormalizedBroadcast, NormalizedSchedule, Site, TransmitterRecord } from "./types.ts";

/** Same frequency and hours: this far apart is still the same transmitter (sites are rough). */
const SAME_ENTRY_KM = 150;
/** Same mast on another frequency or hour. */
const SAME_SITE_KM = 30;
const SW_FROM_KHZ = 1710;

/** Minutes two daily UTC ranges share; a range may cross midnight. */
function sharedMinutes(
  a: Pick<NormalizedBroadcast, "startUtc" | "endUtc">,
  b: Pick<NormalizedBroadcast, "startUtc" | "endUtc">,
): number {
  const split = (r: typeof a) =>
    r.endUtc > r.startUtc
      ? [[r.startUtc, r.endUtc]]
      : [
          [r.startUtc, 1440],
          [0, r.endUtc],
        ];
  let n = 0;
  for (const [p, q] of split(a))
    for (const [u, v] of split(b)) n += Math.max(0, Math.min(q, v) - Math.max(p, u));
  return n;
}

export function addPower(
  schedule: NormalizedSchedule,
  records: readonly TransmitterRecord[],
): NormalizedSchedule {
  const byKhz = new Map<number, TransmitterRecord[]>();
  for (const r of records) {
    const list = byKhz.get(r.khz);
    if (list) list.push(r);
    else byKhz.set(r.khz, [r]);
  }

  /** The lowest power registered at a mast: what it has at least, on any frequency. */
  const atSite = new Map<string, number | undefined>();
  const siteLowest = (site: Site): number | undefined => {
    if (!atSite.has(site.key)) {
      const kw = records
        .filter((r) => distanceKm(site.lat, site.lon, r.lat, r.lon) <= SAME_SITE_KM)
        .map((r) => r.powerKw);
      atSite.set(site.key, kw.length ? Math.min(...kw) : undefined);
    }
    return atSite.get(site.key);
  };

  /** The beam belongs to one transmission; only the power may come from another one at the mast. */
  const found = (b: NormalizedBroadcast): Pick<NormalizedBroadcast, "powerKw" | "beam"> => {
    const site = b.siteKey ? schedule.sites[b.siteKey] : undefined;
    if (!site || b.khz < SW_FROM_KHZ) return {};
    const match = (byKhz.get(Math.round(b.khz)) ?? [])
      .map((r) => ({
        r,
        km: distanceKm(site.lat, site.lon, r.lat, r.lon),
        min: sharedMinutes(b, r),
      }))
      .filter(
        (m) =>
          m.min > 0 &&
          (m.km <= SAME_ENTRY_KM || (b.siteGuessed === true && m.r.country === site.country)),
      )
      .toSorted((x, y) => y.min - x.min || x.km - y.km)[0];
    if (match) {
      const { powerKw, beam } = match.r;
      return beam === undefined ? { powerKw } : { powerKw, beam };
    }
    const powerKw = b.siteGuessed ? undefined : siteLowest(site);
    return powerKw === undefined ? {} : { powerKw };
  };

  return {
    ...schedule,
    powerListed: true,
    broadcasts: schedule.broadcasts.map((b) => ({ ...b, ...found(b) })),
  };
}
