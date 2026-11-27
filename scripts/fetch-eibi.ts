// Downloads the EiBi schedule + README, parses them and writes docs/public/data/eibi.json.
// Usage: node scripts/fetch-eibi.ts [--offline] [--season B26] [--force]
//
// Without --season the season is worked out from today's date (A = summer from the
// last Sunday of March, B = winter from the last Sunday of October). EiBi publishes a
// new season's file around the switch, so when it is not there yet the previous
// season is used. The JSON is only rewritten when the raw files changed (a hash of
// both is kept in the JSON), so a scheduled run with nothing new leaves no diff.
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  parseReadme,
  parseSkedCsv,
  resolveSites,
} from "../.vitepress/theme/tools/evening/core/eibi-parse.ts";
import type { EibiDataset, Site } from "../.vitepress/theme/tools/evening/core/types.ts";
import { previousSeason, seasonFor } from "./season.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const offline = args.includes("--offline");
const force = args.includes("--force");
const si = args.indexOf("--season");
const requested = si >= 0 ? args[si + 1]?.toUpperCase() : undefined;
const base = "http://www.eibispace.de/dx";
const rawDir = join(root, "data", "raw");
const readmePath = join(rawDir, "README.TXT");
const outPath = join(root, "docs", "public", "data", "eibi.json");
const csvName = (code: string): string => `sked-${code.toLowerCase()}.csv`;

async function download(url: string, path: string): Promise<boolean> {
  const res = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (res.status === 404) return false;
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  await writeFile(path, new Uint8Array(await res.arrayBuffer()));
  console.log(`downloaded ${url}`);
  return true;
}

// The season to use: the one asked for, else today's, else the one before it.
const candidates = requested ? [requested] : [seasonFor(new Date())];
if (!requested) candidates.push(previousSeason(candidates[0]));

await mkdir(rawDir, { recursive: true });
let season: string | undefined;
for (const code of candidates) {
  const path = join(rawDir, csvName(code));
  const found = offline ? existsSync(path) : await download(`${base}/${csvName(code)}`, path);
  if (found) {
    season = code;
    break;
  }
  console.log(`${csvName(code)} ${offline ? "not in data/raw" : "not published yet"}`);
}
if (!season) {
  console.error(`No schedule found for ${candidates.join(" or ")}.`);
  process.exit(1);
}
if (!offline && !(await download(`${base}/README.TXT`, readmePath))) {
  throw new Error("README.TXT not found on eibispace.de");
}
const csvPath = join(rawDir, csvName(season));
const csvBytes = await readFile(csvPath);
const readmeBytes = await readFile(readmePath);
const sourceHash = createHash("sha256").update(csvBytes).update(readmeBytes).digest("hex");

if (!force && existsSync(outPath)) {
  try {
    const previous = JSON.parse(await readFile(outPath, "utf8")) as Partial<EibiDataset>;
    if (previous.season === season && previous.sourceHash === sourceHash) {
      console.log(`season ${season}: unchanged since ${previous.fetched}; eibi.json left as is.`);
      process.exit(0);
    }
  } catch {
    // An unreadable JSON is simply rebuilt.
  }
}

const dec = new TextDecoder("latin1");
const csv = dec.decode(csvBytes);
const readme = dec.decode(readmeBytes);

const parsed = parseSkedCsv(csv);
const { sites, codes } = parseReadme(readme);
const resolved = resolveSites(parsed, sites)
  .filter((b) => b.persistence !== 8)
  // Ids are renumbered so the loader can regenerate them from the array index.
  .map((b, i) => ({ ...b, id: String(i) }));

const usedSites: Record<string, Site> = {};
const usedLang = new Set<string>();
const usedCountry = new Set<string>();
const usedTarget = new Set<string>();
let exact = 0;
let guessed = 0;
let unknown = 0;
for (const b of resolved) {
  if (b.siteKey) {
    usedSites[b.siteKey] = sites[b.siteKey];
    if (b.siteGuessed) guessed++;
    else exact++;
  } else unknown++;
  usedLang.add(b.language);
  usedCountry.add(b.country);
  usedCountry.add(b.siteRemark.match(/^\/([A-Z*]{1,4})/)?.[1] ?? "");
  usedTarget.add(b.target);
}
for (const s of Object.values(usedSites)) usedCountry.add(s.country);
const pick = (m: Readonly<Record<string, string>>, used: Set<string>): Record<string, string> =>
  Object.fromEntries(Object.entries(m).filter(([k]) => used.has(k)));

const dataset: EibiDataset = {
  season,
  fetched: new Date().toISOString(),
  sourceUrl: `${base}/${csvName(season)}`,
  sourceHash,
  broadcasts: resolved,
  sites: usedSites,
  codes: {
    languages: pick(codes.languages, usedLang),
    countries: pick(codes.countries, usedCountry),
    targets: pick(codes.targets, usedTarget),
  },
};
await mkdir(dirname(outPath), { recursive: true });
// Sparse encoding: "id" and empty-string fields are omitted; loadDataset() restores them.
const sparse = JSON.stringify(dataset, (key, value) =>
  value === "" && key !== "" ? undefined : value,
).replace(/\{"id":"\d+",/g, "{");
await writeFile(outPath, sparse);
const size = (await stat(outPath)).size;
console.log(
  `season ${season}: ${parsed.length} CSV rows, ${resolved.length} kept (persistence 8 dropped)\n` +
    `sites: ${exact} explicit, ${guessed} guessed, ${unknown} unknown; ${Object.keys(usedSites).length} sites in output (${Object.keys(sites).length} parsed)\n` +
    `output ${outPath}: ${(size / 1024).toFixed(0)} KiB`,
);
