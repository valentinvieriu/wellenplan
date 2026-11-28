// Which band-menu preset of the receiver a frequency falls in.

import type { ReceiverPreset } from "./types.ts";

/**
 * The narrowest preset whose range contains `khz` (inclusive). Catch-all
 * presets count only when nothing else contains it. Ties go to the earlier entry.
 */
export function presetFor(
  presets: readonly ReceiverPreset[] | undefined,
  khz: number,
): ReceiverPreset | undefined {
  if (!presets?.length) return undefined;
  let best: ReceiverPreset | undefined;
  for (const p of presets) {
    if (khz < p.fromKhz || khz > p.toKhz) continue;
    if (
      !best ||
      (best.catchAll && !p.catchAll) ||
      (!!best.catchAll === !!p.catchAll && p.toKhz - p.fromKhz < best.toKhz - best.fromKhz)
    )
      best = p;
  }
  return best;
}
