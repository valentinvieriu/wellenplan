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
import {
  berndtSettingFields,
  decodeExport,
  parseSettings,
  settingProblem,
  settingsText,
} from "./settings.ts";

/**
 * The firmware takes the next command 5 s after it has finished the last one
 * (a constant in the image; measured: 5.5 s after a reply was answered, 4.7 s
 * was not). The rest is room for a command that keeps the radio busy after its
 * reply, such as a band change.
 */
const QUIET_MS = 6500;
/** `?` is over with its reply, so it needs no room beyond the 5 s (measured: answered after 5.3 s). */
const STATUS_QUIET_MS = 5500;
/**
 * Commands of a letter and a value leave the radio ready: the next one may
 * follow after half a second (read in the code, and measured with `B` and `F`).
 */
const STEP_MS = 550;
/**
 * `copy` handles about one line per 0.25 s and its input buffer is small
 * (measured), so a file goes out one line every 0.35 s.
 */
const COPY_LINE_MS = 350;
/** Opening the file takes the radio longer than a line; if it cannot, it says so within this time. */
const COPY_OPEN_MS = 1500;
/** The firmware closes a file or an import 5 s after the last line. */
const BLOCK_GAP_MS = 4000;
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
/** The firmware copies 18 characters without ending the text (read in its code), so one less. */
const MAX_LABEL = 17;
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

/**
 * A tuning step: no reply, and the next command may follow at once. Ends with a
 * line feed, or the radio would wait a second for more characters.
 */
const step = (send: string): LinkCommand<void> => ({ ...act(`${send}\n`), nextMs: STEP_MS });

const plain = (bytes: Uint8Array): string => {
  let out = "";
  for (let i = 0; i < bytes.length; i += 8192) {
    out += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return out;
};

/**
 * The file inside a raw `type` reply: an empty line, exactly `size` bytes, then
 * `Done.` on a line of its own. Lines before the empty one are the radio's own
 * output. Counted from the front: counting back from `Done.` could take a line
 * break of that output for the opening of a file that lacks its last bytes.
 * Any byte sent to the radio meanwhile, and a turn of its knob, stop the reply
 * early, and `Done.` still follows; the size tells.
 */
function wholeFile(name: string, reply: LinkReply, size: number): string {
  const raw = plain(reply.bytes);
  let line = 0;
  while (line >= 0 && !raw.startsWith("\r\n", line)) {
    const next = raw.indexOf("\n", line);
    line = next < 0 ? -1 : next + 1;
  }
  const start = line + 2;
  const end = start + size;
  if (line < 0 || !raw.startsWith(`\n${DONE}`, end)) {
    throw new Error(
      `The radio did not send all of ${name}. Leave its knob alone while the page reads, then read again.`,
    );
  }
  return raw.slice(start, end).replace(/\r/g, "");
}

/**
 * `type <file>`: the content, or `undefined` when the file is missing. With the
 * drive's listing the size is checked.
 */
const typeFile = <T>(
  name: string,
  read: (content: string | undefined) => T,
  drive?: LinkDrive,
): LinkCommand<T> =>
  query(`type ${name}`, { kind: "marker", text: DONE }, (reply) => {
    if (!drive) return read(parseFile(reply.text));
    const file = drive.files.find((f) => f.name === name);
    if (file) return read(wholeFile(name, reply, file.bytes));
    if (parseFile(reply.text) !== undefined) {
      throw new Error(`${name} is not in the drive's listing. Read again.`);
    }
    return read(undefined);
  });

/** Ten fields that start with two numbers. In FM the radio also sends RadioText lines on its own. */
const isStatusLine = (line: string) =>
  /^\d+,\d+,/.test(line.trim()) && line.split(",").length >= 10;

const number = (value: string) => (Number.isFinite(Number(value)) ? Number(value) : undefined);

/** A list reply: the text as sent, and the stations a parser finds in it. */
const listed =
  (stations: (text: string) => ImportedStation[]) =>
  ({ text }: LinkReply): LinkStations => ({ text, stations: stations(text) });
const scanList = listed((text) => etmTxt.parse(text));
/** A scan's list starts with the time it was sent. */
const isScanHeader = (line: string) => line.startsWith("ETM at ");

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

/** A folder in a `dir` reply: tabs for its depth, the name, a slash. */
const FOLDER = /^(\t*)([^\t]+)\/$/;
const FREE_SPACE = /^Free\s+Space:\s*(\d+(?:\.\d+)?)\s*MB/;

/**
 * True when a `dir` reply is complete. The radio prints the space lines after
 * every folder it lists, so there is one `Free  Space` for the root and one for
 * each folder, except a folder it failed to open (those more than one level
 * down). Seen on a V4 unit, build of 19 November 2026.
 */
export function driveComplete(text: string): boolean {
  // The last piece is not a complete line yet.
  const lines = text.split(/\r\n|\r|\n/).slice(0, -1);
  const count = (pattern: RegExp) => lines.filter((line) => pattern.test(line)).length;
  return count(FREE_SPACE) >= 1 + count(FOLDER) - count(/^Failed to open directory/);
}

/**
 * The reply to `dir`: `name<tabs>Size: <bytes>` per file, a line `name/` before
 * the files of a folder (one tab deeper), and the total and free space in MB.
 */
export function parseDrive(text: string): LinkDrive {
  const files: { name: string; bytes: number }[] = [];
  const folders: string[] = [];
  let totalBytes: number | undefined;
  let freeBytes: number | undefined;
  for (const line of text.split(/\r\n|\r|\n/)) {
    const total = /^Total\s+Space:\s*(\d+(?:\.\d+)?)\s*MB/.exec(line);
    const free = FREE_SPACE.exec(line);
    if (total) totalBytes = megabytes(total[1]);
    if (free) freeBytes = megabytes(free[1]);
    const folder = FOLDER.exec(line);
    if (folder) {
      folders.length = Math.min(folders.length, folder[1].length);
      folders.push(folder[2]);
      continue;
    }
    const file = /^(\t*)([^\t]+)\t+Size:\s*(\d+)/.exec(line);
    if (!file) continue;
    const path = [...folders.slice(0, file[1].length), file[2].trim()].join("/");
    files.push({ name: path, bytes: Number(file[3]) });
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
    if (Math.round(khz) % 10 !== 0) return "The radio stores FM in steps of 0.01 MHz.";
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

const readSettings = (name: string, drive?: LinkDrive) =>
  typeFile(name, (content) => (content === undefined ? undefined : parseSettings(content)), drive);

/** `copy` could not open the file. The radio then drops out of the transfer at once and sends no count. */
const COPY_FAILED = /Failed to save incoming data/;
/** The lines `copy` closes with, after it has re-read user.txt. */
const COPY_CLOSING = /user stations ready\.|no user stations|No 9998 found/;
const COPY_COUNT = /(\d+) entries found\./;

/**
 * Writes a file to the radio's drive: `copy <name>`, then the lines. The radio
 * deletes the old file first. It echoes each line, closes the file 5 s after
 * the last one and reports how many lines it received (not what it stored),
 * then re-reads user.txt and says what it found.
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
    firstLineMs: COPY_OPEN_MS,
    maxGapMs: BLOCK_GAP_MS,
    end: {
      kind: "seen",
      done(text) {
        if (COPY_FAILED.test(text)) return true;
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
      if (COPY_FAILED.test(text)) {
        throw new Error(`The radio could not open ${name} for writing. The old file is gone.`);
      }
      const count = COPY_COUNT.exec(text);
      if (!count) throw new Error(`The radio did not confirm ${name}.`);
      if (Number(count[1]) !== lines.length) {
        throw new Error(
          `The radio received ${count[1]} of ${lines.length} lines, so ${name} on it is incomplete. Sync again.`,
        );
      }
      check?.(text);
    },
  };
}

/**
 * The order `M` steps through (`m` goes back), so two modes are never more than
 * one step apart. Seen on the radio: `M` goes AM, LSB, USB and round to AM, `m`
 * goes USB to LSB. Not seen: `m` from LSB to AM.
 */
const MODE_ORDER: readonly Mode[] = ["AM", "LSB", "USB"];
function modeSteps(from: Mode, to: Mode): LinkCommand<void>[] {
  const ahead = (MODE_ORDER.indexOf(to) - MODE_ORDER.indexOf(from) + 3) % 3;
  return ahead === 0 ? [] : [step(ahead === 1 ? "M" : "m")];
}

/** "13<tab>0": RSSI and SNR, which the radio sends about once a second in AM. */
const SIGNAL = /^(\d+)\t(\d+)$/;

export function berndtLink(rule: MemBandRule): ReceiverLink {
  const allBand = rule.presets.find((p) => p.catchAll);
  /** The band the radio names in its status. The all-band one is SW in newer builds, ALL in older ones. */
  const bandNamed = (name?: string) =>
    name === "SW" || name === "ALL" ? allBand : rule.presets.find((p) => p.label === name);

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
    title: "Memories",
    docs: "/receivers/ats-mini-berndt/files#mem-txt",
    slots: MEMORY_SLOTS,

    // The radio starts with the header even when every slot is free.
    read: () =>
      query("4", { kind: "idle", ms: 800, starts: (line) => line === "9999" }, ({ text }) =>
        parseMemories(text),
      ),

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
                maxGapMs: BLOCK_GAP_MS,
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
      read: (drive) =>
        typeFile(
          "mem.txt",
          (content) => (content === undefined ? undefined : parseMemories(content)),
          drive,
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
    title: "Station directory",
    docs: "/receivers/ats-mini-berndt/files#user-txt",
    max: MAX_STATIONS,
    maxLabel: MAX_LABEL,
    fromKhz: STATIONS_FROM_KHZ,
    toKhz: STATIONS_TO_KHZ,
    about:
      "This list replaces the radio's built-in directory of station names on the AM dial. An empty list brings the built-in one back; FM is not part of it.",
    label,

    read: (drive) =>
      typeFile(
        "user.txt",
        (content) => {
          if (content === undefined) return undefined;
          const lines = content.split("\n");
          const header = lines.findIndex((line) => line.trim() !== "");
          if (header < 0 || lines[header].trim() !== STATIONS_HEADER) return undefined;
          return stationEntries(lines.slice(header + 1).join("\n"));
        },
        drive,
      ),

    readActive: () =>
      query(
        "5",
        { kind: "idle", ms: 800, starts: (line) => line === STATIONS_HEADER },
        ({ text }) => stationEntries(text),
      ),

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
      const cut = list.filter((e) => label(e.label) !== e.label);
      if (cut.length) {
        const some = cut.slice(0, 5).map((e) => `${Math.round(e.khz)} kHz "${label(e.label)}"`);
        warnings.push(
          `${cut.length} name(s) will be stored in another form (at most ${MAX_LABEL} plain characters): ${some.join(", ")}${cut.length > 5 ? " …" : ""}.`,
        );
      }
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
    title: "Settings",
    docs: "/receivers/ats-mini-berndt/files#setting-txt",
    about:
      "setting.txt lists only the settings you want forced. The radio reads it at every start, so a change takes effect when the radio is switched off and on, and a setting listed here wins over what you set on the radio.",
    fields,
    problem: (line) => settingProblem(fields, line),
    read: (drive) => readSettings("setting.txt", drive),
    current: {
      note: "The radio writes its current settings to settings.txt when you set Backlight 54, then hold the knob until Freeze appears (SoftMute not 0).",
      read: (drive) => {
        const command = readSettings("settings.txt", drive);
        return {
          ...command,
          parse: (reply) => {
            const lines = command.parse(reply);
            return lines && decodeExport(lines);
          },
        };
      },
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
    unsolicited: (line) => SIGNAL.test(line),

    signal(line) {
      const m = SIGNAL.exec(line);
      return m ? { rssi: +m[1], snr: +m[2] } : undefined;
    },
    signalModes: ["AM"],

    status: () => ({
      ...query("?\n", { kind: "line", match: isStatusLine }, ({ text }) => parseStatus(text), 2500),
      nextMs: STATUS_QUIET_MS,
    }),

    tune({ khz, mode }, now) {
      const fm = mode === "FM";
      if (fm && (khz < 64_000 || khz > 108_000)) {
        throw new RangeError("FM runs from 64 to 108 MHz.");
      }
      if (!fm && (khz < 150 || khz > 30_000)) {
        throw new RangeError("AM runs from 150 to 30000 kHz.");
      }
      // `F` is read in the units of the current band (FM counts in 10 kHz) and ignored outside it.
      const value = Math.round(fm ? khz / 10 : khz);
      const current = bandNamed(now?.band);
      const stays = !!current && khz >= current.fromKhz && khz <= current.toKhz;
      const { band } = memFields("broadcast", khz, mode, rule);
      // The bands from MW1 up share one mode; coming from FM the radio starts them in AM (measured).
      // Not knowing where it is, the mode has to wait until its status is read.
      const modes = fm || !now ? [] : modeSteps(now.mode === "FM" ? "AM" : now.mode, mode);
      return {
        // A band that takes the frequency is left as it is.
        commands: [...(stays ? [] : [step(`B${band}`)]), ...modes, step(`F${value}`)],
        expect: {
          khz: fm ? value * 10 : value,
          mode,
          band: stays ? now?.band : rule.presets.find((p) => p.index === band)?.label,
        },
      };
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

    // `dir` is answered at any moment.
    drive: () =>
      query("dir", { kind: "seen", done: driveComplete }, ({ text }) => parseDrive(text), 8000),

    // The hits arrive one by one while the radio scans (FM: from about 9 s, for about 22 s).
    scan: () =>
      query(
        "e",
        { kind: "idle", ms: 4000, starts: isScanHeader, optional: true },
        scanList,
        60_000,
      ),
    // A character that is no command makes the radio send the list again; nothing if there is
    // none. Keep it at `!`: other characters are commands, and `2` most likely restarts the radio
    // (inferred from its code, never sent).
    lastScan: () =>
      query("!", { kind: "idle", ms: 800, starts: isScanHeader, optional: true }, scanList, 3500),

    files: { title: "Files", docs: "/receivers/ats-mini-berndt/files#drive" },
    commands: { title: "Remote control", docs: "/receivers/ats-mini-berndt/remote-control" },

    notes: {
      volume: "Setting the volume also switches AutoMute off and unmutes the radio.",
      clock:
        "The radio takes the time as local time without a UTC offset, so the EiBi lookup may be off by yours until it gets the time by RDS.",
      signal:
        "The radio sends its readings only in AM, and not while its serial output is switched off (by the command 3, or a file named noserial on its drive).",
      scan: "If the radio's serial output is switched off (by the command 3, or a file named noserial on its drive), it sends no scan results.",
    },

    readFile(name, drive) {
      if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/.test(name)) {
        throw new RangeError("Not a file name the radio's drive uses.");
      }
      return typeFile(name, (content) => content, drive);
    },
  };
}
