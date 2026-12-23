// Space weather from NOAA SWPC: 10.7 cm solar flux and planetary Kp. Both
// endpoints send CORS headers, so the browser calls them directly.

import type { SpaceWeatherPort } from "../../ports/index.ts";
import { getJson } from "./http.ts";

const FLUX_URL = "https://services.swpc.noaa.gov/json/f107_cm_flux.json";
const KP_URL = "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json";

/** Newest flux value by time_tag. */
export function parseFlux(rows: unknown): number | undefined {
  if (!Array.isArray(rows)) return undefined;
  let best: { t: string; v: number } | undefined;
  for (const r of rows as { time_tag?: string; flux?: number }[]) {
    if (typeof r?.flux !== "number" || !r.time_tag) continue;
    if (!best || r.time_tag > best.t) best = { t: r.time_tag, v: r.flux };
  }
  return best?.v;
}

/** NOAA sends UTC without a suffix. Older feeds have a header and rows of strings. */
export function parseGeomagnetic(rows: unknown) {
  const readings = new Map<number, number>();
  let undated: number | undefined;
  for (const row of Array.isArray(rows) ? rows : []) {
    const raw = Array.isArray(row) ? row[1] : (row?.Kp ?? row?.kp_index);
    if (typeof raw !== "number" && (typeof raw !== "string" || !raw.trim())) continue;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0 || value > 9) continue;
    undated = value;
    const time = Array.isArray(row) ? row[0] : row?.time_tag;
    if (typeof time !== "string") continue;
    const iso = time.replace(" ", "T");
    const ms = Date.parse(/Z$|[+-]\d\d:\d\d$/.test(iso) ? iso : iso + "Z");
    if (Number.isFinite(ms)) readings.set(ms, value);
  }
  const kpHistory = [...readings]
    .toSorted(([a], [b]) => a - b)
    .slice(-8)
    .map(([ms, kp]) => ({ time: new Date(ms).toISOString(), kp }));
  return { kp: kpHistory.at(-1)?.kp ?? undated, kpHistory };
}

export function parseKp(rows: unknown): number | undefined {
  return parseGeomagnetic(rows).kp;
}

export function noaaSwpc(): SpaceWeatherPort {
  return {
    id: "noaa-swpc",
    meta: {
      name: "NOAA Space Weather Prediction Center",
      url: "https://www.swpc.noaa.gov/",
      licence: "US government work, public domain",
    },
    async current(signal) {
      const [flux, kp] = await Promise.allSettled([
        getJson(FLUX_URL, signal),
        getJson(KP_URL, signal),
      ]);
      const sfi = flux.status === "fulfilled" ? parseFlux(flux.value) : undefined;
      const field = parseGeomagnetic(kp.status === "fulfilled" ? kp.value : undefined);
      if (sfi === undefined && field.kp === undefined) {
        const reason =
          flux.status === "rejected"
            ? flux.reason
            : kp.status === "rejected"
              ? kp.reason
              : "no data";
        throw reason instanceof Error ? reason : new Error(String(reason));
      }
      return { sfi, ...field };
    },
  };
}
