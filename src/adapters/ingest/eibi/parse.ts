// Pure parsers for the EiBi CSV schedule and README code tables.
import type { Site } from "../../../domain/types.ts";

/** One line of the EiBi CSV, as written (EiBi codes and day rules still raw). */
export interface EibiRow {
  readonly khz: number;
  /** Minutes after 00:00 UTC, 0..1439. */
  readonly startUtc: number;
  /** Minutes after 00:00 UTC, 1..1440. */
  readonly endUtc: number;
  /** Raw days field ("", "Mo-Fr", "1245", "irr", "alt", "1.Sa", ...). */
  readonly days: string;
  readonly country: string;
  readonly station: string;
  readonly language: string;
  readonly target: string;
  /** Raw transmitter-site remark ("b", "/RUS-s", "/UZB", ""). */
  readonly siteRemark: string;
  readonly siteKey?: string;
  readonly siteGuessed?: boolean;
  /** EiBi persistence code (entry #9); 90 and up also flags a utility station. */
  readonly persistence: number;
  /** MMDD, only meaningful for persistence 6. */
  readonly validFrom?: string;
  readonly validTo?: string;
  /** "MMYY" from the [brackets] in entry #11. */
  readonly lastHeard?: string;
}

export interface Codes {
  readonly languages: Readonly<Record<string, string>>;
  readonly countries: Readonly<Record<string, string>>;
  readonly targets: Readonly<Record<string, string>>;
}

// ---------------------------------------------------------------- coordinates

const COORD_RE =
  /(\d{1,2})([NS])(\d{1,2})(?:'(\d{1,2})(?:"|'')?)?\s*-\s*(\d{1,3})([EW])(\d{1,2})(?:'(\d{1,2})(?:"|'')?)?/;

function fromMatch(m: RegExpMatchArray): { lat: number; lon: number } {
  const lat =
    (Number(m[1]) + Number(m[3]) / 60 + Number(m[4] ?? 0) / 3600) * (m[2] === "S" ? -1 : 1);
  const lon =
    (Number(m[5]) + Number(m[7]) / 60 + Number(m[8] ?? 0) / 3600) * (m[6] === "W" ? -1 : 1);
  return { lat: Math.round(lat * 1e4) / 1e4, lon: Math.round(lon * 1e4) / 1e4 };
}

/** Parses "34N32-69E20" or "26S07'40\"-28E12'20\"" (first coordinate in the string). */
export function parseCoord(s: string): { lat: number; lon: number } | undefined {
  const m = s.match(COORD_RE);
  if (!m) return undefined;
  const c = fromMatch(m);
  if (Math.abs(c.lat) > 90 || Math.abs(c.lon) > 180) return undefined;
  return c;
}

// ------------------------------------------------------------------------ CSV

function hhmm(s: string): number | undefined {
  if (!/^\d{4}$/.test(s)) return undefined;
  return Number(s.slice(0, 2)) * 60 + Number(s.slice(2));
}

/** EiBi writes start/stop as DDMM; the contract uses MMDD. */
function ddmmToMmdd(s: string): string | undefined {
  if (!/^\d{4}$/.test(s)) return undefined;
  return s.slice(2) + s.slice(0, 2);
}

/** Parses the whole sked-xNN.csv text (already decoded). siteKey is left unresolved. */
export function parseSkedCsv(text: string): EibiRow[] {
  const lines = text.split(/\r?\n/);
  const out: EibiRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line || !line.trim()) continue;
    const f = line.split(";");
    if (f.length < 9) continue;
    const khz = Number(f[0]);
    const tm = f[1].match(/^(\d{4})-(\d{4})$/);
    if (!Number.isFinite(khz) || !tm) continue;
    const startUtc = hhmm(tm[1]);
    let endUtc = hhmm(tm[2]);
    if (startUtc === undefined || endUtc === undefined || startUtc > 1439) continue;
    if (endUtc === 0) endUtc = 1440;
    // EiBi gives all-day services as 0000-2400. An identical non-midnight
    // start and end provides no usable interval.
    if (startUtc === endUtc) continue;
    const persistence = Number(f[8]);
    const p10 = f[9] ?? "";
    const p11 = f[10] ?? "";
    const heard = (p10 + p11).match(/\[(\d{4})\]/);
    const b: { -readonly [K in keyof EibiRow]: EibiRow[K] } = {
      khz,
      startUtc,
      endUtc,
      days: f[2].trim(),
      country: f[3].trim(),
      station: f[4].trim(),
      language: f[5].trim(),
      target: f[6].trim(),
      siteRemark: f[7].trim(),
      persistence: Number.isFinite(persistence) ? persistence : 1,
    };
    if (b.persistence % 90 === 6) {
      const from = ddmmToMmdd(p10.trim());
      const to = ddmmToMmdd(p11.trim());
      if (from && to) {
        b.validFrom = from;
        b.validTo = to;
      }
    }
    if (heard) b.lastHeard = heard[1];
    out.push(b);
  }
  return out;
}

// --------------------------------------------------------------------- README

const KEY_RE = /^([A-Za-z0-9]{1,3})-(?=\S)/;

function stripExcept(s: string): string {
  return s.replace(/\s*except:?\s*$/i, "").trim();
}

function cleanName(s: string): string {
  return s
    .replace(COORD_RE, "")
    .replace(/\s+and\s*$/i, "")
    .replace(/[\s,;]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Parses language / country / target codes and the transmitter-site table. */
export function parseReadme(text: string): { sites: Record<string, Site>; codes: Codes } {
  const lines = text.split(/\r?\n/);
  const find = (re: RegExp, from = 0): number => {
    for (let i = from; i < lines.length; i++) if (re.test(lines[i])) return i;
    return -1;
  };
  const iLang = find(/^\s+I\)\s+Language codes\.\s*$/, 158);
  const iCountry = find(/^\s+II\)\s+Country codes\.\s*$/, iLang);
  const iTarget = find(/^\s+III\)\s+Target-area codes\.\s*$/, iCountry);
  const iSite = find(/^\s+IV\)\s+Transmitter site codes\.\s*$/, iTarget);

  const languages: Record<string, string> = {};
  for (let i = iLang + 1; i < iCountry; i++) {
    const m = lines[i].match(/^ {3}(-?[A-Z0-9]{1,4})\s{2,}(\S.*?)\s*(?:\[[a-z]{3}\])?\s*$/);
    if (m) languages[m[1]] = m[2];
  }
  const countries: Record<string, string> = {};
  for (let i = iCountry + 1; i < iTarget; i++) {
    const m = lines[i].match(/^ {3}([A-Z*]{1,4})\s{2,}(\S.*?)\s*$/);
    if (m) countries[m[1]] = m[2].replace(/\s*\*$/, "");
  }
  const targets: Record<string, string> = {};
  for (let i = iTarget + 1; i < iSite; i++) {
    const m = lines[i].match(/^ {3}(\S+)\s+-\s+(\S.*?)\s*$/);
    if (m) targets[m[1]] = m[2];
  }

  const sites: Record<string, Site> = {};
  let current = "";
  for (let i = iSite + 1; i < lines.length; i++) {
    const line = lines[i];
    let rest: string | undefined;
    let isCountryLine = false;
    let m = line.match(/^ {3}([A-Z*]{1,4}):\s+(\S.*)$/);
    if (m) {
      current = m[1];
      rest = m[2];
      isCountryLine = true;
    } else if (current && (m = line.match(/^ {5,9}(?! )(\S.*)$/)) && KEY_RE.test(m[1])) {
      rest = m[1];
    } else continue;

    rest = stripExcept(rest);
    let key = current;
    let body = rest;
    const km = rest.match(KEY_RE);
    // On a country line a "xx-" prefix is a site code only when it is not a hyphenated
    // name ("Abu-Dhabi"): require the part before the dash to be lowercase/digits or
    // a short capital code followed by a capitalised or space-separated name.
    if (km && (!isCountryLine || /^[a-z0-9]{1,2}$|^[A-Z][0-9]?$/.test(km[1]))) {
      key = `${current}-${km[1]}`;
      body = rest.slice(km[0].length);
    }
    const c = parseCoord(body);
    if (!c) continue;
    if (sites[key]) continue;
    sites[key] = {
      key,
      country: current,
      name: cleanName(body) || current,
      lat: c.lat,
      lon: c.lon,
    };
  }

  return { sites, codes: { languages, countries, targets } };
}

// ------------------------------------------------------------ site resolution

function centroid(list: Site[]): { lat: number; lon: number } {
  let x = 0;
  let y = 0;
  let z = 0;
  for (const s of list) {
    const la = (s.lat * Math.PI) / 180;
    const lo = (s.lon * Math.PI) / 180;
    x += Math.cos(la) * Math.cos(lo);
    y += Math.cos(la) * Math.sin(lo);
    z += Math.sin(la);
  }
  const lon = Math.atan2(y, x);
  const lat = Math.atan2(z, Math.hypot(x, y));
  return {
    lat: Math.round(((lat * 180) / Math.PI) * 1e4) / 1e4,
    lon: Math.round(((lon * 180) / Math.PI) * 1e4) / 1e4,
  };
}

/**
 * Fills siteKey/siteGuessed. Synthetic centroid sites ("CHN*") are ADDED to the
 * `sites` object you pass in (it is mutated), so persist it afterwards.
 */
export function resolveSites(broadcasts: EibiRow[], sites: Record<string, Site>): EibiRow[] {
  const byCountry = new Map<string, Site[]>();
  for (const s of Object.values(sites)) {
    if (s.key.endsWith("*")) continue;
    let l = byCountry.get(s.country);
    if (!l) byCountry.set(s.country, (l = []));
    l.push(s);
  }
  const fallback = (country: string): string | undefined => {
    if (sites[country]) return country;
    const syn = `${country}*`;
    if (sites[syn]) return syn;
    const list = byCountry.get(country);
    if (!list?.length) return undefined;
    const c = centroid(list);
    sites[syn] = {
      key: syn,
      country,
      name: `${country} (centroid of known sites)`,
      lat: c.lat,
      lon: c.lon,
    };
    return syn;
  };

  return broadcasts.map((b) => {
    const remark = b.siteRemark.split(/\s+/)[0] ?? "";
    let explicit: string | undefined;
    let host = b.country;
    const hm = remark.match(/^\/([A-Z*]{1,4})(?:-([A-Za-z0-9]+))?/);
    if (hm) {
      host = hm[1];
      explicit = hm[2] ? `${hm[1]}-${hm[2]}` : hm[1];
    } else {
      const lm = remark.match(/^-?([A-Za-z0-9]{1,3})$/);
      if (lm) explicit = `${b.country}-${lm[1]}`;
    }
    if (explicit && sites[explicit]) return { ...b, siteKey: explicit };
    const key = fallback(host);
    if (!key) return b;
    return { ...b, siteKey: key, siteGuessed: true };
  });
}
