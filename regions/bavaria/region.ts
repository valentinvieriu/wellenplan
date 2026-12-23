// The Bavaria region: everything about the area the app is tuned for.
// A fork copies this folder (regions/<name>/) and points wellenplan.config.ts at it.

import type { RegionConfig } from "../../src/ports/index.ts";
import { BANDS } from "../../src/domain/bands.ts";
import { activities } from "./activities.ts";
import { fm } from "./fm.ts";

export const bavaria: RegionConfig = {
  id: "bavaria",
  label: "Bavaria",
  defaultPlace: { lat: 48.1372, lon: 11.5756, label: "Munich (default)", source: "default" },
  bounds: { south: 47.27, west: 8.97, north: 50.56, east: 13.84 },
  // EiBi target codes that include Bavaria: Europe, Central/Western Europe, Germany.
  targetTags: ["Eu", "CEu", "WEu", "D"],
  // European band plan: 9 kHz MW channels.
  bandPlan: BANDS,
  activities,
  fm,
  webReceiver: {
    label: "Twente, Netherlands",
    url: (khz) => `http://websdr.ewi.utwente.nl:8901/?tune=${khz}am`,
  },
};
