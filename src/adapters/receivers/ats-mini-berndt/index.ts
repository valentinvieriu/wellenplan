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
