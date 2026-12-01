// FM stations for the Bavaria region: what the broadcaster's own public
// frequency table says (verified "official"). Curated by hand, never scraped.
// BR: https://www.br.de/unternehmen/inhalt/technik/ukw-oberbayern100.html
//
// `lat` and `lon` are the mast's position: an entry is shown within the reach
// of its transmitter. Everything else on the band comes from the ingested
// transmitter list (wikipedia-fm-de). Scans do not belong here: what a radio
// receives depends on where it stands, so each listener imports their own
// ("Import from radio").

import type { FmEntry } from "../../src/domain/types.ts";

// Coordinates, ERP and polarization of the BR sites come from the German Wikipedia
// FM list (wikipedia-fm-de): Ismaning 25 kW, Wendelstein 100 kW, both horizontal.
const ISMANING = {
  site: "Ismaning",
  lat: 48.2506,
  lon: 11.7508,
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

export const fm = [
  // BR, Ismaning (serves Munich and surroundings)
  { mhz: 91.3, name: "Bayern 1", ...ISMANING, ...BR },
  { mhz: 88.4, name: "Bayern 2", ...ISMANING, ...BR },
  { mhz: 97.3, name: "Bayern 3", ...ISMANING, ...BR },
  { mhz: 103.2, name: "BR Klassik", ...ISMANING, ...BR },
  { mhz: 90.0, name: "BR24", ...ISMANING, ...BR },
  // BR, Wendelstein (large mountain site, covers much of Upper Bavaria)
  { mhz: 93.7, name: "Bayern 1", ...WENDELSTEIN, ...BR },
  { mhz: 89.5, name: "Bayern 2", ...WENDELSTEIN, ...BR },
  { mhz: 98.5, name: "Bayern 3", ...WENDELSTEIN, ...BR },
  { mhz: 102.3, name: "BR Klassik", ...WENDELSTEIN, ...BR },
  { mhz: 105.7, name: "BR24", ...WENDELSTEIN, ...BR },
] satisfies FmEntry[];
