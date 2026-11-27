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

/** Latest Kp. Handles the object format and the older array-of-arrays with a header row. */
export function parseKp(rows: unknown): number | undefined {
  if (!Array.isArray(rows)) return undefined;
  for (let i = rows.length - 1; i >= 0; i--) {
    const r: unknown = rows[i];
    const raw = Array.isArray(r)
      ? r[1]
      : ((r as { Kp?: unknown; kp_index?: unknown })?.Kp ??
        (r as { kp_index?: unknown })?.kp_index);
    const v = Number(raw);
    if (raw !== undefined && raw !== null && raw !== "" && Number.isFinite(v)) return v;
  }
  return undefined;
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
      const k = kp.status === "fulfilled" ? parseKp(kp.value) : undefined;
      if (sfi === undefined && k === undefined) {
        const reason =
          flux.status === "rejected"
            ? flux.reason
            : kp.status === "rejected"
              ? kp.reason
              : "no data";
        throw reason instanceof Error ? reason : new Error(String(reason));
      }
      return { sfi, kp: k };
    },
  };
}
