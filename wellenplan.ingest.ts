// Wellenplan build-time config (Node only): remote sources fetched by
// `vp run ingest` and the weekly workflow. Region data (FM, activities) is
// bundled directly from regions/<name>/ and needs no ingest.

import { defineIngest } from "./src/ports/index.ts";
import { bavaria } from "./regions/bavaria/region.ts";
import { wikipediaFmDe } from "./src/adapters/ingest/wikipedia-fm-de/index.ts";
import { eibi } from "./src/adapters/ingest/eibi/index.ts";
import { hfcc } from "./src/adapters/ingest/hfcc/index.ts";

export default defineIngest({
  sources: [eibi({ season: "auto" })],
  transmitters: [hfcc({ season: "auto" })],
  stations: [
    wikipediaFmDe({ states: ["Bayern"], within: { bounds: bavaria.bounds, marginKm: 80 } }),
  ],
  outDir: "docs/public/data",
  rawDir: "data/raw",
});
