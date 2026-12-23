// The EiBi schedule source: Eike Bierwirth's shortwave and mediumwave database
// (http://www.eibispace.de/). Downloads sked-<season>.csv and README.TXT, parses
// them and normalizes the result: EiBi's day codes, persistence codes and target
// codes become weekday masks, explicit dates, validity ranges and region tags, so
// nothing in the runtime knows EiBi.
//
// Browser-safe on purpose: no node:* imports; all file work goes through IngestIO.

import type { IngestIO, ScheduleSource } from "../../../ports/index.ts";
import type { NormalizedBroadcast, NormalizedSchedule, Site } from "../../../domain/types.ts";
import { lastHeard, skipLanguage, timingFor } from "./days.ts";
import { parseReadme, parseSkedCsv, resolveSites } from "./parse.ts";
import { basePersistence, serviceOf } from "./service.ts";
import { previousSeason, seasonFor, seasonRange } from "../season.ts";
import { targetName, targetTags } from "./targets.ts";

const BASE = "http://www.eibispace.de/dx";
const csvName = (code: string): string => `sked-${code.toLowerCase()}.csv`;

export interface EibiOptions {
  /** "auto" (default): today's season, falling back to the previous one; or a code like "B26". */
  readonly season?: string;
}

async function sha256(...parts: Uint8Array[]): Promise<string> {
  const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    all.set(p, o);
    o += p.length;
  }
  const digest = await crypto.subtle.digest("SHA-256", all);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Downloads (or, offline, reads from the cache) one file; undefined when it is not there. */
async function getFile(io: IngestIO, name: string): Promise<Uint8Array | undefined> {
  if (io.offline) return io.cached(name);
  const url = `${BASE}/${name}`;
  const res = await io.fetch(url);
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  await io.store(name, bytes);
  io.log(`downloaded ${url}`);
  return bytes;
}

const pick = (m: Readonly<Record<string, string>>, used: Set<string>): Record<string, string> =>
  Object.fromEntries(Object.entries(m).filter(([k]) => used.has(k)));

export function eibi(opts: EibiOptions = {}): ScheduleSource {
  const requested = opts.season && opts.season !== "auto" ? opts.season.toUpperCase() : undefined;
  return {
    id: "eibi",
    meta: {
      name: "EiBi",
      url: "http://www.eibispace.de/",
      licence: "Free to copy and distribute",
      attribution: "Shortwave and mediumwave schedule by Eike Bierwirth (eibispace.de).",
    },
    version: 3,

    async ingest(io) {
      const candidates = requested ? [requested] : [seasonFor(new Date())];
      if (!requested) candidates.push(previousSeason(candidates[0]));

      let season: string | undefined;
      let csvBytes: Uint8Array | undefined;
      for (const code of candidates) {
        csvBytes = await getFile(io, csvName(code));
        if (csvBytes) {
          season = code;
          break;
        }
        io.log(`${csvName(code)} ${io.offline ? "not in the cache" : "not published yet"}`);
      }
      if (!season || !csvBytes)
        throw new Error(`No EiBi schedule found for ${candidates.join(" or ")}.`);
      const readmeBytes = await getFile(io, "README.TXT");
      if (!readmeBytes) throw new Error("EiBi README.TXT not found");

      const rawHash = await sha256(csvBytes, readmeBytes);
      const dec = new TextDecoder("latin1");
      const rows = parseSkedCsv(dec.decode(csvBytes));
      const { sites, codes } = parseReadme(dec.decode(readmeBytes));
      const resolved = resolveSites(rows, sites);

      const range = seasonRange(season);
      const timing = { code: season, ...range };
      const usedSites: Record<string, Site> = {};
      const usedLang = new Set<string>();
      const usedCountry = new Set<string>();
      const usedTarget = new Set<string>();
      const broadcasts: NormalizedBroadcast[] = [];
      let dropped = 0;
      for (const r of resolved) {
        const row = { ...r, persistence: basePersistence(r.persistence) };
        const t = skipLanguage(r.language) ? undefined : timingFor(row, timing);
        if (!t) {
          dropped++;
          continue;
        }
        const heard = lastHeard(r.lastHeard);
        const service = serviceOf(r.station, r.persistence);
        const tags = targetTags(r.target);
        broadcasts.push({
          khz: r.khz,
          startUtc: r.startUtc,
          endUtc: r.endUtc,
          ...t,
          station: r.station,
          ...(service ? { service } : {}),
          lang: r.language,
          country: r.country,
          // A domestic service belongs to its continent for browsing, but
          // is only aimed at the country itself.
          target: { key: r.target, tags, ...(tags.length > 1 ? { areas: [r.target] } : {}) },
          ...(r.siteKey ? { siteKey: r.siteKey } : {}),
          ...(r.siteGuessed ? { siteGuessed: true } : {}),
          ...(heard ? { lastHeard: heard } : {}),
        });
        if (r.siteKey) usedSites[r.siteKey] = sites[r.siteKey];
        usedLang.add(r.language);
        usedCountry.add(r.country);
        usedCountry.add(r.siteRemark.match(/^\/([A-Z*]{1,4})/)?.[1] ?? "");
        usedTarget.add(r.target);
      }
      for (const s of Object.values(usedSites)) usedCountry.add(s.country);
      const targets = [...usedTarget].sort().flatMap((k) => {
        const name = targetName(k, codes);
        return name ? [[k, name] as const] : [];
      });
      const schedule: NormalizedSchedule = {
        broadcasts,
        sites: usedSites,
        labels: {
          lang: pick(codes.languages, usedLang),
          country: pick(codes.countries, usedCountry),
          target: Object.fromEntries(targets),
        },
      };
      io.log(
        `season ${season}: ${rows.length} CSV rows, ${broadcasts.length} kept, ${dropped} dropped ` +
          `(never rules, persistence 8, other season, non-broadcast languages)`,
      );
      return { schedule, rawHash, label: season };
    },
  };
}
