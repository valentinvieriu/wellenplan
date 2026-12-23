// Loading of the data files the site ships: the manifest, the schedules, the
// FM station lists. No Vue. `url` turns "/data/x.json" into a fetchable URL
// (the caller passes `withBase`).

import type { FmEntry, RuntimeSchedule } from "../domain/types.ts";
import type { DataManifest } from "../ports/index.ts";
import { loadSchedule, mergeSchedules } from "../domain/schedule.ts";

type UrlFn = (path: string) => string;

type Entry = DataManifest["sources"][number];

/** The entries of one kind; an entry without a kind is a schedule (older manifests). */
const ofKind = (m: DataManifest, kind: Entry["kind"]) =>
  m.sources.filter((src) => (src.kind ?? "schedule") === kind && src.file);

export async function loadManifest(url: UrlFn): Promise<DataManifest> {
  const res = await fetch(url("/data/manifest.json"));
  if (!res.ok) throw new Error(`Could not load the data manifest (${res.status})`);
  const manifest: DataManifest = await res.json();
  return manifest;
}

/** The FM lists of all station sources. A list that does not load counts as empty; a thrown fetch rejects. */
export async function loadFmLists(manifest: DataManifest, url: UrlFn): Promise<FmEntry[]> {
  const lists = await Promise.all(
    ofKind(manifest, "stations").map(async (src) => {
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
    ofKind(manifest, "schedule").map((src) => loadSchedule(url(`/data/${src.file}`))),
  );
  if (!loaded.length) throw new Error("No schedule sources in the data manifest");
  return mergeSchedules(loaded);
}
