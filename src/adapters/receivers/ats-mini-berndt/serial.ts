// The radio's USB serial commands, as measured on a V4 unit (build Nov 19 2026).
// Pure: what to send and how to read the reply. The page does the talking
// (src/app/radio-link.ts over Web Serial). Only operations that were verified on the device are here;
// writing files (`copy`) and the station import (`9998`) are not.
// Docs: docs/receivers/ats-mini-berndt/remote-control.md.

import type {
  LinkCommand,
  LinkReply,
  LinkReplyEnd,
  LinkStations,
  LinkStatus,
  ReceiverLink,
} from "../../../ports/index.ts";
import type { ImportedStation, Mode } from "../../../domain/types.ts";
import { etmTxt, memoTxt } from "./etm-import.ts";
import { memTxt, type MemBandRule } from "./export.ts";

/**
 * The firmware takes the next command 5 s after it has finished the last one
 * (a constant in the image; measured: 5.5 s after a reply was answered, 4.7 s
 * was not). The rest is room for a command that keeps the radio busy after its
 * reply, such as a band change.
 */
const QUIET_MS = 6500;
/** `V63` and above are ignored by the firmware. */
const MAX_VOLUME = 62;
const DONE = "Done.";
const MODES: readonly string[] = ["AM", "FM", "USB", "LSB"];
const isMode = (value: string): value is Mode => MODES.includes(value);

const pad2 = (n: number) => String(n).padStart(2, "0");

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

/** Ten fields that start with two numbers. In FM the radio also sends RadioText lines on its own. */
const isStatusLine = (line: string) =>
  /^\d+,\d+,/.test(line.trim()) && line.split(",").length >= 10;

const number = (value: string) => (Number.isFinite(Number(value)) ? Number(value) : undefined);

/** A list reply: the text as sent, and the stations a parser finds in it. */
const listed =
  (stations: (text: string) => ImportedStation[]) =>
  ({ text }: LinkReply): LinkStations => ({ text, stations: stations(text) });
const memoryList = listed((text) => memoTxt.parse(text));
const scanList = listed((text) => etmTxt.parse(text));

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

/** ` 3955,Label` lines under a `9998` header: the active station directory. */
export function parseStations(text: string): ImportedStation[] {
  const out: ImportedStation[] = [];
  for (const line of text.split("\n")) {
    const m = /^\s*(\d+),(.+)$/.exec(line);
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

export function berndtLink(rule: MemBandRule): ReceiverLink {
  const allBand = rule.presets.find((p) => p.catchAll);
  const allIndex = allBand?.index ?? 19;
  /** The all-band preset is named SW in newer builds and ALL in older ones. */
  const inAllBand = (band?: string) =>
    band === "SW" || band === "ALL" || (!!allBand && band === allBand.label);
  const memories = memTxt(rule);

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

    readMemories: () => query("4", { kind: "idle", ms: 800 }, memoryList),

    memoryOptions: memories.options,
    writeMemories(items, options) {
      const { text, warnings } = memories.build(items, options);
      const records = text.split("\n").length - 1;
      if (records < 1) return { text, warnings };
      // The header and the records go out as one block. The radio answers
      // "Receiving Memories..." at once and "Done." about 5 s + 0.4 s per record later.
      const command = query(
        text,
        { kind: "marker", text: DONE },
        (reply) => {
          if (!reply.text.includes("Receiving Memories")) {
            throw new Error("The radio did not confirm the memory import.");
          }
        },
        10_000 + records * 1000,
      );
      return { text, warnings, command };
    },

    // The hits arrive one by one while the radio scans (FM: from about 9 s, for about 22 s).
    scan: () => query("e", { kind: "idle", ms: 4000 }, scanList, 60_000),
    // A character that is no command makes the radio send the list again; nothing if there is
    // none. Keep it at `!`: other characters are commands, and `2` restarts the radio.
    lastScan: () => query("!", { kind: "idle", ms: 800 }, scanList, 3500),

    readStations: () => query("5", { kind: "idle", ms: 800 }, listed(parseStations)),

    readFile(name) {
      if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/.test(name)) {
        throw new RangeError("Not a file name the radio's drive uses.");
      }
      return query(`type ${name}`, { kind: "marker", text: DONE }, ({ text }) => parseFile(text));
    },
  };
}
