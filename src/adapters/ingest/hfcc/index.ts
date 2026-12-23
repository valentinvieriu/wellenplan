// HFCC, the High Frequency Co-ordination Conference: broadcasters and network
// operators register their shortwave transmissions there, with the power EiBi
// does not list. One public ZIP per season, linked from the season's page.
//
// Small stations fill in the power loosely (0.4 kW appears as 4), so the model
// uses classes and not decibels: see src/domain/propagation.ts.
//
// Browser-safe on purpose: no node:* imports; all file work goes through IngestIO.

import type { IngestIO, TransmitterSource } from "../../../ports/index.ts";
import { previousSeason, seasonFor, seasonRange } from "../season.ts";
import { parseSchedule, parseSites } from "./parse.ts";
import { unzip } from "./zip.ts";

const BASE = "https://new.hfcc.org/data";

export interface HfccOptions {
  /** "auto" (default): today's season, falling back to the previous one; or a code like "B26". */
  readonly season?: string;
}

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** The season's ZIP; undefined when HFCC has not published it yet. */
async function getZip(io: IngestIO, season: string): Promise<Uint8Array | undefined> {
  const code = season.toLowerCase();
  const raw = `hfcc-${code}.zip`;
  if (io.offline) return io.cached(raw);
  const page = await io.fetch(`${BASE}/${code}/`);
  if (page.status === 404) return undefined;
  if (!page.ok) throw new Error(`${BASE}/${code}/: HTTP ${page.status}`);
  // The file name carries a revision: b26allx2.zip.
  const name = new RegExp(`href="(${code}all\\w*\\.zip)"`, "i").exec(await page.text())?.[1];
  if (!name) return undefined;
  const url = `${BASE}/${code}/${name}`;
  const res = await io.fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  await io.store(raw, bytes);
  io.log(`downloaded ${url}`);
  return bytes;
}

export function hfcc(opts: HfccOptions = {}): TransmitterSource {
  const requested = opts.season && opts.season !== "auto" ? opts.season.toUpperCase() : undefined;
  return {
    id: "hfcc",
    meta: {
      name: "HFCC",
      url: "https://new.hfcc.org/data/",
      licence: "Public data files, © HFCC",
      attribution: "Transmitter power from the public schedule files of the HFCC (hfcc.org).",
    },
    version: 2,

    async ingest(io) {
      const now = requested ?? seasonFor(new Date());
      const candidates = requested ? [now] : [now, previousSeason(now)];
      for (const season of candidates) {
        const zip = await getZip(io, season);
        if (!zip) {
          io.log(`HFCC ${season} ${io.offline ? "not in the cache" : "not published yet"}`);
          continue;
        }
        const files = await unzip(zip, (n) => /^(?:site|[ab]\d\dall\w*)\.txt$/i.test(n));
        const text = (re: RegExp) => {
          const hit = [...files].find(([n]) => re.test(n));
          if (!hit) throw new Error(`HFCC ${season}: ${re.source} is not in the ZIP`);
          return new TextDecoder("latin1").decode(hit[1]);
        };
        const { records, skipped } = parseSchedule(
          text(/all/i),
          parseSites(text(/^site/i)),
          seasonRange(season),
        );
        if (!records.length) throw new Error(`HFCC ${season}: no usable rows`);
        io.log(`season ${season}: ${records.length} transmissions, ${skipped} skipped`);
        // Hash what is used: the file carries a new time stamp every day.
        return {
          transmitters: records,
          rawHash: await sha256(JSON.stringify(records)),
          label: season,
        };
      }
      throw new Error(`No HFCC schedule found for ${candidates.join(" or ")}.`);
    },
  };
}
