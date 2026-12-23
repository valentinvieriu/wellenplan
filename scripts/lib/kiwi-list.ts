// Reads the public list of KiwiSDR receivers: amateur-run shortwave receivers
// that anyone can tune in a browser. The list is a small JavaScript file that
// holds JSON with trailing commas.

import { distanceKm, type LatLon } from "../../src/domain/geo.ts";

export interface WebReceiver extends LatLon {
  readonly km: number;
  readonly place: string;
  readonly url: string;
  /** Signal to noise as the receiver measures it over its whole range, dB. */
  readonly snr: number;
  readonly users: number;
  readonly places: number;
}

type Entry = Partial<Record<"status" | "offline" | "bands" | "gps" | "loc" | "url", string>> &
  Partial<Record<"snr" | "users" | "users_max", string>>;

/** The owners write these texts: keep letters, drop control characters and flags. */
const clean = (s = "") =>
  s
    .replace(/[\p{C}\p{Extended_Pictographic}\p{Regional_Indicator}]/gu, "")
    .replace(/\s+/gu, " ")
    .trim()
    .slice(0, 48);

/** Receivers on the air that cover shortwave, the nearest first. */
export function nearestReceivers(file: string, to: LatLon): WebReceiver[] {
  const json = file.slice(file.indexOf("["), file.lastIndexOf("]") + 1);
  const entries: Entry[] = JSON.parse(json.replace(/,(\s*[\]}])/gu, "$1"));
  return entries
    .flatMap((e) => {
      const [lat, lon] = (e.gps?.match(/-?\d+(?:\.\d+)?/gu) ?? []).map(Number);
      const [from, upTo] = (e.bands ?? "").split("-").map(Number);
      const url = e.url && URL.canParse(e.url) ? new URL(e.url) : undefined;
      if (e.status !== "active" || e.offline !== "no" || lat === undefined || lon === undefined)
        return [];
      if (!(from <= 2_300_000 && upTo >= 26_000_000) || !url || !/^https?:$/u.test(url.protocol))
        return [];
      return {
        lat,
        lon,
        km: Math.round(distanceKm(to.lat, to.lon, lat, lon)),
        place: clean(e.loc),
        url: url.origin,
        snr: Number.parseInt(e.snr ?? "", 10) || 0,
        users: Number(e.users) || 0,
        places: Number(e.users_max) || 0,
      };
    })
    .toSorted((a, b) => a.km - b.km);
}
