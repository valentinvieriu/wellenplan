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
import { dipole, rod } from "./src/domain/antenna.ts";

export default defineConfig({
  site: {
    name: "Wellenplan",
    title: "Wellenplan",
    description:
      "What can I hear on my radio right now? Shortwave, mediumwave and FM for Bavaria, ranked for your place, time and conditions.",
  },
  region: bavaria,
  receiver: atsMiniBerndt(),
  live: {
    weather: openMeteo({ model: "dwd-icon" }),
    spaceWeather: noaaSwpc(),
    ionosphere: heuristicIonosphere(),
  },
  assistant: { providers: defaultProviders() },
  // Your antennas, largest size in cm; the first is the default. The supplied one is an estimate: measure yours.
  antennas: [
    rod({ id: "supplied", label: "Supplied telescopic antenna", maxCm: 50 }),
    rod({ id: "rod-100", label: "100 cm telescopic antenna", maxCm: 100 }),
    dipole({ id: "dipole", label: "Dipole on a cable", maxCm: 200 }),
  ],
  // Chips and sections follow the radio's band menu ("bands": the broadcast meter bands).
  planner: { groupBy: "receiver" },
  storagePrefix: "wellenplan",
});
