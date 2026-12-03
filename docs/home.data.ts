/// <reference types="node" />
// VitePress data loader for the home page: the schedule sources in the
// manifest written by `vp run ingest`. Empty when the file does not exist yet.

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { DataManifest } from "../src/ports/index.ts";
import type { FmEntry, FmPolarization } from "../src/domain/types.ts";
import { distanceKm } from "../src/domain/geo.ts";
import config from "../wellenplan.config.ts";

const file = resolve(import.meta.dirname, "public/data/manifest.json");

export interface HomeSchedule {
  name: string;
  /** E.g. the EiBi season "B26". */
  label: string;
  count: number;
}

/** The Planner's FM record for the frequency the receiver's showcase screenshot is tuned to. */
export interface HomeShowcaseStation {
  name: string;
  site?: string;
  erpKw?: number;
  polarization?: FmPolarization;
  /** From the region's place to the mast, in km. */
  km: number;
}

export interface HomeData {
  schedules: HomeSchedule[];
  /** Absent when the receiver has no showcase or the FM list has no match. */
  showcaseStation?: HomeShowcaseStation;
}

const fmFile = resolve(import.meta.dirname, "public/data/wikipedia-fm-de.json");

/** The nearest transmitter on the showcase's frequency, from the ingested FM list. */
function showcaseStation(): HomeShowcaseStation | undefined {
  const tuned = config.receiver.showcase?.tuned;
  if (!tuned || tuned.mode !== "FM" || !existsSync(fmFile)) return undefined;
  try {
    const mhz = tuned.khz / 1000;
    const list: FmEntry[] = JSON.parse(readFileSync(fmFile, "utf8"));
    const { lat, lon } = config.region.defaultPlace;
    let best: HomeShowcaseStation | undefined;
    for (const e of list) {
      if (Math.abs(e.mhz - mhz) > 0.05 || e.lat === undefined || e.lon === undefined) continue;
      const km = distanceKm(lat, lon, e.lat, e.lon);
      if (best && km >= best.km) continue;
      best = {
        name: e.name,
        km,
        ...(e.site ? { site: e.site } : {}),
        ...(e.erpKw !== undefined ? { erpKw: e.erpKw } : {}),
        ...(e.polarization ? { polarization: e.polarization } : {}),
      };
    }
    return best;
  } catch {
    return undefined;
  }
}

declare const data: HomeData;
export { data };

export default {
  watch: [file, fmFile],
  load(): HomeData {
    const station = showcaseStation();
    const extra = station ? { showcaseStation: station } : {};
    try {
      if (!existsSync(file)) return { schedules: [], ...extra };
      const m: DataManifest = JSON.parse(readFileSync(file, "utf8"));
      return {
        ...extra,
        schedules: m.sources
          .filter((s) => (s.kind ?? "schedule") === "schedule")
          .map((s) => ({ name: s.meta.name || s.id, label: s.label ?? "", count: s.count })),
      };
    } catch {
      return { schedules: [], ...extra };
    }
  },
};
