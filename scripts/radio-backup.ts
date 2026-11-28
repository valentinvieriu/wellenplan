// Back up a mounted radio's USB drive into radio-backups/<receiver>/<date>/.
//
//   vp run backup -- "/Volumes/ATS MINI" [--receiver ats-mini-berndt] [--label note]
//   vp run backup                      (no path: list snapshots)
//
// Which files to copy comes from the configured receiver profile
// (wellenplan.config.ts, receiver.backup.files). Never writes outside radio-backups/.

import { createHash } from "node:crypto";
import { copyFile, mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import config from "../wellenplan.config.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const OUT = join(ROOT, "radio-backups");

interface FileEntry {
  name: string;
  bytes: number;
  sha256: string;
  mtime: string;
}
interface Manifest {
  receiver: string;
  created: string;
  source: string;
  label?: string;
  files: FileEntry[];
}

function parseArgs(argv: string[]) {
  const o: { path?: string; receiver?: string; label?: string } = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--") continue; // separator passed through by `vp run`
    else if (a === "--receiver") o.receiver = argv[++i];
    else if (a === "--label") o.label = argv[++i];
    else if (a.startsWith("--receiver=")) o.receiver = a.slice(11);
    else if (a.startsWith("--label=")) o.label = a.slice(8);
    else if (!a.startsWith("--") && !o.path) o.path = a;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return o;
}

const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");

/** Convert a simple glob (* and ?) to a case-insensitive regex. */
function globRe(g: string): RegExp {
  const esc = g
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*")
    .replace(/\?/g, ".");
  return new RegExp(`^${esc}$`, "i");
}

async function readManifest(dir: string): Promise<Manifest | undefined> {
  try {
    return JSON.parse(await readFile(join(dir, "manifest.json"), "utf8")) as Manifest;
  } catch {
    return undefined;
  }
}

async function snapshots(
  receiverId: string,
): Promise<{ name: string; dir: string; m: Manifest }[]> {
  const base = join(OUT, receiverId);
  let names: string[] = [];
  try {
    names = await readdir(base);
  } catch {
    return [];
  }
  const out = [];
  for (const name of names.sort()) {
    const m = await readManifest(join(base, name));
    if (m) out.push({ name, dir: join(base, name), m });
  }
  return out;
}

const key = (m: Manifest) =>
  m.files
    .map((f) => `${f.name}:${f.sha256}`)
    .sort()
    .join("\n");

function diff(prev: Manifest, next: FileEntry[]) {
  const p = new Map(prev.files.map((f) => [f.name, f]));
  const n = new Map(next.map((f) => [f.name, f]));
  return {
    added: [...n.keys()].filter((k) => !p.has(k)),
    removed: [...p.keys()].filter((k) => !n.has(k)),
    changed: [...n.keys()].filter((k) => p.has(k) && p.get(k)!.sha256 !== n.get(k)!.sha256),
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const receiver = config.receiver;
  if (args.receiver && args.receiver !== receiver.id)
    throw new Error(
      `wellenplan.config.ts uses receiver "${receiver.id}", not "${args.receiver}". Change the config or omit --receiver.`,
    );
  const snaps = await snapshots(receiver.id);

  if (!args.path) {
    if (snaps.length === 0) console.log(`No snapshots for ${receiver.id} in radio-backups/.`);
    for (const s of snaps)
      console.log(
        `${receiver.id}/${s.name}  ${s.m.files.length} files${s.m.label ? `  (${s.m.label})` : ""}`,
      );
    console.log("\nBack up: vp run backup -- <path-to-mounted-radio> [--label note]");
    if (receiver.backup?.note) console.log(receiver.backup.note);
    return;
  }

  if (!receiver.backup) throw new Error(`Receiver ${receiver.id} defines no backup files.`);
  const source = resolve(args.path);
  if (!(await stat(source).catch(() => undefined))?.isDirectory())
    throw new Error(`Not a directory: ${source}`);

  const res = receiver.backup.files.map(globRe);
  const entries = (await readdir(source, { withFileTypes: true })).filter(
    (e) => e.isFile() && !e.name.startsWith("._") && res.some((r) => r.test(e.name)),
  );
  if (entries.length === 0) {
    console.error(`No matching files in ${source}. Is the radio mounted as a USB drive?`);
    if (receiver.backup.note) console.error(receiver.backup.note);
    process.exitCode = 1;
    return;
  }

  const files: FileEntry[] = [];
  const buffers = new Map<string, Buffer>();
  for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const p = join(source, e.name);
    const [buf, st] = [await readFile(p), await stat(p)];
    buffers.set(e.name, buf);
    files.push({
      name: e.name,
      bytes: buf.length,
      sha256: sha(buf),
      mtime: st.mtime.toISOString(),
    });
  }

  const latest = snaps.at(-1);
  if (
    latest &&
    key(latest.m) ===
      files
        .map((f) => `${f.name}:${f.sha256}`)
        .sort()
        .join("\n")
  ) {
    console.log(`unchanged since ${receiver.id}/${latest.name}`);
    return;
  }

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const day = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  let name = day;
  if (snaps.some((s) => s.name === day))
    name = `${day}-${pad(now.getHours())}${pad(now.getMinutes())}`;
  const dir = join(OUT, receiver.id, name);
  if (snaps.some((s) => s.name === name))
    throw new Error(`Snapshot ${name} already exists; try again in a minute.`);

  await mkdir(dir, { recursive: true });
  for (const f of files) await copyFile(join(source, f.name), join(dir, basename(f.name)));
  const manifest: Manifest = {
    receiver: receiver.id,
    created: now.toISOString(),
    source,
    ...(args.label ? { label: args.label } : {}),
    files,
  };
  await writeFile(join(dir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

  console.log(`Saved ${files.length} files to radio-backups/${receiver.id}/${name}`);
  if (latest) {
    const d = diff(latest.m, files);
    console.log(
      `vs ${latest.name}: ${d.added.length} added, ${d.removed.length} removed, ${d.changed.length} changed`,
    );
    for (const [k, v] of Object.entries(d)) if (v.length) console.log(`  ${k}: ${v.join(", ")}`);
  } else console.log("First snapshot.");
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
});
