// Read documentation facts out of a compiled ATS Mini (Berndt) firmware image. Research tool, not part of the site.
//
//   vp run firmware -- <image.bin | archive.zip> [--json] [--out data/raw/firmware] [--strings] [--compare other.bin]
//
// Where the images come from: the author publishes only compiled images, as zips linked in the
// download section of http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download
// (for example targetTinySA.zip, targetSEEK.zip). Download them yourself; this script never touches the network.
//
// What it does: parses the ESP32 image header and segment list, then reads constant data (strings, pointer
// tables, record tables) at addresses it finds by content, not by fixed offset. No code is disassembled or
// executed, and the binary is not copied anywhere. Every section states how it was located and how sure it is:
//   read      the bytes say it directly
//   inferred  deduced from adjacency, sizes or label shapes; plausible but not proven
//   uncertain a candidate only
// Default output is a text report on stdout. --json prints the same data as JSON; --out <dir> writes
// <name>.txt and <name>.json there (data/raw/firmware/ is git-ignored). --compare prints what differs between two builds.
// Never writes inside docs/ or src/.

import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { inflateRawSync } from "node:zlib";
import {
  addrToOffset,
  findBandTable,
  findEspImages,
  findLabelTable,
  findPairRuns,
  findPointerRuns,
  findPresetLists,
  isDataSegment,
  isSdkString,
  readZip,
  scanStrings,
  u32,
  type BandRecord,
  type PresetRecord,
  type Segment,
} from "./lib/esp-image.ts";

type Sure = "read" | "inferred" | "uncertain";
interface Entry {
  value: number;
  label: string;
}
interface PairTable {
  offset: number;
  kind: string;
  sure: Sure;
  how: string;
  entries: Entry[];
}

// ---- Analysis ------------------------------------------------------------------------------

const hex = (n: number) => "0x" + n.toString(16);
const isNumericLabel = (l: string) => /^\s*(AUT|\d[\d.]*'?|\.\d+)\s*$/.test(l);

/** Split a run of value/label records into logical tables (see the per-table `how`). */
function splitPairRun(offset: number, entries: Entry[]): PairTable[] {
  const out: PairTable[] = [];
  let i = 0;
  while (i < entries.length) {
    let j = i;
    const numeric = isNumericLabel(entries[i].label);
    while (j < entries.length && isNumericLabel(entries[j].label) === numeric) j++;
    const seg = entries.slice(i, j);
    const at = offset + 8 * i;
    if (!numeric) {
      out.push({
        offset: at,
        kind: "directory",
        sure: "inferred",
        entries: seg,
        how: "records of kHz and a name, text labels; looks like the built-in station directory (use inferred)",
      });
    } else if (Math.max(...seg.map((e) => e.value)) < 16) {
      // Bandwidth tables: the value is a chip bandwidth index, so a table holds each of 0..n-1 exactly once.
      // A table ends where a value repeats; it is cut back to the longest prefix that is a complete 0..n-1 set.
      for (let start = 0; start < seg.length;) {
        const seen = new Set<number>();
        let n = 0;
        for (let k = start; k < seg.length && !seen.has(seg[k].value); k++) {
          seen.add(seg[k].value);
          if (Math.max(...seen) === seen.size - 1) n = seen.size;
        }
        out.push({
          offset: at + 8 * start,
          kind: "bandwidth",
          sure: n ? "inferred" : "uncertain",
          entries: seg.slice(start, start + (n || 1)),
          how: "value = bandwidth index, label = width; table ends where an index repeats (which mode a table serves is inferred)",
        });
        start += n || 1;
      }
    } else if (
      seg.length >= 20 &&
      seg.every((e, k) => e.label.trim() === String(k + 1) || k >= 30)
    ) {
      out.push({
        offset: at,
        kind: "channels",
        sure: "inferred",
        entries: seg,
        how: "kHz and channel number 1..n in order (CB channels by the values; use inferred)",
      });
    } else {
      out.push({
        offset: at,
        kind: "steps",
        sure: "inferred",
        entries: seg,
        how: 'numeric value and label records. Tuning-step tables, read as one run. "/" marks where the value falls; a fall is a candidate table start, but one table may fall inside itself',
      });
    }
    i = j;
  }
  return out;
}

const MENU_ANCHOR = "VOLUME";
const OPTION_HINTS: [RegExp, string][] = [
  [/RTTY|WeFAX|SSTV/, "Decoder (inferred from the decoder names)"],
  [/Voltage|Percent|CpuTemp/, "Battery (inferred from the display names)"],
  [/^(FM|LSB|USB|AM)\s*$/, "Mode (inferred from the mode names)"],
];

function analyze(buf: Uint8Array, file: string) {
  const images = findEspImages(buf);
  const app = images.at(-1);
  if (!app) throw new Error("no ESP image found at 0x0 or 0x10000 (is this a firmware .bin?)");
  const segs: Segment[] = app.segments;
  const dataSegs = segs.filter(isDataSegment);

  // 1. Image
  let appDesc: Record<string, string> | undefined;
  for (const s of segs)
    for (let o = s.fileOffset; o + 144 <= s.fileOffset + s.length; o += 4)
      if (u32(buf, o) === 0xabcd5432 && !appDesc) {
        const f = (a: number, n: number) =>
          String.fromCharCode(...buf.subarray(o + a, o + a + n)).split("\0")[0];
        appDesc = {
          offset: hex(o),
          version: f(16, 32),
          project: f(48, 32),
          time: f(80, 16),
          date: f(96, 16),
          idf: f(112, 32),
        };
      }
  const pool = scanStrings(buf, dataSegs, 3).filter(
    (s) => !isSdkString(s.text) && /[A-Za-z0-9]{2}/.test(s.text) && !/^[<`|\\]/.test(s.text),
  );
  const ident = pool.filter(
    (s) =>
      /hjberndt|DUALCORE|MINI RADIO|Latest Firmware/i.test(s.text) ||
      /^[A-Z][a-z]{2} [ \d]\d \d{4}$/.test(s.text),
  );
  const image = {
    file: basename(file),
    bytes: buf.length,
    sha256: createHash("sha256").update(buf).digest("hex"),
    images: images.map((i) => ({ offset: i.offset, entry: i.entry, segments: i.segments })),
    appDesc,
    ident,
    identNote:
      "appDesc is the Arduino core's build info (not the radio firmware). Date-shaped strings in the data are probably the compile date of the firmware itself (inferred); the firmware has no version number string that was found.",
  };

  // 2. Bands
  const bandRecords = findBandTable(buf, segs);
  // 3. Labels
  const labelRecords = findLabelTable(buf, segs);

  // 4/5. Pointer runs
  const runs = findPointerRuns(buf, segs).map((r) => ({
    ...r,
    sdk: r.strings.filter(isSdkString).length / r.strings.length >= 0.3,
  }));
  const rest = runs.filter((r) => !r.sdk);
  const menuRun = rest.find((r) => r.strings.includes(MENU_ANCHOR));
  let menu: { offset: number; names: string[]; how: string; sure: Sure } | undefined;
  let ptyRun: { offset: number; names: string[] } | undefined;
  if (menuRun) {
    const k = menuRun.strings.indexOf(MENU_ANCHOR);
    menu = {
      offset: menuRun.offset + 4 * k,
      names: menuRun.strings.slice(k),
      sure: "inferred",
      how: `pointer run that continues from the string "${MENU_ANCHOR}" to the end of its run (the start is anchored on that name)`,
    };
    if (k > 0) ptyRun = { offset: menuRun.offset, names: menuRun.strings.slice(0, k) };
  }
  const optionRun =
    menuRun && rest.filter((r) => r.offset < menuRun.offset && r.strings.includes("Off")).at(-1);
  const optionGroups: { offset: number; values: string[]; menu: string }[] = [];
  if (optionRun) {
    let cur: string[] = [];
    let at = optionRun.offset;
    const flush = (end: number) => {
      if (!cur.length) return;
      const hints = OPTION_HINTS.filter(([re]) => cur.some((v) => re.test(v))).map(([, m]) => m);
      optionGroups.push({
        offset: at,
        values: cur,
        menu: hints.join(" and ") || "no menu item recognised",
      });
      cur = [];
      at = end;
    };
    optionRun.strings.forEach((s, i) => {
      if (s === "Off") flush(optionRun.offset + 4 * i);
      cur.push(s);
    });
    flush(0);
  }
  const beacons = (() => {
    for (const r of rest) {
      const n = r.strings.length / 2;
      if (
        Number.isInteger(n) &&
        r.strings.slice(n).every((c) => /^[0-9A-Z]{3,6}$/.test(c) && /\d/.test(c))
      )
        return {
          offset: r.offset,
          entries: r.strings.slice(0, n).map((place, i) => ({ place, call: r.strings[n + i] })),
        };
    }
    return undefined;
  })();
  const otherRuns = rest.filter(
    (r) => r !== menuRun && r !== optionRun && !(beacons && r.offset === beacons.offset),
  );

  // Value/label tables
  const pairTables = findPairRuns(buf, segs).flatMap((r) => splitPairRun(r.offset, r.pairs));
  const bandwidthTables = pairTables.filter((t) => t.kind === "bandwidth");
  const fm = bandwidthTables.find((t) => t.entries.some((e) => e.label === "AUT"));
  const others = bandwidthTables
    .filter((t) => t !== fm)
    .toSorted((a, b) => b.entries.length - a.entries.length);
  const am = others.find((t) => t.entries.length === 7); // the chip offers 7 AM and 6 SSB widths
  const ssb = others.find((t) => t.entries.length === 6);
  const bands = bandRecords.map((r) => {
    const look = (t?: PairTable) => t?.entries.find((e) => e.value === r.bandwidthIdx)?.label;
    // A name pointer may land inside a longer string (the linker shares string tails).
    const f = addrToOffset(segs, u32(buf, r.offset));
    let nameInside: string | undefined;
    if (f !== undefined && r.name && buf[f - 1] !== 0) {
      let a = f;
      while (a > 0 && buf[a - 1] !== 0) a--;
      nameInside = String.fromCharCode(...buf.subarray(a, f + r.name.length));
    }
    return {
      ...r,
      nameInside,
      bandwidth: r.type === 0 ? { FM: look(fm) } : { AM: look(am), SSB: look(ssb) },
    };
  });

  // 7. Presets
  const presetRuns = findPresetLists(buf, segs);

  // 6. Files and formats, in pool order
  const fileRe = /^\/[A-Za-z0-9_-]+\.(txt|bmp|idx|chk|bin|csv|log)$/;
  const files: { name: string; offset: number; next: string[] }[] = [];
  pool.forEach((s, i) => {
    if (!fileRe.test(s.text)) return;
    const next: string[] = [];
    for (let k = i + 1; k < pool.length && next.length < 40 && !fileRe.test(pool[k].text); k++)
      next.push(pool[k].text);
    files.push({ name: s.text, offset: s.offset, next });
  });
  const keyLists = [...pool.keys()]
    .filter((i) => pool[i].text === "menu" || pool[i].text === "menu ")
    .map((i) => {
      const keys: string[] = [];
      for (
        let k = i;
        k < pool.length && /^[a-zA-Z]+ ?$/.test(pool[k].text) && keys.length < 40;
        k++
      )
        keys.push(pool[k].text);
      return { offset: pool[i].offset, keys };
    });

  return {
    image,
    bands,
    bandRecords: bandRecords,
    labels: labelRecords,
    menu,
    ptyRun,
    optionGroups,
    optionRun: optionRun && { offset: optionRun.offset, values: optionRun.strings },
    beacons,
    otherRuns: otherRuns.map((r) => ({ offset: r.offset, strings: r.strings })),
    sdkRuns: runs.filter((r) => r.sdk).map((r) => ({ offset: r.offset, count: r.strings.length })),
    pairTables,
    presets: presetRuns[0] as PresetRecord[] | undefined,
    files,
    keyLists,
    strings: pool.map((s) => ({ offset: s.offset, text: s.text })),
    unrecoverable: [
      "Serial remote-control command characters: they are case labels in code, not data. Not recoverable without disassembly.",
      "Global scalar defaults (volume, backlight, timer ...): initialised variables in the data segment have no names and only code says which is which. Not recoverable without disassembly.",
      "Which step table a band's stepIdx selects: the mode that picks the table is decided in code. Where tables meet, their boundaries are inferred.",
    ],
  };
}
type Analysis = ReturnType<typeof analyze>;

// ---- Text report ---------------------------------------------------------------------------

const clip = (a: string[], n = 12) =>
  (a.length > n ? [...a.slice(0, n), `... (+${a.length - n} more)`] : a).join(" | ");
const ent = (e: Entry[], marks = false) =>
  e.map(
    (x, i) => `${marks && i && x.value < e[i - 1].value ? "/ " : ""}${x.value}:${x.label.trim()}`,
  );

function render(r: Analysis, withStrings: boolean): string {
  const L: string[] = [];
  const h = (t: string, sure?: Sure, how?: string) =>
    L.push("", `== ${t}${sure ? ` [${sure}]` : ""}`, ...(how ? [`   how: ${how}`] : []));
  const im = r.image;
  h("1. Image", "read");
  L.push(`file ${im.file}, ${im.bytes} bytes`, `sha256 ${im.sha256}`);
  for (const i of im.images) {
    L.push(`ESP image at ${hex(i.offset)}, entry ${hex(i.entry)}`);
    for (const s of i.segments)
      L.push(`  segment load ${hex(s.addr)}  length ${s.length}  file ${hex(s.fileOffset)}`);
  }
  L.push(
    im.appDesc
      ? `app description (ESP-IDF block): ${JSON.stringify(im.appDesc)}`
      : "app description block 0xABCD5432: not found",
  );
  L.push(
    ...im.ident.map((s) => `identification string ${hex(s.offset)}: ${JSON.stringify(s.text)}`),
    im.identNote,
  );

  h(
    "2. BAND presets",
    "read",
    "longest chain of 16-byte records (name pointer, type, lower, upper, default, stepIdx, bandwidthIdx) with readable names and sane numbers; FM is in 10 kHz units",
  );
  if (!r.bands.length) L.push("not found in this image");
  for (const b of r.bands)
    L.push(
      `${String(b.index).padStart(2)} ${(b.name ?? "(unreadable)").padEnd(5)} type ${b.type}  ${b.lower}-${b.upper}  def ${b.default}  stepIdx ${b.stepIdx}  bwIdx ${b.bandwidthIdx} -> ${JSON.stringify(b.bandwidth)}${b.nameInside ? `  (name is the tail of the string "${b.nameInside}")` : ""}  @${hex(b.offset)}`,
    );
  if (r.bands.length)
    L.push(
      "bandwidth resolution [inferred]: the index is the chip's bandwidth code; type 0 reads the FM table, others the AM and SSB tables (which table is which is inferred from sizes 7 and 6).",
    );

  const labs = r.labels.filter((x) => x.category < 3);
  const utils = r.labels.filter((x) => x.category >= 3);
  h(
    "3. Band labels and utility ranges",
    "read",
    "longest chain of 12-byte records (name pointer, lower, upper, category); categories 0-2 are broadcast/amateur/CB (meaning inferred), 3+ utility",
  );
  L.push(
    labs.map((x) => `${x.name} ${x.lower}-${x.upper} c${x.category}`).join(" | ") ||
      "not found in this image",
  );
  L.push(
    `utility: ${utils.map((x) => `${x.name} ${x.lower}-${x.upper} c${x.category}`).join(" | ") || "none"}`,
  );

  h("4. Menu", r.menu?.sure, r.menu?.how);
  if (r.menu)
    L.push(
      `${r.menu.names.length} items at ${hex(r.menu.offset)}: ${r.menu.names.map((n, i) => `${i + 1} ${n}`).join(", ")}`,
    );
  else L.push(`not found in this image (no run containing "${MENU_ANCHOR}")`);
  if (r.optionRun) {
    L.push(
      `option values: one pointer run of ${r.optionRun.values.length} at ${hex(r.optionRun.offset)} [read]: ${r.optionRun.values.join(", ")}`,
    );
    L.push(
      'grouping below splits before each "Off" [inferred]; menu association from the value names [inferred], the data does not link them:',
    );
    for (const g of r.optionGroups)
      L.push(`  ${hex(g.offset)} -> ${g.menu}: ${g.values.join(", ")}`);
  }
  if (r.ptyRun)
    L.push(
      `RDS programme types (${r.ptyRun.names.length}, before the menu in the same run) [inferred]: ${clip(r.ptyRun.names, 6)}`,
    );

  h("5. Other string tables (consecutive pointers to short strings)", "read");
  if (r.beacons)
    L.push(
      `beacon list at ${hex(r.beacons.offset)}, ${r.beacons.entries.length} entries (two equal halves: places, then call signs) [inferred]: ${r.beacons.entries.map((b) => `${b.call} ${b.place}`).join(", ")}`,
    );
  else L.push("NCDXF beacon list: not found in this image");
  for (const o of r.otherRuns)
    L.push(`${hex(o.offset)}  ${o.strings.length} strings: ${clip(o.strings, 10)}`);
  L.push(
    `(${r.sdkRuns.length} runs belong to the SDK and are hidden: ${r.sdkRuns.map((s) => `${hex(s.offset)}x${s.count}`).join(", ") || "none"})`,
  );

  h(
    "6. File names, formats and settings keys",
    "inferred",
    "a file name is followed in the string pool by the strings the code that uses it needs (formats, markers, keys); adjacency only",
  );
  for (const f of r.files)
    L.push(
      `${f.name} @${hex(f.offset)}: ${clip(
        f.next.map((s) => JSON.stringify(s)),
        8,
      )}`,
    );
  if (r.keyLists.length)
    L.push(
      "note: a name stored only as the tail of another string (for example 'greyscale' inside '/greyscale') is not found by the string scan, so the key lists below may be incomplete.",
    );
  for (const k of r.keyLists)
    L.push(`key list at ${hex(k.offset)} [read, role inferred]: ${k.keys.join(" ")}`);

  h("7. Value/label tables, preset list, what is not recoverable");
  for (const t of r.pairTables) {
    const v = t.entries.map((e) => e.value);
    L.push(
      `${hex(t.offset)} ${t.kind} [${t.sure}] ${t.entries.length} records, values ${Math.min(...v)}..${Math.max(...v)}: ${clip(ent(t.entries, t.kind === "steps"), t.kind === "directory" ? 6 : 30)}`,
      `   how: ${t.how}`,
    );
  }
  const dirs = r.pairTables.filter((t) => t.kind === "directory");
  if (dirs.length)
    L.push(
      `directory total ${dirs.reduce((n, t) => n + t.entries.length, 0)} records; the radio's Station menu most plausibly lists it (inferred, not shown by the data)`,
    );
  if (r.presets) {
    const p = r.presets;
    L.push(
      `preset list at ${hex(p[0].offset)}, ${p.length} records [read layout, use inferred]: u32 kHz, u16 mode, i16 BFO Hz. First record ${p[0].freq} kHz + ${p[0].bfo} Hz = ${(p[0].freq + p[0].bfo / 1000).toFixed(3)} kHz.`,
    );
    L.push(p.map((x) => `${x.freq}${x.bfo ? (x.bfo > 0 ? "+" : "") + x.bfo : ""}`).join(" "));
  } else L.push("preset list (frequency, mode, BFO): not found in this image");
  L.push(...r.unrecoverable.map((u) => `not recoverable: ${u}`));
  if (withStrings)
    L.push(
      "",
      "== All non-SDK strings",
      ...r.strings.map((s) => `${hex(s.offset)} ${JSON.stringify(s.text)}`),
    );
  return L.join("\n") + "\n";
}

// ---- Compare -------------------------------------------------------------------------------

const bandLine = (b: BandRecord) =>
  `${b.index} ${b.name} t${b.type} ${b.lower}-${b.upper} def${b.default} s${b.stepIdx} b${b.bandwidthIdx}`;

function lines(r: Analysis): Record<string, string[]> {
  return {
    segments: r.image.images.flatMap((i) =>
      i.segments.map((s) => `${i.offset === 0 ? "boot" : "app"} length ${s.length}`),
    ),
    identification: [
      ...r.image.ident.map((s) => s.text),
      ...Object.values(r.image.appDesc ?? {}).slice(1),
    ],
    bands: r.bandRecords.map(bandLine),
    labels: r.labels.map((x) => `${x.name} ${x.lower}-${x.upper} c${x.category}`),
    menu: r.menu?.names ?? [],
    optionValues: r.optionRun?.values ?? [],
    rdsTypes: r.ptyRun?.names ?? [],
    beacons: r.beacons?.entries.map((b) => `${b.call} ${b.place}`) ?? [],
    otherRuns: r.otherRuns.flatMap((o) => o.strings),
    tables: r.pairTables.flatMap((t) => t.entries.map((e) => `${t.kind} ${e.value}:${e.label}`)),
    presets: r.presets?.map((p) => `${p.freq} m${p.mode} ${p.bfo}`) ?? [],
    files: r.files.flatMap((f) => [f.name, ...f.next.map((n) => `${f.name} > ${n}`)]),
    strings: r.strings.map((s) => s.text),
  };
}

const bag = (x: string[]) =>
  x.reduce((m, s) => m.set(s, (m.get(s) ?? 0) + 1), new Map<string, number>());

function compare(a: Analysis, b: Analysis): string {
  const A = lines(a);
  const B = lines(b);
  const out = [
    `compare: A = ${a.image.file} (${a.image.sha256.slice(0, 8)}), B = ${b.image.file} (${b.image.sha256.slice(0, 8)})`,
  ];
  for (const k of Object.keys(A)) {
    const ma = bag(A[k]);
    const mb = bag(B[k]);
    const gone = [...ma].filter(([s, n]) => n > (mb.get(s) ?? 0)).map(([s]) => s);
    const added = [...mb].filter(([s, n]) => n > (ma.get(s) ?? 0)).map(([s]) => s);
    out.push(
      `${k}: A ${A[k].length}, B ${B[k].length}, ${gone.length || added.length ? "DIFFERS" : "same"}`,
    );
    if (gone.length)
      out.push(
        `   only in A: ${clip(
          gone.map((s) => JSON.stringify(s)),
          25,
        )}`,
      );
    if (added.length)
      out.push(
        `   only in B: ${clip(
          added.map((s) => JSON.stringify(s)),
          25,
        )}`,
      );
  }
  return out.join("\n") + "\n";
}

// ---- CLI -----------------------------------------------------------------------------------

async function load(path: string): Promise<Uint8Array> {
  const raw = await readFile(path);
  if (extname(path).toLowerCase() !== ".zip") return raw;
  const bins = readZip(raw, (d) => inflateRawSync(d)).filter((e) =>
    e.name.toLowerCase().endsWith(".bin"),
  );
  if (bins.length !== 1)
    throw new Error(`${path}: expected exactly one .bin in the zip, found ${bins.length}`);
  return bins[0].data;
}

function parseArgs(argv: string[]) {
  const o: { path?: string; json?: boolean; out?: string; compare?: string; strings?: boolean } =
    {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--") continue; // separator passed through by `vp run`
    else if (a === "--json") o.json = true;
    else if (a === "--strings") o.strings = true;
    else if (a === "--out") o.out = argv[++i];
    else if (a === "--compare") o.compare = argv[++i];
    else if (!a.startsWith("--") && !o.path) o.path = a;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return o;
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (!o.path) {
    console.log(
      "Usage: vp run firmware -- <image.bin | archive.zip> [--json] [--out data/raw/firmware] [--strings] [--compare other.bin|zip]",
    );
    return;
  }
  const a = analyze(await load(o.path), o.path);
  if (o.compare) {
    console.log(compare(a, analyze(await load(o.compare), o.compare)));
    return;
  }
  const text = render(a, !!o.strings);
  if (o.out) {
    await mkdir(o.out, { recursive: true });
    const stem = basename(o.path).replace(/\.[^.]+$/, "");
    await writeFile(join(o.out, `${stem}.txt`), text);
    await writeFile(join(o.out, `${stem}.json`), JSON.stringify(a, null, 1) + "\n");
    console.error(`wrote ${join(o.out, stem)}.txt and .json`);
  }
  console.log(o.json ? JSON.stringify(a, null, 1) : text);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
