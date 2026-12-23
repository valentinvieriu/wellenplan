// The on-disk form of a normalized schedule (docs/public/data/<source>.json).
// Sparse and compact: empty strings and undefined fields are dropped, the target
// tags are stored once per target key. encodeSchedule() runs at build time in
// scripts/ingest.ts, decodeSchedule() in the browser.

import type { NormalizedBroadcast, NormalizedSchedule } from "./types.ts";

export interface StoredSchedule {
  readonly id: string;
  /** Rows as NormalizedBroadcast, but with `target` as its key and empty fields omitted. */
  readonly broadcasts: readonly Record<string, unknown>[];
  /** target key → region tags. */
  readonly targets: Readonly<Record<string, readonly string[]>>;
  readonly sites: NormalizedSchedule["sites"];
  readonly labels: NormalizedSchedule["labels"];
  readonly powerListed?: true;
}

export function encodeSchedule(id: string, s: NormalizedSchedule): StoredSchedule {
  const targets: Record<string, readonly string[]> = {};
  const broadcasts = s.broadcasts.map((b) => {
    if (b.target.key) targets[b.target.key] ??= b.target.tags;
    return { ...b, target: b.target.key };
  });
  return {
    id,
    ...(s.powerListed ? { powerListed: s.powerListed } : {}),
    broadcasts,
    targets,
    sites: s.sites,
    labels: s.labels,
  };
}

/** JSON of a stored schedule without empty strings (restored by decodeSchedule). */
export function stringifyStored(stored: StoredSchedule): string {
  return JSON.stringify(stored, (key, value) => (value === "" && key !== "" ? undefined : value));
}

export function decodeSchedule(raw: StoredSchedule): NormalizedSchedule & { id: string } {
  const noTags: readonly string[] = [];
  const broadcasts = raw.broadcasts.map((r) => {
    const key = (r.target as string | undefined) ?? "";
    return {
      station: "",
      lang: "",
      country: "",
      ...r,
      target: { key, tags: raw.targets[key] ?? noTags },
    } as unknown as NormalizedBroadcast;
  });
  return {
    id: raw.id,
    ...(raw.powerListed ? { powerListed: raw.powerListed } : {}),
    broadcasts,
    sites: raw.sites,
    labels: raw.labels,
  };
}
