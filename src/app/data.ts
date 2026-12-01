// Loading of the data files the site ships: the manifest, the schedules, the
// FM station lists. No Vue. `url` turns "/data/x.json" into a fetchable URL
// (the caller passes `withBase`).

import type { FmEntry, RuntimeSchedule } from "../domain/types.ts";
import type { DataManifest } from "../ports/index.ts";
import { loadSchedule, mergeSchedules } from "../domain/schedule.ts";

type UrlFn = (path: string) => string;

const isStations = (k?: string) => k === "stations";

export async function loadManifest(url: UrlFn): Promise<DataManifest> {
  const res = await fetch(url("/data/manifest.json"));
  if (!res.ok) throw new Error(`Could not load the data manifest (${res.status})`);
  const manifest: DataManifest = await res.json();
  return manifest;
}

/** The FM lists of all station sources. A list that does not load counts as empty; a thrown fetch rejects. */
export async function loadFmLists(manifest: DataManifest, url: UrlFn): Promise<FmEntry[]> {
  const lists = await Promise.all(
    manifest.sources
      .filter((src) => isStations(src.kind))
      .map(async (src) => {
        const r = await fetch(url(`/data/${src.file}`));
        if (!r.ok) return [];
        const list: FmEntry[] = await r.json();
        return list;
      }),
  );
  return lists.flat();
}

/** All schedule sources, merged into one. */
export async function loadSchedules(manifest: DataManifest, url: UrlFn): Promise<RuntimeSchedule> {
  const loaded = await Promise.all(
    manifest.sources
      .filter((src) => !isStations(src.kind))
      .map((src) => loadSchedule(url(`/data/${src.file}`))),
  );
  if (!loaded.length) throw new Error("No schedule sources in the data manifest");
  return mergeSchedules(loaded);
}
