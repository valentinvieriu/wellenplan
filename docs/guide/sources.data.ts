/// <reference types="node" />
// VitePress data loader: reads the manifest written by `vp run ingest`.
// Returns an empty list when the file doesn't exist yet.

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { DataManifest } from "../../src/ports/index.ts";

const file = resolve(import.meta.dirname, "../public/data/manifest.json");

export interface SourceRow {
  id: string;
  name: string;
  url: string;
  licence: string;
  label: string;
  fetched: string;
  count: number;
}

export interface SourcesData {
  generated: string;
  sources: SourceRow[];
}

declare const data: SourcesData;
export { data };

export default {
  watch: [file],
  load(): SourcesData {
    try {
      if (!existsSync(file)) return { generated: "", sources: [] };
      const m: DataManifest = JSON.parse(readFileSync(file, "utf8"));
      return {
        generated: m.generated,
        sources: m.sources.map((s) => {
          const meta = s.meta;
          return {
            id: s.id,
            name: meta.name || s.id,
            url: meta.url,
            licence: meta.licence,
            label: s.label ?? "",
            fetched: s.fetched,
            count: s.count,
          };
        }),
      };
    } catch {
      return { generated: "", sources: [] };
    }
  },
};
