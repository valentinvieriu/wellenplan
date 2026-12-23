// Runs the schedule sources from wellenplan.ingest.ts and writes their normalized
// output plus a manifest to the data directory (docs/public/data by default).
// Usage: node scripts/ingest.ts [--offline] [--force]
//
//   --offline  no network: sources read their raw files from data/raw/ only
//   --force    rewrite every output even when nothing changed
//
// An output is rewritten only when its content changed (raw hash, adapter version
// or normalized JSON). `fetched` and `generated` in manifest.json move only then,
// so a scheduled run with nothing new leaves no git diff.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import config from "../wellenplan.ingest.ts";
import type { DataManifest, IngestIO } from "../src/ports/index.ts";
import { encodeSchedule, stringifyStored } from "../src/domain/schedule-codec.ts";
import { addPower } from "../src/domain/transmitters.ts";
import type { TransmitterRecord } from "../src/domain/types.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const offline = args.includes("--offline");
const force = args.includes("--force");
const outDir = join(root, config.outDir);
const rawDir = join(root, config.rawDir);
const manifestPath = join(outDir, "manifest.json");

const readText = async (path: string): Promise<string | undefined> => {
  try {
    return await readFile(path, "utf8");
  } catch {
    return undefined;
  }
};

function makeIO(): IngestIO {
  return {
    offline,
    fetch: (input, init) =>
      fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(60_000) }),
    async cached(name) {
      try {
        return new Uint8Array(await readFile(join(rawDir, name)));
      } catch {
        return undefined;
      }
    },
    async store(name, bytes) {
      await mkdir(rawDir, { recursive: true });
      await writeFile(join(rawDir, name), bytes);
    },
    log: (message) => console.log(message),
  };
}

let previous: Partial<DataManifest> = {};
try {
  previous = JSON.parse((await readText(manifestPath)) ?? "{}") as Partial<DataManifest>;
} catch {
  // An unreadable manifest is simply rebuilt.
}

await mkdir(outDir, { recursive: true });
const now = new Date().toISOString();
const entries: DataManifest["sources"][number][] = [];
let anyChanged = false;

// The transmitter registers come first: their powers go into the schedules.
const transmitters: TransmitterRecord[] = [];
for (const source of config.transmitters ?? []) {
  console.log(`[${source.id}]`);
  const { transmitters: records, rawHash, label } = await source.ingest(makeIO());
  transmitters.push(...records);
  const old = previous.sources?.find((s) => s.id === source.id);
  const changed = force || !old || old.rawHash !== rawHash || old.version !== source.version;
  if (changed) anyChanged = true;
  entries.push({
    id: source.id,
    kind: "transmitters",
    meta: source.meta,
    version: source.version,
    ...(label ? { label } : {}),
    rawHash,
    fetched: changed || !old ? now : old.fetched,
    count: records.length,
  });
}

for (const source of config.sources) {
  console.log(`[${source.id}]`);
  const { schedule: plain, rawHash, label } = await source.ingest(makeIO());
  const schedule = transmitters.length ? addPower(plain, transmitters) : plain;
  if (schedule.powerListed) {
    const sw = schedule.broadcasts.filter((b) => b.khz >= 1710);
    const known = sw.filter((b) => b.powerKw !== undefined || b.transmitterHours?.length).length;
    console.log(
      `  power available for some or all hours of ${known} of ${sw.length} shortwave broadcasts`,
    );
  }
  const file = `${source.id}.json`;
  const text = stringifyStored(encodeSchedule(source.id, schedule));
  const old = previous.sources?.find((s) => s.id === source.id);
  const changed =
    force ||
    !old ||
    old.rawHash !== rawHash ||
    old.version !== source.version ||
    (await readText(join(outDir, file))) !== text;
  if (changed) {
    await writeFile(join(outDir, file), text);
    anyChanged = true;
    console.log(
      `  wrote ${file}: ${schedule.broadcasts.length} broadcasts, ${(text.length / 1024).toFixed(0)} KiB`,
    );
  } else {
    console.log(`  unchanged since ${old.fetched}; ${file} left as is`);
  }
  entries.push({
    id: source.id,
    kind: "schedule",
    meta: source.meta,
    version: source.version,
    ...(label ? { label } : {}),
    rawHash,
    fetched: changed || !old ? now : old.fetched,
    file,
    count: schedule.broadcasts.length,
  });
}

for (const source of config.stations ?? []) {
  console.log(`[${source.id}]`);
  const { stations, rawHash, label } = await source.ingest(makeIO());
  const file = `${source.id}.json`;
  const text = JSON.stringify(stations);
  const old = previous.sources?.find((s) => s.id === source.id);
  const changed =
    force ||
    !old ||
    old.rawHash !== rawHash ||
    old.version !== source.version ||
    (await readText(join(outDir, file))) !== text;
  if (changed) {
    await writeFile(join(outDir, file), text);
    anyChanged = true;
    console.log(
      `  wrote ${file}: ${stations.length} stations, ${(text.length / 1024).toFixed(0)} KiB`,
    );
  } else {
    console.log(`  unchanged since ${old.fetched}; ${file} left as is`);
  }
  // The label may carry the fetch date; keep the old one while nothing changed.
  const keptLabel = changed || !old ? label : old.label;
  entries.push({
    id: source.id,
    kind: "stations",
    meta: source.meta,
    version: source.version,
    ...(keptLabel ? { label: keptLabel } : {}),
    rawHash,
    fetched: changed || !old ? now : old.fetched,
    file,
    count: stations.length,
  });
}

const manifest: DataManifest = {
  generated: anyChanged || !previous.generated ? now : previous.generated,
  sources: entries,
};
const manifestText = `${JSON.stringify(manifest, null, 2)}\n`;
if ((await readText(manifestPath)) !== manifestText) await writeFile(manifestPath, manifestText);
