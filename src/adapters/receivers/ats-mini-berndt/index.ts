// ATS Mini V4 (SI4735) with H. J. Berndt's firmware.
// http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html
//
// PHASE-0 STUB: tuning hints only. Exporters (user.txt, mem.txt), the etm.txt
// importer and assistant tips are filled in by the receiver refactor.

import type { ReceiverProfile } from "../../../ports/index.ts";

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
      if (mode === "FM") return { stepKhz: 100, mode, bandwidth: "auto", notes: ["Band FM"] };
      if (mode === "USB" || mode === "LSB")
        return {
          stepKhz: 0.1,
          mode,
          bandwidth: "2.2 to 3 kHz",
          notes: ["Band ALL", "Fine-tune with BFO"],
        };
      return {
        stepKhz: band.kind === "mw" || band.kind === "lw" ? 9 : 5,
        mode,
        bandwidth: "about 4 kHz",
        notes: ["Band ALL", khz < 1710 ? "AGC on" : "AGC on, AutoMute off"],
      };
    },
    exporters: [],
    importers: [],
    assistantTips: {},
    docsPath: "/guide/your-radio",
  };
}
