// The radio's settings as the Radio page explains and edits them: the keys of
// setting.txt (read at every start) and of the export settings.txt.
// The keys, their ranges and the option names were read from the firmware
// image of 19 November 2026 (the routine that reads setting.txt and the tables
// the menus use); nothing here was confirmed by the author. Docs:
// docs/receivers/ats-mini-berndt/files.md#setting-txt.

import type { SettingField, SettingLine } from "../../../ports/index.ts";
import type { ReceiverPreset } from "../../../domain/types.ts";

export const SETTINGS_HEADER = "9997";

const DOCS = "/receivers/ats-mini-berndt/";

type Choices = readonly { value: number; label: string }[];
const list = (labels: readonly string[]): Choices =>
  labels.map((label, value) => ({ value, label }));
const choice = (labels: readonly string[]) => ({ kind: "choice", choices: list(labels) }) as const;
const number = (min: number, max: number, unit?: string) =>
  ({ kind: "number", min, max, ...(unit ? { unit } : {}) }) as const;

// The menus' own tables, in stored order: the number in the file is the position.
const STEP_FM = ["50 kHz", "100 kHz", "200 kHz", "500 kHz", "1 MHz", "10 kHz"];
const STEP_AM = ["1 kHz", "5 kHz", "9 kHz", "10 kHz", "50 kHz", "100 kHz", "1 MHz"];
const STEP_SSB = [
  "0.5 kHz",
  "1 kHz",
  "5 kHz",
  "9 kHz",
  "10 kHz",
  "10 Hz",
  "25 Hz",
  "50 Hz",
  "100 Hz",
];
const BANDWIDTH_FM = ["Automatic", "110 kHz", "84 kHz", "60 kHz", "40 kHz"];
const BANDWIDTH_AM = ["1.0 kHz", "1.8 kHz", "2.0 kHz", "2.5 kHz", "3.0 kHz", "4.0 kHz", "6.0 kHz"];
const BANDWIDTH_SSB = ["0.5 kHz", "1.0 kHz", "1.2 kHz", "2.2 kHz", "3.0 kHz", "4.0 kHz"];
const MENU = [
  "VOLUME",
  "Step",
  "Mode",
  "Bfo",
  "Bandwidth",
  "Gain/AGC",
  "SoftMute",
  "Seek Up",
  "Seek Dn",
  "BAND",
  "Mute",
  "Backlight",
  "Timer",
  "Battery",
  "AutoMute",
  "Info",
  "Store",
  "Recall",
  "TUNE",
  "Decoder",
  "Station",
  "ETM",
];

const START = "The radio then starts this way every time, whatever you set on it before.";

/**
 * Band 20 exists in the firmware's band table (named 292, 9600 to 9700 kHz)
 * but not in presets.ts: adding it there would change the planner's grouping.
 */
const BAND_292 = { value: 20, label: "292 (9600 to 9700 kHz)" };

const STEP_CAUTION =
  "The radio replaces the step of the mode it starts in with the band's stored step. Starting in FM also replaces the step in AM.";
const OVERWRITTEN = "Overwritten at start";
const OVERWRITTEN_CAUTION =
  "Keep it only so that an existing file still syncs: changing it does nothing you can rely on.";
const OVERWRITTEN_HELP = "The radio replaces this at start, so it has no lasting effect.";

export function berndtSettingFields(presets: readonly ReceiverPreset[]): readonly SettingField[] {
  const bands = presets
    .filter((p) => p.index !== undefined)
    .map((p) => ({ value: p.index!, label: `${p.label} (${p.fromKhz} to ${p.toKhz} kHz)` }));
  if (!bands.some((b) => b.value === BAND_292.value)) bands.push(BAND_292);
  return [
    {
      key: "home",
      label: "Your position",
      group: "Place and display",
      help: "Latitude and longitude of where you listen. With it the radio shows how far away a transmitter from its EiBi list is. A town centre is exact enough. Without it the radio uses 51.198467, 6.879189.",
      input: { kind: "position" },
      basis: "documented",
      docs: `${DOCS}files#eibi-home`,
    },
    {
      key: "battery",
      label: "Battery display",
      group: "Place and display",
      help: "What the battery field at the top of the screen shows: the symbol, percent, the voltage, the chip's temperature, or nothing.",
      input: choice(["Symbol", "Percent", "Voltage", "Chip temperature", "Off"]),
      basis: "read",
      docs: `${DOCS}controls#battery`,
    },
    {
      key: "greyscale",
      label: "Greyscale",
      group: "Place and display",
      help: "Shows the screen in grey tones instead of colours.",
      input: { kind: "switch", on: "Grey tones", off: "Colours" },
      basis: "documented",
      docs: `${DOCS}hidden-functions#display`,
    },
    {
      key: "tint",
      label: "Tint",
      group: "Place and display",
      help: "The tone of the greyscale screen, as a 16-bit colour value. It only shows with greyscale on. The author's example is 55000.",
      input: number(0, 65535),
      basis: "documented",
      docs: `${DOCS}hidden-functions#display`,
    },
    {
      key: "inverse",
      label: "Inverted colours",
      group: "Place and display",
      help: "Swaps light and dark on the screen.",
      input: { kind: "switch", on: "Inverted", off: "Normal" },
      basis: "documented",
      docs: `${DOCS}hidden-functions#display`,
    },
    {
      key: "backlight",
      label: "Backlight",
      group: "Place and display",
      help: "The number of the Backlight menu: the brightness, and on this firmware also a switch for extra functions.",
      input: number(1, 99),
      basis: "read",
      caution:
        "Many Backlight numbers start a function, and 50 to 55 write files with a long press. Leave this out unless you know the number you want.",
      docs: `${DOCS}controls#backlight`,
    },
    {
      key: "slow",
      label: "Processor speed",
      group: "Power",
      help: "Starts the radio at the lower processor speed. That saves power and switches the decoders off.",
      input: { kind: "switch", on: "Slow", off: "Fast" },
      basis: "documented",
      docs: `${DOCS}hidden-functions#slow-fast`,
    },
    {
      key: "volume",
      label: "Volume",
      group: "Sound",
      help: "The volume at start.",
      input: number(0, 63),
      basis: "read",
      caution: START,
    },
    {
      key: "softmute",
      label: "SoftMute",
      group: "Sound",
      help: "How much the radio lowers weak signals. On this firmware the same number is also the threshold of AutoMute SNR and RSSI, and it decides whether a file export is written or only shown.",
      input: number(0, 32),
      basis: "read",
      docs: `${DOCS}controls#softmute`,
    },
    {
      key: "automute",
      label: "AutoMute",
      group: "Sound",
      help: "Keeps the sound off until a condition is met: a programme type, the time of day, or a signal level.",
      input: choice(["Off", "Pop/TA", "SNR", "RSSI", "Pop", "News", "Time", "On"]),
      basis: "read",
      docs: `${DOCS}controls#automute`,
    },
    {
      key: "band",
      label: "Band",
      group: "Where the radio starts",
      help: "The entry of the BAND menu the radio starts in.",
      input: { kind: "choice", choices: bands },
      basis: "read",
      caution: START,
      docs: `${DOCS}bands#presets`,
    },
    {
      key: "mode",
      label: "Mode",
      group: "Where the radio starts",
      help: "The demodulation the radio starts with.",
      input: choice(["FM", "LSB", "USB", "AM"]),
      basis: "read",
      caution: START,
    },
    {
      key: "bfo",
      label: "Bfo",
      group: "Where the radio starts",
      help: "The value of the Bfo menu, the fine tuning for SSB.",
      input: number(-14000, 14000),
      basis: "read",
      caution: START,
    },
    {
      key: "seek",
      label: "TUNE SEEK",
      group: "Where the radio starts",
      help: "Whether the optional TUNE SEEK mode is part of the TUNE states at start.",
      input: { kind: "switch", on: "With TUNE SEEK", off: "Without" },
      basis: "documented",
      docs: `${DOCS}controls#seek`,
    },
    {
      key: "decoder",
      label: "Decoder",
      group: "Decoder",
      help: "The entry of the Decoder menu that is selected at start.",
      input: choice([
        "Off",
        "Tone/BL",
        "RTTY",
        "RTTY45",
        "RTTY75",
        "Morse",
        "Replay",
        "WeFAX",
        "SSTV",
      ]),
      basis: "read",
      docs: `${DOCS}decoders`,
    },
    {
      key: "play",
      label: "Playlist",
      group: "Where the radio starts",
      help: "Switches the playlist. The radio sets it by itself when playlist.txt exists. Backlight 55 + Freeze toggles it.",
      input: { kind: "switch", on: "On", off: "Off" },
      basis: "read",
      docs: `${DOCS}files#playlist-txt`,
    },
    {
      key: "stepFM",
      label: "Step in FM",
      group: "Steps and filters",
      help: "How far one click of the knob tunes in FM.",
      input: choice(STEP_FM),
      basis: "read",
      caution: STEP_CAUTION,
    },
    {
      key: "stepAM",
      label: "Step in AM",
      group: "Steps and filters",
      help: "How far one click of the knob tunes in AM. Mediumwave in Europe uses 9 kHz, shortwave 5 kHz.",
      input: choice(STEP_AM),
      basis: "read",
      caution: STEP_CAUTION,
    },
    {
      key: "stepSSB",
      label: "Step in SSB",
      group: "Steps and filters",
      help: "How far one click of the knob tunes in USB and LSB.",
      input: choice(STEP_SSB),
      basis: "read",
      caution: STEP_CAUTION,
      docs: `${DOCS}controls#ssb-tuning`,
    },
    {
      key: "bandwidthFM",
      label: "Bandwidth in FM",
      group: OVERWRITTEN,
      help: `The width of the reception filter in FM. Narrower separates neighbours better and costs treble. ${OVERWRITTEN_HELP}`,
      input: choice(BANDWIDTH_FM),
      basis: "read",
      caution: OVERWRITTEN_CAUTION,
    },
    {
      key: "bandwidthAM",
      label: "Bandwidth in AM",
      group: OVERWRITTEN,
      help: `The width of the reception filter in AM. Narrower lets in less noise and less of the neighbour, and sounds duller. ${OVERWRITTEN_HELP}`,
      input: choice(BANDWIDTH_AM),
      basis: "read",
      caution: OVERWRITTEN_CAUTION,
    },
    {
      key: "bandwidthSSB",
      label: "Bandwidth in SSB",
      group: OVERWRITTEN,
      help: `The width of the reception filter in USB and LSB. ${OVERWRITTEN_HELP}`,
      input: choice(BANDWIDTH_SSB),
      basis: "read",
      caution: OVERWRITTEN_CAUTION,
    },
    {
      key: "menu",
      label: "Menu entry",
      group: "Menu positions",
      help: "The entry the menu opens on.",
      input: choice(MENU),
      basis: "read",
      docs: `${DOCS}controls#menu-numbered`,
    },
    {
      key: "store",
      label: "Store position",
      group: "Menu positions",
      help: "By its name and range, the memory slot the Store menu points at, counted from 0.",
      input: number(0, 63),
      basis: "inferred",
    },
    {
      key: "station",
      label: "Station position",
      group: OVERWRITTEN,
      help: `The entry of the station directory (0 to 528, 529 entries) the Station menu points at. The radio resets it in its setup. ${OVERWRITTEN_HELP}`,
      // The firmware accepts 529 too, one past the end; a file that has it must still sync.
      input: number(0, 529),
      basis: "read",
      caution: OVERWRITTEN_CAUTION,
    },
    {
      key: "noise",
      label: "Decoder noise threshold",
      group: "Decoder",
      help: "The noise threshold of the decoder: on is the higher threshold, off the lower. Backlight 68 + Freeze toggles it.",
      input: { kind: "switch", on: "Higher", off: "Lower" },
      basis: "read",
    },
    {
      key: "detect",
      label: "Decoder tone",
      group: "Decoder",
      help: "The tone the decoder listens for, 1000 Hz or 880 Hz. Backlight 64 + Freeze toggles it.",
      input: {
        kind: "choice",
        choices: [
          { value: 1000, label: "1000 Hz" },
          { value: 880, label: "880 Hz" },
        ],
      },
      basis: "read",
    },
    // In the radio's export only: the routine that reads setting.txt has no branch for them.
    {
      key: "frequency",
      label: "Frequency",
      group: "In the export only",
      help: "The frequency the radio was on when it wrote the export: kHz, or units of 10 kHz in FM.",
      input: number(0, 65535),
      basis: "read",
      writable: false,
    },
    ...(["FM", "AM", "SSB"] as const).map((mode): SettingField => ({
      key: `agc${mode}`,
      label: `Gain/AGC in ${mode}`,
      group: "In the export only",
      help: "The position of the Gain/AGC menu for this mode. 0 is automatic gain.",
      input: number(0, 35),
      basis: "inferred",
      writable: false,
      docs: `${DOCS}controls#gain-agc`,
    })),
  ];
}

// The radio's own export writes the switches seek, play and noise inverted
// (flag 0 is written as 1); setting.txt reads them as they are.
const INVERTED_IN_EXPORT = new Set(["seek", "play", "noise"]);

/** The lines of an export settings.txt as setting.txt would read them: the three inverted switches flipped. */
export function decodeExport(lines: readonly SettingLine[]): SettingLine[] {
  return lines.map((l) =>
    INVERTED_IN_EXPORT.has(l.key) && (l.value === "0" || l.value === "1")
      ? { key: l.key, value: l.value === "0" ? "1" : "0" }
      : l,
  );
}

// Lines the firmware runs as commands even while a file is being sent.
const COMMANDS = new Set(["erase", "del", "dir", "user", "ram"]);

/** `key value` lines under the header. `undefined` when the header is missing: the radio ignores such a file. */
export function parseSettings(text: string): SettingLine[] | undefined {
  const lines = text
    .replace(/^﻿/, "")
    .split(/\r\n|\r|\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines[0] !== SETTINGS_HEADER) return undefined;
  return lines.slice(1).map((line) => {
    const at = line.indexOf(" ");
    return at < 0
      ? { key: line, value: "" }
      : { key: line.slice(0, at), value: line.slice(at + 1).trim() };
  });
}

export const settingsText = (lines: readonly SettingLine[]): string =>
  [SETTINGS_HEADER, ...lines.map((l) => `${l.key} ${l.value}`.trim())].join("\n");

/** `48.1372, 11.5756` as two numbers, if it is a position. */
export function parsePosition(value: string): { lat: number; lon: number } | undefined {
  const m = /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/.exec(value);
  if (!m) return undefined;
  const [lat, lon] = [Number(m[1]), Number(m[2])];
  return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? { lat, lon } : undefined;
}

/** Why the firmware would drop this line, by the ranges its code checks. */
export function settingProblem(
  fields: readonly SettingField[],
  line: SettingLine,
): string | undefined {
  // Compared as the serialised line, since that is what the radio receives.
  const sent = `${line.key} ${line.value}`.trim();
  if (/[\r\n]/.test(sent)) return "A setting is one line.";
  if (COMMANDS.has(sent) || sent.startsWith("show"))
    return "The radio would run this line as a command while the file is sent, not store it.";
  if (!/^[A-Za-z]+$/.test(line.key)) return "A key is one word of letters.";
  const field = fields.find((f) => f.key === line.key);
  // A key this table does not know is carried along as it is.
  if (!field) return undefined;
  if (field.writable === false) return "The radio writes this value out but does not read it back.";
  if (field.input.kind === "position") {
    return parsePosition(line.value)
      ? undefined
      : "Write the position as latitude, longitude: 48.14, 11.58.";
  }
  if (!/^-?\d+$/.test(line.value)) return "The radio reads a whole number here.";
  const value = Number(line.value);
  switch (field.input.kind) {
    case "number":
      return value < field.input.min || value > field.input.max
        ? `The radio takes ${field.input.min} to ${field.input.max}.`
        : undefined;
    case "choice":
      return field.input.choices.some((c) => c.value === value)
        ? undefined
        : "Not one of the values the radio takes.";
    default:
      return value === 0 || value === 1 ? undefined : "The radio takes 0 or 1.";
  }
}
