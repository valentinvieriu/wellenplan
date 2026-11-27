// Exporters: My list -> user.txt (station directory) and mem.txt (memories).
// Formats: docs/receivers/ats-mini-berndt/files.md (user.txt, mem.txt).

import type { Exporter } from "../../../ports/index.ts";
import type { ListItem, Mode } from "../../../domain/types.ts";
import { asciiFold, shortLabel } from "./labels.ts";

const MAX_SLOT = 64;
const pad5 = (n: number) => String(Math.round(n)).padStart(5, "0");
const pad2 = (n: number) => String(n).padStart(2, "0");

/** mem.txt fields for one entry: FM = band 0, mode 0, 10 kHz units; the rest band ALL (19). */
export function memFields(kind: ListItem["kind"], khz: number, mode: Mode) {
  if (kind === "fm" || mode === "FM") return { freq: Math.round(khz / 10), band: 0, mode: 0 };
  return { freq: Math.round(khz), band: 19, mode: mode === "LSB" ? 1 : mode === "USB" ? 2 : 3 };
}

/** One mem.txt line (also used for the single-line preview in the drawer). */
export function memLine(slot: number, item: Pick<ListItem, "kind" | "khz" | "mode">): string {
  const f = memFields(item.kind, item.khz, item.mode);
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
    const lines = [...byKhz.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([k, labels]) => {
        if (labels.length === 0) warnings.push(`${k} kHz has no usable label.`);
        return `${k},${labels.length === 1 ? shortLabel(labels[0]) : shortLabel(labels.join("/"), 18)}`;
      });
    if (lines.length)
      warnings.push(
        "user.txt replaces the whole station directory on the radio: back up stations.txt first.",
      );
    return { text: ["9998", ...lines].join("\n"), warnings };
  },
};

export const memTxt: Exporter = {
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
      .filter((it) => {
        const f = memFields(it.kind, it.khz, it.mode);
        const k = `${f.band}:${f.freq}:${f.mode}`;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
    const room = MAX_SLOT - first + 1;
    if (sorted.length > room)
      warnings.push(
        `${sorted.length - room} item(s) do not fit: slots ${first} to ${MAX_SLOT} hold ${room}. They were left out.`,
      );
    const lines = sorted.slice(0, room).map((it, i) => memLine(first + i, it));
    if (lines.length)
      warnings.push(
        `Slots ${first} to ${first + lines.length - 1} will be overwritten; other slots stay. Back up memo.txt first (Backlight 51 + Freeze) and check which slots are free.`,
      );
    return { text: ["9999", ...lines].join("\n"), warnings };
  },
};
