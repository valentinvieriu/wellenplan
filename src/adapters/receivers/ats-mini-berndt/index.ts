// ATS Mini V4 (SI4735) with H. J. Berndt's firmware.
// http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html

import type { ReceiverProfile } from "../../../ports/index.ts";
import { memTxt, userTxt } from "./export.ts";
import { etmTxt, memoTxt } from "./etm-import.ts";
import { tips } from "./tips.ts";

export function atsMiniBerndt(): ReceiverProfile {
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
    tuningHint({ khz, mode, band }) {
      if (mode === "FM")
        return { stepKhz: 100, mode, bandwidth: "auto", notes: ["Band FM", "AutoMute off"] };
      if (mode === "USB" || mode === "LSB") {
        const notes = ["Band ALL", "AGC on", "Fine-tune with BFO"];
        if (khz >= 4580 && khz <= 4585)
          notes.push("DWD RTTY: the firmware's own reference is 4581.82 kHz USB");
        return { stepKhz: 0.1, mode, bandwidth: "2.2 to 3 kHz", notes };
      }
      return {
        stepKhz: band.kind === "mw" || band.kind === "lw" ? 9 : 5,
        mode,
        bandwidth: "about 4 kHz",
        notes: ["Band ALL", "AGC on", ...(khz >= 1710 ? ["AutoMute off"] : [])],
      };
    },
    exporters: [userTxt, memTxt],
    importers: [etmTxt, memoTxt],
    assistantTips: tips,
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
