// The German Wikipedia list of FM transmitters ("Liste der UKW-Hörfunksender in
// Deutschland"), fetched through the MediaWiki parse API and normalized to FmEntry.
// Text and data are CC BY-SA 4.0. A public reference list, not the broadcasters'
// own tables, so entries are marked verified "listed".
//
// Browser-safe on purpose: no node:* imports; all file work goes through IngestIO.

import type { IngestIO, StationSource } from "../../../ports/index.ts";
import type { Box, FmEntry } from "../../../domain/types.ts";
import { parseStations } from "./parse.ts";

const PAGE = "Liste_der_UKW-Hörfunksender_in_Deutschland";
const API =
  "https://de.wikipedia.org/w/api.php?action=parse&format=json&formatversion=2&prop=revid%7Ctext&page=" +
  encodeURIComponent(PAGE);
const RAW = "wikipedia-fm-de.json";

export interface WikipediaFmDeOptions {
  /** Keep every row whose Bundesland is one of these (e.g. "Bayern"). */
  readonly states?: readonly string[];
  /** Also keep rows whose site lies inside bounds, widened by marginKm. */
  readonly within?: { readonly bounds: Box; readonly marginKm: number };
}

async function sha256(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", bytes as Uint8Array<ArrayBuffer>);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Inside the box widened by marginKm (a degree-based box is accurate enough for a margin). */
function inside(e: FmEntry, b: Box, marginKm: number): boolean {
  const dLat = marginKm / 111.2;
  const dLon = marginKm / (111.2 * Math.cos((((b.south + b.north) / 2) * Math.PI) / 180));
  const lat = e.lat!;
  const lon = e.lon!;
  return (
    lat >= b.south - dLat && lat <= b.north + dLat && lon >= b.west - dLon && lon <= b.east + dLon
  );
}

export function wikipediaFmDe(opts: WikipediaFmDeOptions = {}): StationSource {
  return {
    id: "wikipedia-fm-de",
    meta: {
      name: "Wikipedia: UKW-Hörfunksender in Deutschland",
      url: `https://de.wikipedia.org/wiki/${encodeURIComponent(PAGE)}`,
      licence: "CC BY-SA 4.0",
      attribution:
        "Wikipedia contributors, 'Liste der UKW-Hörfunksender in Deutschland', German Wikipedia (CC BY-SA 4.0).",
    },
    // 2: programme and site article links.
    version: 2,

    async ingest(io: IngestIO) {
      let bytes: Uint8Array | undefined;
      if (io.offline) bytes = await io.cached(RAW);
      else {
        const res = await io.fetch(API, {
          headers: { "User-Agent": "Wellenplan/0.1 (personal radio planner; ingest script)" },
        });
        if (!res.ok) throw new Error(`${API}: HTTP ${res.status}`);
        bytes = new Uint8Array(await res.arrayBuffer());
        await io.store(RAW, bytes);
        io.log(`downloaded ${PAGE}`);
      }
      if (!bytes) throw new Error(`${RAW} is not in the cache`);
      const json = JSON.parse(new TextDecoder().decode(bytes)) as {
        parse?: { revid: number; text: string };
      };
      if (!json.parse?.text) throw new Error("Unexpected MediaWiki response (no parse.text)");
      const { revid, text } = json.parse;

      const { stations: all, skipped } = parseStations(text);
      const states = new Set(opts.states ?? []);
      const keep = all.filter((e) =>
        !opts.states && !opts.within
          ? true
          : (e.region !== undefined && states.has(e.region)) ||
            (!!opts.within && inside(e, opts.within.bounds, opts.within.marginKm)),
      );
      keep.sort((a, b) => a.mhz - b.mhz || (a.site ?? "").localeCompare(b.site ?? ""));
      io.log(
        `revision ${revid}: ${all.length} rows parsed, ${skipped} skipped, ${keep.length} kept`,
      );
      const date = new Date().toISOString().slice(0, 10);
      return {
        stations: keep,
        rawHash: await sha256(bytes),
        label: `de.wikipedia revision ${revid} (${date})`,
      };
    },
  };
}
