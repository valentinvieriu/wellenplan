/// <reference types="node" />
// VitePress data loader for the home page: the schedule sources in the
// manifest written by `vp run ingest`. Empty when the file does not exist yet.

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { DataManifest } from "../src/ports/index.ts";

const file = resolve(import.meta.dirname, "public/data/manifest.json");

export interface HomeSchedule {
  name: string;
  /** E.g. the EiBi season "B26". */
  label: string;
  count: number;
}

export interface HomeData {
  schedules: HomeSchedule[];
}

declare const data: HomeData;
export { data };

export default {
  watch: [file],
  load(): HomeData {
    try {
      if (!existsSync(file)) return { schedules: [] };
      const m: DataManifest = JSON.parse(readFileSync(file, "utf8"));
      return {
        schedules: m.sources
          .filter((s) => (s.kind ?? "schedule") === "schedule")
          .map((s) => ({ name: s.meta.name || s.id, label: s.label ?? "", count: s.count })),
      };
    } catch {
      return { schedules: [] };
    }
  },
};
