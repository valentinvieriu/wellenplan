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
  // Run by radio amateurs. Compared on five stations on 23 December 2026: Landshut
  // receives best but is often full and blocks some ranges between the bands (such
  // as 7.5 to 9.4 MHz); Fürstenfeldbruck is nearest and has room.
  webReceivers: [
    {
      label: "Landshut",
      lat: 48.41,
      lon: 12.28,
      url: (khz) => `http://sdr.dl1rf.de:8073/?f=${khz}am`,
    },
    {
      label: "Fürstenfeldbruck",
      lat: 48.17,
      lon: 11.24,
      url: (khz) => `http://21897.proxy.kiwisdr.com/?f=${khz}am`,
    },
  ],
};
