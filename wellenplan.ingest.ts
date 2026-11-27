// Wellenplan build-time config (Node only): remote sources fetched by
// `vp run ingest` and the weekly workflow. Region data (FM, activities) is
// bundled directly from regions/<name>/ and needs no ingest.

import { defineIngest } from "./src/ports/index.ts";
import { eibi } from "./src/adapters/ingest/eibi/index.ts";

export default defineIngest({
  sources: [eibi({ season: "auto" })],
  outDir: "docs/public/data",
  rawDir: "data/raw",
});
