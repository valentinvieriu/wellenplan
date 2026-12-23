// Wellenplan runtime config: the one file a fork edits (plus regions/<name>/).
// Bundled into the browser and read by .vitepress/config.ts, so it must not
// import node:*, the DOM, or .vue files.

import { defineConfig } from "./src/ports/index.ts";
import { bavaria } from "./regions/bavaria/region.ts";
import { atsMiniBerndt } from "./src/adapters/receivers/ats-mini-berndt/index.ts";
import { openMeteo } from "./src/adapters/live/open-meteo-dwd.ts";
import { noaaSwpc } from "./src/adapters/live/noaa-swpc.ts";
import { defaultProviders } from "./src/adapters/llm/index.ts";
import { heuristicIonosphere } from "./src/adapters/live/heuristic-ionosphere.ts";
import { dipole, rod, wire } from "./src/domain/antenna.ts";

export default defineConfig({
  site: {
    name: "Wellenplan",
    title: "Wellenplan",
    description:
      "What can I hear on my radio right now? Shortwave, mediumwave and FM for Bavaria, ranked for your place, time and conditions, with an optional AI assistant.",
  },
  region: bavaria,
  receiver: atsMiniBerndt(),
  live: {
    weather: openMeteo({ model: "dwd-icon" }),
    spaceWeather: noaaSwpc(),
    ionosphere: heuristicIonosphere(),
  },
  assistant: { providers: defaultProviders() },
  // One entry per kind of antenna, with a default largest size in cm; the listener enters
  // their own size in the planner. The first is the default. The rod's 50 cm is an estimate: measure yours.
  antennas: [
    rod({ id: "rod", label: "Telescopic rod", maxCm: 50 }),
    wire({ id: "wire", label: "Wire on the socket or rod", maxCm: 700 }),
    dipole({ id: "dipole", label: "Dipole on a cable", maxCm: 200 }),
  ],
  // The band list a new visitor sees: the radio's band menu ("bands": the meter bands).
  // Listeners can switch it in the Planner.
  planner: { groupBy: "receiver" },
  storagePrefix: "wellenplan",
});
