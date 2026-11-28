// The band menu of the ATS Mini with Berndt's firmware (20 entries, kHz).
// Read from the author's public firmware images, builds of Feb and Nov 2026.
// After a firmware update, `vp run firmware -- <image>` (scripts/firmware-info.ts)
// prints the table of the new build: compare it with this one and edit the
// entries, or pass another table to atsMiniBerndt({ presets }) in wellenplan.config.ts.
// See docs/receivers/ats-mini-berndt/bands.md. `index` is the position in the menu.
// The last entry is called "ALL" in the Feb build and "SW" in the Nov 2026 build.

import type { ReceiverPreset } from "../../../domain/types.ts";

const table: readonly [string, number, number][] = [
  ["FM", 64000, 108000],
  ["MW1", 150, 1720],
  ["MW2", 486, 1701],
  ["MW3", 1700, 3500],
  ["80M", 3500, 4000],
  ["SW1", 4000, 5510],
  ["SW2", 5500, 6500],
  ["40M", 6500, 7300],
  ["SW3", 7200, 9010],
  ["SW4", 9000, 11000],
  ["SW5", 11100, 13000],
  ["SW6", 13000, 14000],
  ["20M", 14000, 15000],
  ["SW7", 15000, 17000],
  ["SW8", 17000, 18000],
  ["15M", 20000, 21400],
  ["SW9", 21400, 22800],
  ["CB", 26000, 28000],
  ["10M", 28000, 30000],
  ["ALL", 145, 30000],
];

export const atsMiniBerndtPresets: readonly ReceiverPreset[] = table.map(
  ([label, fromKhz, toKhz], index) => ({
    label,
    fromKhz,
    toKhz,
    index,
    ...(label === "ALL" ? { catchAll: true } : {}),
  }),
);
