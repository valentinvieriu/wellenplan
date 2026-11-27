import type { FmStation, Place } from "../../src/domain/types.ts";

export interface FmList {
  id: string;
  label: string;
  center: { lat: number; lon: number };
  radiusKm: number;
  stations: FmStation[];
}

const VERIFY = "frequency match, verify by RDS";

export const FM_LISTS: FmList[] = [
  {
    id: "munich",
    label: "Munich",
    center: { lat: 48.1372, lon: 11.5756 },
    radiusKm: 70,
    stations: [
      { mhz: 88.4, name: "Bayern 2", note: "RDS-verified" },
      { mhz: 89.0, name: "Radio 2Day", note: VERIFY },
      { mhz: 89.5, name: "Bayern 2 (alt)", note: VERIFY },
      { mhz: 92.4, name: "Local community radio", note: VERIFY },
      { mhz: 93.3, name: "Energy München", note: VERIFY },
      { mhz: 93.7, name: "Bayern 1", note: VERIFY },
      { mhz: 94.5, name: "ROCK ANTENNE", note: VERIFY },
      { mhz: 95.5, name: "Charivari", note: VERIFY },
      { mhz: 96.3, name: "Radio Gong 96.3", note: VERIFY },
      { mhz: 96.8, name: "Deutschlandfunk Kultur", note: VERIFY },
      { mhz: 101.3, name: "Antenne Bayern", note: VERIFY },
      { mhz: 101.7, name: "Deutschlandfunk", note: VERIFY },
      { mhz: 102.3, name: "BR-Klassik", note: VERIFY },
      { mhz: 104.0, name: "Radio Arabella", note: VERIFY },
    ],
  },
];

function haversineKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const r = Math.PI / 180;
  const dLat = (bLat - aLat) * r;
  const dLon = (bLon - aLon) * r;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(aLat * r) * Math.cos(bLat * r) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** FM stations for the nearest list whose radius contains the place; empty if none. */
export function fmFor(place: Place): FmStation[] {
  let best: FmList | undefined;
  let bestD = Infinity;
  for (const l of FM_LISTS) {
    const d = haversineKm(place.lat, place.lon, l.center.lat, l.center.lon);
    if (d <= l.radiusKm && d < bestD) {
      best = l;
      bestD = d;
    }
  }
  return best ? best.stations : [];
}
