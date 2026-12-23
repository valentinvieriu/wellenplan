// The two HFCC tables the ingest needs. Both are fixed-width text; lines that
// start with ";" are comments, and one of them rules the columns ("----+----").

import type { Beam, TransmitterRecord } from "../../../domain/types.ts";

export interface HfccSite {
  readonly country: string;
  readonly lat: number;
  readonly lon: number;
}

/** "ZWO Zwolle                         HOL 52N29 006E06" */
const SITE = /^(\S{1,3})\s.*?\s([A-Z]{1,3})\s+(\d{1,2})([NS])(\d{2})\s+(\d{1,3})([EW])(\d{2})/;

export function parseSites(text: string): Map<string, HfccSite> {
  const sites = new Map<string, HfccSite>();
  for (const line of text.split(/\r?\n/)) {
    const m = line.startsWith(";") ? null : SITE.exec(line);
    if (!m) continue;
    const lat = (Number(m[3]) + Number(m[5]) / 60) * (m[4] === "S" ? -1 : 1);
    const lon = (Number(m[6]) + Number(m[8]) / 60) * (m[7] === "W" ? -1 : 1);
    sites.set(m[1], { country: m[2], lat, lon });
  }
  return sites;
}

const minutes = (hhmm: string): number => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(2));

/** HFCC numbers Sunday as 1, the planner's first bit is Monday. */
function weekdays(days: string): number {
  let mask = 0;
  for (const digit of days) {
    if (/[1-7]/u.test(digit)) mask |= 1 << ((Number(digit) + 5) % 7);
  }
  return mask;
}

const iso = (s: string) =>
  /^\d{6}$/u.test(s) ? `20${s.slice(4)}-${s.slice(2, 4)}-${s.slice(0, 2)}` : undefined;

/**
 * An azimuth of 0 stands for "no main direction" with the simple dipoles
 * (700 to 799), the omnidirectional quadrants (925 to 949) and the vertical
 * masts (950 to 999). With any other antenna it was more likely left empty.
 */
function beamOf(azimuth: string, antenna: string): Beam | undefined {
  const deg = Number(azimuth);
  if (deg > 0 && deg <= 360) return deg;
  const code = Number(antenna);
  return (code >= 700 && code < 800) || (code >= 925 && code < 1000) ? "all" : undefined;
}

/** The schedule table. Rows without a power or with an unknown site are counted, not kept. */
export function parseSchedule(
  text: string,
  sites: ReadonlyMap<string, HfccSite>,
  season?: TransmitterRecord["valid"],
): { records: TransmitterRecord[]; skipped: number } {
  const lines = text.split(/\r?\n/);
  const head = lines.find((l) => l.startsWith(";FREQ"));
  const rule = lines.find((l) => /^;-+\+-+\+/.test(l));
  if (!head || !rule) throw new Error("HFCC: no column header found, the format has changed");
  const cuts = [-1, ...Array.from(rule.matchAll(/\+/g), (m) => m.index), undefined];
  const cells = (l: string) => cuts.slice(0, -1).map((c, i) => l.slice(c! + 1, cuts[i + 1]).trim());
  const names = cells(head).map((n) => n.replace(/^;/, ""));
  const column = (name: string): number => {
    const i = names.indexOf(name);
    if (i < 0) throw new Error(`HFCC: no column ${name}, the format has changed`);
    return i;
  };
  const [freq, start, stop, loc, power, azimuth, antenna] = [
    "FREQ",
    "STRT",
    "STOP",
    "LOC",
    "POWR",
    "AZIMUTH",
    "ANT",
  ].map(column);
  const days = names.indexOf("DAYS");
  const first = names.indexOf("FDATE");
  const last = names.indexOf("TDATE");

  const records: TransmitterRecord[] = [];
  let skipped = 0;
  for (const line of lines) {
    if (!/^\s*\d/.test(line)) continue;
    const c = cells(line);
    const site = sites.get(c[loc]);
    const powerKw = Number(c[power]);
    if (!site || !(powerKw > 0)) {
      skipped++;
      continue;
    }
    const beam = beamOf(c[azimuth], c[antenna]);
    const mask = weekdays(c[days] ?? "");
    const from = iso(c[first] ?? "");
    const to = iso(c[last] ?? "");
    const limited = from && to && (!season || from > season.from || to < season.to);
    records.push({
      khz: Number(c[freq]),
      startUtc: minutes(c[start]) % 1440,
      endUtc: minutes(c[stop]) || 1440,
      ...(mask && mask !== 127 ? { utcWeekdays: mask } : {}),
      ...(limited ? { valid: { from, to } } : {}),
      ...site,
      powerKw,
      ...(beam === undefined ? {} : { beam }),
    });
  }
  return { records, skipped };
}
