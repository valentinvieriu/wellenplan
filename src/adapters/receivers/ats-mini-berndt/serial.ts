// The radio's USB serial commands, as measured on a V4 unit (build Nov 19 2026)
// or read from its firmware. Pure: what to send and how to read the reply. The
// page does the talking (src/app/radio-link.ts over Web Serial). Besides status,
// tuning and the screen it offers the memories (`4` and the `9999` import), the
// listener's station directory (user.txt), the settings (setting.txt) and the
// drive (`dir`). Files go to the drive with `copy`, line by line.
// Docs: docs/receivers/ats-mini-berndt/remote-control.md.

import type {
  LinkCommand,
  LinkDrive,
  LinkMemories,
  LinkReply,
  LinkReplyEnd,
  LinkSettings,
  LinkStationList,
  LinkStations,
  LinkStatus,
  LinkWrite,
  MemoryEntry,
  ReceiverLink,
  StationEntry,
} from "../../../ports/index.ts";
import type { ImportedStation, Mode } from "../../../domain/types.ts";
import { etmTxt } from "./etm-import.ts";
import { memFields, type MemBandRule } from "./export.ts";
import { shortLabel } from "./labels.ts";
import { berndtSettingFields, parseSettings, settingProblem, settingsText } from "./settings.ts";

/**
 * The firmware takes the next command 5 s after it has finished the last one
 * (a constant in the image; measured: 5.5 s after a reply was answered, 4.7 s
 * was not). The rest is room for a command that keeps the radio busy after its
 * reply, such as a band change.
 */
const QUIET_MS = 6500;
/**
 * `copy` handles about one line per 0.25 s and its input buffer is small
 * (measured), so a file goes out one line every 0.35 s.
 */
const COPY_LINE_MS = 350;
/** The memory import takes about 0.4 s per record (measured), so one every 0.45 s. */
const MEMORY_LINE_MS = 450;
/** `V63` and above are ignored by the firmware. */
const MAX_VOLUME = 62;
const DONE = "Done.";
const MODES: readonly string[] = ["AM", "FM", "USB", "LSB"];
const isMode = (value: string): value is Mode => MODES.includes(value);

const MEMORY_SLOTS = 64;
/** The radio marks a free memory slot with this frequency, in mem.txt and in the `4` list. */
const FREE = 9999;
/** The memory codes of the modes, by position: 0 FM, 1 LSB, 2 USB, 3 AM. */
const MEMORY_MODES: readonly Mode[] = ["FM", "LSB", "USB", "AM"];

const STATIONS_HEADER = "9998";
const MAX_STATIONS = 1000;
const MAX_LABEL = 18;
const STATIONS_FROM_KHZ = 147;
const STATIONS_TO_KHZ = 30_000;

const pad2 = (n: number) => String(n).padStart(2, "0");
const pad5 = (n: number) => String(n).padStart(5, "0");

const query = <T>(
  send: string,
  end: LinkReplyEnd,
  parse: (reply: LinkReply) => T,
  timeoutMs?: number,
): LinkCommand<T> => ({ send, end, parse, ...(timeoutMs ? { timeoutMs } : {}) });

/** A command without a reply. Raw characters, no line ending. */
const act = (send: string): LinkCommand<void> => ({
  send,
  end: { kind: "none" },
  parse: () => undefined,
});

/** `type <file>`: the content, or `undefined` when the file is missing. */
const typeFile = <T>(name: string, read: (content: string | undefined) => T): LinkCommand<T> =>
  query(`type ${name}`, { kind: "marker", text: DONE }, ({ text }) => read(parseFile(text)));

/** Ten fields that start with two numbers. In FM the radio also sends RadioText lines on its own. */
const isStatusLine = (line: string) =>
  /^\d+,\d+,/.test(line.trim()) && line.split(",").length >= 10;

const number = (value: string) => (Number.isFinite(Number(value)) ? Number(value) : undefined);

/** A list reply: the text as sent, and the stations a parser finds in it. */
const listed =
  (stations: (text: string) => ImportedStation[]) =>
  ({ text }: LinkReply): LinkStations => ({ text, stations: stations(text) });
const scanList = listed((text) => etmTxt.parse(text));

/** "Sending takes about 12 s." for a block of `lines` sent `lineMs` apart, plus the radio's 5 s. */
const duration = (lines: number, lineMs: number) =>
  `Sending takes about ${Math.ceil((lines * lineMs) / 1000 + 5)} s.`;

/**
 * `400,6400,84,FM ,FM ,5,10,16,6,4.70`: build, frequency (FM in 10 kHz), an
 * unidentified value, band, mode, an index, volume, RSSI, SNR, battery volts.
 */
export function parseStatus(line: string): LinkStatus {
  const f = line.trim().split(",");
  const mode = (f[4] ?? "").trim();
  const raw = Number(f[1]);
  if (f.length < 10 || !isMode(mode) || !Number.isFinite(raw)) {
    throw new Error(`Not a status line: ${line.trim().slice(0, 60)}`);
  }
  return {
    khz: mode === "FM" ? raw * 10 : raw,
    mode,
    band: f[3].trim(),
    volume: number(f[6]),
    rssi: number(f[7]),
    snr: number(f[8]),
    batteryV: number(f[9]),
    firmware: f[0].trim(),
  };
}

/** ` 3955,Label` lines under a `9998` header: a station directory. The label may be empty. */
export function parseStations(text: string): ImportedStation[] {
  const out: ImportedStation[] = [];
  for (const line of text.split("\n")) {
    const m = /^\s*(\d+)\s*,(.*)$/.exec(line);
    if (m) out.push({ khz: +m[1], mode: "AM", label: m[2].trim() });
  }
  return out;
}

/** The reply to `type <file>`: the content, then `Done.`. A missing file says so instead. */
export function parseFile(text: string): string | undefined {
  if (/^Failed to open file/m.test(text)) return undefined;
  const end = text.lastIndexOf(DONE);
  return (end < 0 ? text : text.slice(0, end)).replace(/^\n+/, "").replace(/\n+$/, "\n");
}

/**
 * `slot,frequency,band,mode,bfo` records, as `4` sends them and mem.txt holds
 * them: `22,06000,19,3,0`. FM counts in 10 kHz. Free slots (frequency 9999)
 * and slots outside 1 to 64 are left out; a slot listed twice keeps its last record.
 */
export function parseMemories(text: string): MemoryEntry[] {
  const bySlot = new Map<number, MemoryEntry>();
  for (const line of text.split(/\r\n|\r|\n/)) {
    const m = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(-?\d+)\s*)?$/.exec(line);
    if (!m) continue;
    const [slot, freq, band, code, bfo] = [+m[1], +m[2], +m[3], +m[4], +(m[5] ?? 0)];
    const mode = MEMORY_MODES[code];
    if (freq === FREE || slot < 1 || slot > MEMORY_SLOTS || !mode) continue;
    bySlot.set(slot, { slot, khz: mode === "FM" ? freq * 10 : freq, mode, raw: { band, bfo } });
  }
  return [...bySlot.values()].toSorted((a, b) => a.slot - b.slot);
}

const megabytes = (value: string) => Math.round(Number(value) * 1024 * 1024);

/**
 * The reply to `dir`: one line per file with `Size: <bytes>`, then the total
 * and free space in MB. The exact shape of a file line was not seen, so any
 * line with a name before `Size:` counts.
 */
export function parseDrive(text: string): LinkDrive {
  const files: { name: string; bytes: number }[] = [];
  let totalBytes: number | undefined;
  let freeBytes: number | undefined;
  for (const line of text.split(/\r\n|\r|\n/)) {
    const space = /^\s*(Total|Free)\s+Space:\s*(\d+(?:\.\d+)?)\s*MB/i.exec(line);
    if (space) {
      if (space[1].toLowerCase() === "total") totalBytes = megabytes(space[2]);
      else freeBytes = megabytes(space[2]);
      continue;
    }
    const file = /^\s*(?:(?:FILE|NAME)\s*:\s*)?(.*?)[\s-]*Size:\s*(\d+)/i.exec(line);
    if (!file) continue;
    const name = file[1].replace(/^\/+/, "").trim();
    if (name) files.push({ name, bytes: Number(file[2]) });
  }
  return {
    files,
    ...(totalBytes === undefined ? {} : { totalBytes }),
    ...(freeBytes === undefined ? {} : { freeBytes }),
  };
}

const validSlot = (entry: Pick<MemoryEntry, "slot">) =>
  Number.isInteger(entry.slot) && entry.slot >= 1 && entry.slot <= MEMORY_SLOTS;

/** The record that frees a slot, as measured. */
const freeRecord = (slot: number) => `${pad2(slot)},${pad5(FREE)},19,3,0`;

/** Why the radio cannot store this memory, if it cannot. */
function memoryProblem({ khz, mode }: Pick<MemoryEntry, "khz" | "mode">): string | undefined {
  if (!Number.isFinite(khz)) return "The frequency is not a number.";
  if (mode === "FM") {
    if (khz < 64_000 || khz > 108_000) return "FM runs from 64 to 108 MHz.";
    if (Math.round(khz / 10) === FREE) {
      return "The radio marks a free slot with 9999, so it cannot store 99.99 MHz.";
    }
    return undefined;
  }
  if (khz < 150 || khz > 30_000) return "AM and SSB run from 150 to 30000 kHz.";
  if (Math.round(khz) === FREE) {
    return "The radio marks a free slot with 9999, so it cannot store 9999 kHz.";
  }
  return undefined;
}

const stationEntries = (text: string): StationEntry[] =>
  parseStations(text).map((s) => ({ khz: s.khz, label: s.label ?? "" }));

const readSettings = (name: string) =>
  typeFile(name, (content) => (content === undefined ? undefined : parseSettings(content)));

/** The lines `copy` closes with, after it has re-read user.txt. */
const COPY_CLOSING = /user stations ready\.|no user stations|No 9998 found/;
const COPY_COUNT = /(\d+) entries found\./;

/**
 * Writes a file to the radio's drive: `copy <name>`, then the lines. The radio
 * echoes each line, closes the file 5 s after the last one and reports the
 * count, then re-reads user.txt and says what it found.
 */
function copyFile(
  name: string,
  lines: readonly string[],
  check?: (text: string) => void,
): LinkCommand<void> {
  let countedAt: number | undefined;
  return {
    send: `copy ${name}\n${lines.map((line) => `${line}\n`).join("")}`,
    lineMs: COPY_LINE_MS,
    end: {
      kind: "seen",
      done(text) {
        const at = text.search(COPY_COUNT);
        if (at < 0) {
          countedAt = undefined;
          return false;
        }
        if (COPY_CLOSING.test(text.slice(at))) return true;
        // Should the closing line not come, the count is enough after 2 s.
        countedAt ??= Date.now();
        return Date.now() - countedAt >= 2000;
      },
    },
    timeoutMs: 15_000,
    parse({ text }) {
      const count = COPY_COUNT.exec(text);
      if (!count) throw new Error(`The radio did not confirm ${name}.`);
      if (Number(count[1]) !== lines.length) {
        throw new Error(
          `The radio stored ${count[1]} of ${lines.length} lines. Is its drive full?`,
        );
      }
      check?.(text);
    },
  };
}

export function berndtLink(rule: MemBandRule): ReceiverLink {
  const allBand = rule.presets.find((p) => p.catchAll);
  const allIndex = allBand?.index ?? 19;
  /** The all-band preset is named SW in newer builds and ALL in older ones. */
  const inAllBand = (band?: string) =>
    band === "SW" || band === "ALL" || (!!allBand && band === allBand.label);

  /**
   * The band code a memory keeps: its own while it still fits the mode and the
   * frequency, else the one the exporter would choose.
   */
  const memoryBand = (entry: MemoryEntry): number => {
    const own = entry.raw?.band;
    const computed = memFields("broadcast", entry.khz, entry.mode, rule).band;
    if (own === undefined || !Number.isInteger(own)) return computed;
    if (entry.mode === "FM") return own === 0 ? own : computed;
    if (own === 0) return computed;
    const preset = rule.presets.find((p) => p.index === own);
    const fits =
      !preset || preset.catchAll || (entry.khz >= preset.fromKhz && entry.khz <= preset.toKhz);
    return fits ? own : computed;
  };
  const memoryRecord = (entry: MemoryEntry): string => {
    const f = memFields("broadcast", entry.khz, entry.mode, rule);
    const bfo = Math.round(entry.raw?.bfo ?? 0);
    return `${pad2(entry.slot)},${pad5(f.freq)},${memoryBand(entry)},${f.mode},${bfo}`;
  };

  const memories: LinkMemories = {
    slots: MEMORY_SLOTS,

    read: () => query("4", { kind: "idle", ms: 800 }, ({ text }) => parseMemories(text)),

    problem: memoryProblem,

    write(to, from) {
      const problems: string[] = [];
      const seen = new Set<number>();
      for (const entry of to) {
        const name = `Slot ${Number.isFinite(entry.slot) ? pad2(entry.slot) : entry.slot}`;
        if (!validSlot(entry)) {
          problems.push(`${name}: the radio has slots 1 to ${MEMORY_SLOTS}.`);
          continue;
        }
        if (seen.has(entry.slot)) problems.push(`${name} is used twice.`);
        seen.add(entry.slot);
        const problem = memoryProblem(entry);
        if (problem) problems.push(`${name}: ${problem}`);
      }

      const before = new Map(from.filter(validSlot).map((e) => [e.slot, memoryRecord(e)]));
      const after = new Map(to.filter(validSlot).map((e) => [e.slot, memoryRecord(e)]));
      const changed = [...after].filter(([slot, record]) => before.get(slot) !== record);
      const freed = [...before.keys()].filter((slot) => !after.has(slot));
      const records = [
        ...changed.map(([slot, record]) => ({ slot, record })),
        ...freed.map((slot) => ({ slot, record: freeRecord(slot) })),
      ]
        .toSorted((a, b) => a.slot - b.slot)
        .map((r) => r.record);
      const text = ["9999", ...records].join("\n");

      const warnings: string[] = [];
      if (changed.length) warnings.push(`${changed.length} slot(s) will be written.`);
      if (freed.length) warnings.push(`${freed.length} slot(s) will be freed.`);
      if (records.length) warnings.push(duration(records.length + 1, MEMORY_LINE_MS));

      const commands: LinkCommand<void>[] =
        problems.length || !records.length
          ? []
          : [
              {
                // The header and the records go out as one block, a line at a time. The radio
                // answers "Receiving Memories..." at once and "Done." about 5 s after the last record.
                send: `${text}\n`,
                lineMs: MEMORY_LINE_MS,
                end: { kind: "marker", text: DONE },
                timeoutMs: 15_000,
                parse({ text: reply }) {
                  const refused = /Error in line[^\n]*/.exec(reply);
                  if (refused) throw new Error(`The radio refused a record: ${refused[0].trim()}`);
                  if (!reply.includes("Receiving Memories")) {
                    throw new Error("The radio did not confirm the memory import.");
                  }
                },
              },
            ];
      return { filename: "mem.txt", text, warnings, problems, commands };
    },

    startFile: {
      name: "mem.txt",
      read: () =>
        typeFile("mem.txt", (content) =>
          content === undefined ? undefined : parseMemories(content),
        ),
      remove: () =>
        query("remove mem.txt", { kind: "marker", text: DONE }, ({ text }) => {
          if (!/deleting/i.test(text))
            throw new Error("The radio did not confirm deleting mem.txt.");
        }),
    },
  };

  const label = (text: string) => shortLabel(text, MAX_LABEL);
  const stations: LinkStationList = {
    max: MAX_STATIONS,
    maxLabel: MAX_LABEL,
    fromKhz: STATIONS_FROM_KHZ,
    toKhz: STATIONS_TO_KHZ,
    about:
      "This list replaces the radio's built-in directory of station names on the AM dial. An empty list brings the built-in one back; FM is not part of it.",
    label,

    read: () =>
      typeFile("user.txt", (content) => {
        if (content === undefined) return undefined;
        const lines = content.split("\n");
        const header = lines.findIndex((line) => line.trim() !== "");
        if (header < 0 || lines[header].trim() !== STATIONS_HEADER) return undefined;
        return stationEntries(lines.slice(header + 1).join("\n"));
      }),

    readActive: () => query("5", { kind: "idle", ms: 800 }, ({ text }) => stationEntries(text)),

    write(list): LinkWrite {
      const problems: string[] = [];
      const entries = list
        .map((e) => ({ khz: Math.round(e.khz), label: label(e.label) }))
        .toSorted((a, b) => a.khz - b.khz);
      if (entries.length > MAX_STATIONS) {
        problems.push(
          `The radio takes at most ${MAX_STATIONS} entries; this list has ${entries.length}.`,
        );
      }
      const seen = new Set<number>();
      for (const e of entries) {
        if (!Number.isFinite(e.khz)) {
          problems.push("An entry has no frequency.");
          continue;
        }
        if (e.khz < STATIONS_FROM_KHZ || e.khz > STATIONS_TO_KHZ) {
          problems.push(
            `${e.khz} kHz: the radio takes ${STATIONS_FROM_KHZ} to ${STATIONS_TO_KHZ} kHz.`,
          );
        }
        if (seen.has(e.khz))
          problems.push(`${e.khz} kHz is listed twice; the radio keeps one name per kHz.`);
        seen.add(e.khz);
        if (!e.label) problems.push(`${e.khz} kHz has no name.`);
      }
      const lines = entries.map((e) => `${e.khz},${e.label}`);
      const text = [STATIONS_HEADER, ...lines].join("\n");
      const warnings = [
        entries.length
          ? "This replaces the list on the radio, user.txt."
          : "An empty list brings back the radio's built-in directory.",
        duration(lines.length + 2, COPY_LINE_MS),
      ];
      const check = (reply: string) => {
        if (/No 9998 found/.test(reply)) {
          throw new Error("The radio did not find the 9998 header in user.txt.");
        }
        if (!entries.length) return;
        const ready = /(\d+) user stations ready\./.exec(reply);
        if (!ready) throw new Error("The radio stored user.txt but did not report loading it.");
        if (Number(ready[1]) !== entries.length) {
          throw new Error(`The radio loaded ${ready[1]} of ${entries.length} stations.`);
        }
      };
      return {
        filename: "user.txt",
        text,
        warnings,
        problems,
        commands: problems.length ? [] : [copyFile("user.txt", [STATIONS_HEADER, ...lines], check)],
      };
    },
  };

  const fields = berndtSettingFields(rule.presets);

  const settings: LinkSettings = {
    about:
      "setting.txt lists only the settings you want forced. The radio reads it at every start, so a change takes effect when the radio is switched off and on, and a setting listed here wins over what you set on the radio.",
    fields,
    problem: (line) => settingProblem(fields, line),
    read: () => readSettings("setting.txt"),
    current: {
      note: "The radio writes its current settings to settings.txt when you set Backlight 54, then hold the knob until Freeze appears (SoftMute not 0).",
      read: () => readSettings("settings.txt"),
    },
    write(lines): LinkWrite {
      const problems: string[] = [];
      const seen = new Set<string>();
      for (const line of lines) {
        const name = line.key || "A line without a key";
        if (seen.has(line.key)) problems.push(`${name} is listed twice.`);
        seen.add(line.key);
        const problem = settingProblem(fields, line);
        if (problem) problems.push(`${name}: ${problem}`);
      }
      const text = settingsText(lines);
      const fileLines = text.split("\n");
      return {
        filename: "setting.txt",
        text,
        warnings: [
          "The radio applies these the next time it is switched on.",
          duration(fileLines.length + 1, COPY_LINE_MS),
        ],
        problems,
        commands: problems.length ? [] : [copyFile("setting.txt", fileLines)],
      };
    },
  };

  return {
    usb: { vendorId: "303a", productId: "1001" },
    baudRate: 9600,
    quietMs: QUIET_MS,
    // In AM the radio sends RSSI and SNR about once a second: two numbers and a tab.
    unsolicited: (line) => /^\d+\t\d+$/.test(line),

    status: () =>
      query("?", { kind: "line", match: isStatusLine }, ({ text }) => parseStatus(text)),

    tune({ khz, mode }, now) {
      if (mode === "FM") {
        if (khz < 64_000 || khz > 108_000) throw new RangeError("FM runs from 64 to 108 MHz.");
        // `F` is read in the units of the current band: FM counts in 10 kHz.
        return [...(now.mode === "FM" ? [] : [act("B0")]), act(`F${Math.round(khz / 10)}`)];
      }
      if (khz < 150 || khz > 30_000) throw new RangeError("AM runs from 150 to 30000 kHz.");
      // Only the all-band preset takes every frequency. The mode stays as it is on the radio.
      return [...(inAllBand(now.band) ? [] : [act(`B${allIndex}`)]), act(`F${Math.round(khz)}`)];
    },

    setVolume: (value) =>
      act(`V${Math.min(MAX_VOLUME, Math.max(0, Math.round(Number.isFinite(value) ? value : 0)))}`),

    setClock: (now) => [
      act(`T${pad2(now.getHours())}.${pad2(now.getMinutes())}.${pad2(now.getSeconds())}`),
      act(`D${pad2(now.getDate())}.${pad2(now.getMonth() + 1)}.${now.getFullYear()}`),
    ],

    // 320 x 170 pixels, 24 bit, 163254 bytes; the transfer takes about 3.5 s.
    screenshot: () => ({
      type: "image/bmp",
      command: query("1", { kind: "bmp" }, ({ bytes }) => bytes, 12_000),
    }),

    memories,
    stations,
    settings,

    // `dir` is answered at any moment; the free space comes last.
    drive: () =>
      query(
        "dir",
        { kind: "seen", done: (text) => /Free\s+Space:\s*\d+(?:\.\d+)?\s*MB/i.test(text) },
        ({ text }) => parseDrive(text),
        8000,
      ),

    // The hits arrive one by one while the radio scans (FM: from about 9 s, for about 22 s).
    scan: () => query("e", { kind: "idle", ms: 4000 }, scanList, 60_000),
    // A character that is no command makes the radio send the list again; nothing if there is
    // none. Keep it at `!`: other characters are commands, and `2` restarts the radio.
    lastScan: () => query("!", { kind: "idle", ms: 800 }, scanList, 3500),

    readFile(name) {
      if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/.test(name)) {
        throw new RangeError("Not a file name the radio's drive uses.");
      }
      return typeFile(name, (content) => content);
    },
  };
}
