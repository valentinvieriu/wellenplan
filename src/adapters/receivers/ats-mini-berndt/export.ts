// Exporters: My list -> user.txt (station directory) and mem.txt (memories).
// Formats: docs/receivers/ats-mini-berndt/files.md (user.txt, mem.txt).

import type { Exporter } from "../../../ports/index.ts";
import type { ListItem, Mode, ReceiverPreset } from "../../../domain/types.ts";
import { presetFor } from "../../../domain/presets.ts";
import { asciiFold, shortLabel } from "./labels.ts";

const MAX_SLOT = 64;
/** The radio marks a free memory slot with this frequency. */
const FREE_SLOT = 9999;
/** The firmware copies 18 characters of a label without a terminator; 17 is safe. */
const MAX_LABEL = 17;
const USER_MIN_KHZ = 147;
const USER_MAX_KHZ = 30000;
const USER_MAX_ENTRIES = 1000;
const pad5 = (n: number) => String(Math.round(n)).padStart(5, "0");
const pad2 = (n: number) => String(n).padStart(2, "0");

/** The all-band code, used only when the preset table has no catch-all with an index. */
const ALL_BAND = 19;

/**
 * Which band code mem.txt gets for a non-FM frequency.
 * "preset": the index of the narrowest BAND menu entry that contains it (the catch-all's
 * own index when nothing narrower does). "all": the catch-all's index for everything.
 */
export interface MemBandRule {
  readonly presets: readonly ReceiverPreset[];
  readonly memBand: "preset" | "all";
}

function bandCode(khz: number, rule: MemBandRule): number {
  const all = rule.presets.find((p) => p.catchAll)?.index ?? ALL_BAND;
  if (rule.memBand === "all") return all;
  return presetFor(rule.presets, khz)?.index ?? all;
}

/** mem.txt fields for one entry: FM = band 0, mode 0, 10 kHz units; the rest by `rule`. */
export function memFields(kind: ListItem["kind"], khz: number, mode: Mode, rule: MemBandRule) {
  if (kind === "fm" || mode === "FM") return { freq: Math.round(khz / 10), band: 0, mode: 0 };
  return {
    freq: Math.round(khz),
    band: bandCode(khz, rule),
    mode: mode === "LSB" ? 1 : mode === "USB" ? 2 : 3,
  };
}

/** One mem.txt line (also used for the single-line preview in the drawer). */
export function memLine(
  slot: number,
  item: Pick<ListItem, "kind" | "khz" | "mode">,
  rule: MemBandRule,
): string {
  const f = memFields(item.kind, item.khz, item.mode, rule);
  return `${pad2(slot)},${pad5(f.freq)},${f.band},${f.mode},0`;
}

/** One user.txt line. */
export function userLine(khz: number, label: string): string {
  return `${Math.round(khz)},${shortLabel(label)}`;
}

export const userTxt: Exporter = {
  id: "user-txt",
  label: "Station list (user.txt)",
  filename: "user.txt",
  build(items) {
    const warnings: string[] = [];
    const byKhz = new Map<number, string[]>();
    let skipped = 0;
    for (const it of items) {
      if (it.kind !== "broadcast") {
        skipped++;
        continue;
      }
      const k = Math.round(it.khz);
      const l = byKhz.get(k) ?? [];
      const lab = asciiFold(it.label);
      if (lab && !l.includes(lab)) l.push(lab);
      byKhz.set(k, l);
    }
    if (skipped)
      warnings.push(
        `${skipped} FM or activity item(s) skipped: user.txt holds AM/SW broadcasts only (use mem.txt for those).`,
      );
    const all = [...byKhz.entries()].sort((a, b) => a[0] - b[0]);
    const inRange = all.filter(([k]) => k >= USER_MIN_KHZ && k <= USER_MAX_KHZ);
    if (inRange.length < all.length)
      warnings.push(
        `${all.length - inRange.length} station(s) left out: user.txt takes ${USER_MIN_KHZ} to ${USER_MAX_KHZ} kHz.`,
      );
    if (inRange.length > USER_MAX_ENTRIES)
      warnings.push(
        `${inRange.length - USER_MAX_ENTRIES} station(s) left out: user.txt holds at most ${USER_MAX_ENTRIES}.`,
      );
    const lines = inRange.slice(0, USER_MAX_ENTRIES).map(([k, labels]) => {
      if (labels.length === 0) warnings.push(`${k} kHz has no usable label.`);
      return `${k},${labels.length === 1 ? shortLabel(labels[0]) : shortLabel(labels.join("/"), MAX_LABEL)}`;
    });
    if (lines.length)
      warnings.push(
        "user.txt replaces the whole station directory on the radio: back up your old user.txt first.",
      );
    return { text: ["9998", ...lines].join("\n"), warnings };
  },
};

export function memTxt(rule: MemBandRule): Exporter {
  return {
    id: "mem-txt",
    label: "Memories (mem.txt)",
    filename: "mem.txt",
    options: [{ id: "firstSlot", label: "First memory slot", min: 1, max: MAX_SLOT, default: 50 }],
    build(items, options) {
      const warnings: string[] = [];
      const raw = options?.firstSlot ?? 50;
      const first = Math.min(MAX_SLOT, Math.max(1, Math.round(raw)));
      const seen = new Set<string>();
      const sorted = [...items]
        .sort((a, b) => a.khz - b.khz)
        .filter((it) => memFields(it.kind, it.khz, it.mode, rule).freq !== FREE_SLOT)
        .filter((it) => {
          const f = memFields(it.kind, it.khz, it.mode, rule);
          const k = `${f.band}:${f.freq}:${f.mode}`;
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
      const dropped = items.filter(
        (it) => memFields(it.kind, it.khz, it.mode, rule).freq === FREE_SLOT,
      ).length;
      if (dropped)
        warnings.push(
          `${dropped} item(s) left out: the radio marks a free slot with the frequency ${FREE_SLOT}, so an entry at ${FREE_SLOT} kHz or 99.99 MHz would count as empty.`,
        );
      const room = MAX_SLOT - first + 1;
      if (sorted.length > room)
        warnings.push(
          `${sorted.length - room} item(s) do not fit: slots ${first} to ${MAX_SLOT} hold ${room}. They were left out.`,
        );
      const lines = sorted.slice(0, room).map((it, i) => memLine(first + i, it, rule));
      if (lines.length)
        warnings.push(
          `Slots ${first} to ${first + lines.length - 1} will be overwritten; other slots stay. Back up memo.txt first (Backlight 51 + Freeze) and check which slots are free.`,
        );
      if (lines.length && rule.memBand === "preset") {
        const names = new Map(rule.presets.map((p) => [p.index, p.label]));
        const codes = [
          ...new Set(
            sorted.slice(0, room).map((it) => memFields(it.kind, it.khz, it.mode, rule).band),
          ),
        ].sort((a, b) => a - b);
        warnings.push(
          `Band codes follow the radio's BAND menu (${codes.map((c) => `${c} = ${names.get(c) ?? "?"}`).join(", ")}).`,
        );
      }
      return { text: ["9999", ...lines].join("\n"), warnings };
    },
  };
}
