// FM stations for the Bavaria region. Curated by hand, never scraped.
//
// - verified "official": from the broadcaster's own public frequency table
//   (BR: https://www.br.de/unternehmen/inhalt/technik/ukw-oberbayern100.html).
// - verified "rds": the owner's radio decoded the station name (RDS) on that frequency.
// - verified "scan": the owner's ETM scan found a strong carrier; the name is a
//   frequency match, not confirmed on air.
//
// Entries with coordinates are shown within ~120 km of their site; entries
// without coordinates are shown anywhere inside the region.

import type { FmEntry } from "../../src/domain/types.ts";

// ERP and polarization of the BR sites come from the German Wikipedia FM list
// (wikipedia-fm-de): Ismaning 25 kW, Wendelstein 100 kW, both horizontal.
const ISMANING = {
  site: "Ismaning",
  lat: 48.2117,
  lon: 11.6906,
  erpKw: 25,
  polarization: "h",
} as const;
const WENDELSTEIN = {
  site: "Wendelstein",
  lat: 47.7035,
  lon: 12.0128,
  erpKw: 100,
  polarization: "h",
} as const;
const BR = { verified: "official", source: "br.de" } as const;
const SCAN = { verified: "scan", source: "ETM scan, Munich" } as const;
/** The owner's scan positions are in Munich; show them only around Munich. */
const MUNICH = { site: "Munich (scan)", lat: 48.1372, lon: 11.5756 };

export const fm = [
  // BR, Ismaning (serves Munich and surroundings)
  { mhz: 91.3, name: "Bayern 1", ...ISMANING, ...BR },
  {
    mhz: 88.4,
    name: "Bayern 2",
    ...ISMANING,
    ...BR,
    note: "Also RDS-verified on the owner's radio (PI D312).",
  },
  { mhz: 97.3, name: "Bayern 3", ...ISMANING, ...BR },
  { mhz: 103.2, name: "BR Klassik", ...ISMANING, ...BR },
  { mhz: 90.0, name: "BR24", ...ISMANING, ...BR },
  // BR, Wendelstein (large mountain site, covers much of Upper Bavaria)
  { mhz: 93.7, name: "Bayern 1", ...WENDELSTEIN, ...BR },
  { mhz: 89.5, name: "Bayern 2", ...WENDELSTEIN, ...BR },
  { mhz: 98.5, name: "Bayern 3", ...WENDELSTEIN, ...BR },
  { mhz: 102.3, name: "BR Klassik", ...WENDELSTEIN, ...BR },
  { mhz: 105.7, name: "BR24", ...WENDELSTEIN, ...BR },
  // Private and national stations heard in the owner's Munich scan
  { mhz: 89.0, name: "Radio 2Day", ...MUNICH, ...SCAN },
  {
    mhz: 92.4,
    name: "Shared local radio",
    ...MUNICH,
    ...SCAN,
    note: "Time-shared by Radio LORA, Radio Feierwerk, CRM 92.4, Münchener Kirchenradio, Radio Horeb and Radio München (per the Wikipedia list).",
  },
  { mhz: 93.3, name: "Energy München", ...MUNICH, ...SCAN },
  { mhz: 94.5, name: "ROCK ANTENNE", ...MUNICH, ...SCAN },
  { mhz: 95.5, name: "Charivari", ...MUNICH, ...SCAN },
  { mhz: 96.3, name: "Radio Gong 96.3", ...MUNICH, ...SCAN },
  { mhz: 96.8, name: "Deutschlandfunk Kultur", ...MUNICH, ...SCAN },
  { mhz: 101.3, name: "Antenne Bayern", ...MUNICH, ...SCAN },
  { mhz: 101.7, name: "Deutschlandfunk", ...MUNICH, ...SCAN },
  {
    mhz: 104.0,
    name: "Radio Arabella",
    ...MUNICH,
    ...SCAN,
    note: "Low-power Munich filler (0.1 kW, Blutenburgstr.); the main Arabella transmitter is 105.2 MHz from Ismaning (25 kW).",
  },
] satisfies FmEntry[];
