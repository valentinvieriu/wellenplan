// ATS Mini V4 (SI4735) with H. J. Berndt's firmware.
// http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html

import type { ReceiverProfile } from "../../../ports/index.ts";
import type { ReceiverPreset } from "../../../domain/types.ts";
import { memTxt, userTxt } from "./export.ts";
import { etmTxt, memoTxt } from "./etm-import.ts";
import { berndtLink } from "./serial.ts";
import { presetFor } from "../../../domain/presets.ts";
import { atsMiniBerndtPresets } from "./presets.ts";
import { tips } from "./tips.ts";

/** "Band SW2 (5500–6500 kHz)"; the catch-all gets the note about its newer name. */
function bandNote(presets: readonly ReceiverPreset[], khz: number): string {
  const p = presetFor(presets, khz);
  if (!p || p.catchAll) return "Band ALL (named SW in newer builds)";
  return `Band ${p.label} (${p.fromKhz}–${p.toKhz} kHz)`;
}

/**
 * @param options.presets the radio's band menu. Defaults to the table in
 *   presets.ts; pass another one after a firmware update that changed the bands.
 * @param options.memBand band code the mem.txt export writes for AM and SSB entries:
 *   "preset" (default) the radio's band menu entry that holds the frequency, as the
 *   radio does in its own exports; "all" the all-band entry for everything (the
 *   documented safe value, in case a build rejects narrow codes on import).
 */
export function atsMiniBerndt(
  options: { presets?: readonly ReceiverPreset[]; memBand?: "preset" | "all" } = {},
): ReceiverProfile {
  const presets = options.presets ?? atsMiniBerndtPresets;
  const memBand = options.memBand ?? "preset";
  return {
    id: "ats-mini-berndt",
    label: "ATS Mini V4 (Berndt firmware)",
    shortLabel: "ATS Mini",
    capabilities: {
      ranges: [
        { fromKhz: 150, toKhz: 30000, modes: ["AM", "USB", "LSB"] },
        { fromKhz: 64000, toKhz: 108000, modes: ["FM"] },
      ],
      memorySlots: 64,
    },
    presets,
    tuningHint({ khz, mode, band }) {
      if (mode === "FM")
        return { stepKhz: 100, mode, bandwidth: "auto", notes: ["Band FM", "AutoMute off"] };
      if (mode === "USB" || mode === "LSB") {
        const notes = [bandNote(presets, khz), "AGC on", "Fine-tune with BFO"];
        if (khz >= 4580 && khz <= 4585)
          notes.push("DWD RTTY: the firmware's own reference is 4581.82 kHz USB");
        return { stepKhz: 0.1, mode, bandwidth: "2.2 to 3 kHz", notes };
      }
      return {
        // 9 kHz raster up to 1709 kHz (the band table ends MW at 1606).
        stepKhz: band.kind === "lw" || khz < 1710 ? 9 : 5,
        mode,
        bandwidth: "about 4 kHz",
        notes: [bandNote(presets, khz), "AGC on", ...(khz >= 1710 ? ["AutoMute off"] : [])],
      };
    },
    exporters: [userTxt, memTxt({ presets, memBand })],
    importers: [etmTxt, memoTxt],
    // USB serial, from the Radio page (Web Serial).
    link: berndtLink({ presets, memBand }),
    assistantTips: tips,
    // About 1 megohm with 25 pF at the socket (Peter Neufeld).
    antennaInput: "high-impedance",
    docsPath: "/receivers/ats-mini-berndt/",
    showcase: {
      image: "/receivers/ats-mini-berndt/screen-fm-94-5-stereo.png",
      width: 320,
      height: 170,
      alt: "The radio's display on FM 94.5: the frequency 94.5 large in the centre, the station name ROCKANBY, the RadioText Bad Wolves - Jolene, STEREO, SIGNAL 52/29, PI D319 and AF 94.5 at the top, and a frequency scale with a red needle at 94.5.",
      caption: "The owner's radio, 3 December 2026, 08:09, Munich. Screenshot taken over USB.",
      tuned: { khz: 94500, mode: "FM" },
      note: "Earlier that morning, through another USB cable, the same station read SIGNAL 28/04 and mono.",
      callouts: [
        {
          x: 0.3,
          y: 0.4,
          role: "frequency",
          label: "Frequency",
          text: "94.5 MHz, the frequency it is tuned to, shown large; FM above it is the band.",
        },
        {
          x: 0.565,
          y: 0.175,
          label: "Programme type",
          text: "“Rock”, the programme type the station sends with RDS.",
        },
        {
          x: 0.305,
          y: 0.13,
          label: "PI and AF",
          text: "PI D319 and AF 94.5: RDS data the station sends, its programme identification code and an alternative frequency.",
        },
        {
          x: 0.265,
          y: 0.23,
          label: "TUNE FREQ",
          text: "What the knob does now: it changes the frequency.",
        },
        {
          x: 0.258,
          y: 0.58,
          role: "name",
          label: "Station name (RDS)",
          text: "The name the station sends itself, up to eight letters: ROCKANBY.",
        },
        {
          x: 0.297,
          y: 0.69,
          label: "RadioText",
          text: "The song, sent as text with RDS.",
        },
        {
          x: 0.73,
          y: 0.15,
          label: "Stereo",
          text: "The full word STEREO appears only above 95 % channel separation; below that the radio shows a blend percentage, such as 0% STEREO.",
        },
        {
          x: 0.73,
          y: 0.28,
          role: "signal",
          label: "SIGNAL",
          text: "52/29: signal strength in dBµV, then signal-to-noise in dB.",
        },
        {
          x: 0.545,
          y: 0.92,
          label: "Scale and needle",
          text: "The red needle sits at the tuned frequency, 94.5, on a 93 to 96 MHz window.",
        },
      ],
    },
    backup: {
      files: [
        "memo.txt",
        "stations.txt",
        "settings.txt",
        "etm.txt",
        "eibi.txt",
        "README.txt",
        "user.txt",
        "mem.txt",
        "setting.txt",
        "playlist.txt",
        "logfile.txt",
        "hardcopy.bmp",
        "greyscale",
        "inverse",
        "rotate",
        "noserial",
        "ble",
      ],
      note: "Hold the encoder while powering on to mount the radio as a USB drive; export first with Backlight 51–54 + Freeze (SoftMute ≠ 0).",
    },
  };
}
