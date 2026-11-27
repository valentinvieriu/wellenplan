// Importers for files the radio exports: etm.txt (scan) and memo.txt (memories).

import type { Importer } from "../../../ports/index.ts";
import type { ImportedStation, Mode } from "../../../domain/types.ts";

const FM_MIN = 6400;
const FM_MAX = 10800;
const inFmRange = (v: number) => v >= FM_MIN && v <= FM_MAX;

const lines = (text: string) => text.replace(/^﻿/, "").split(/\r\n|\r|\n/);

interface Row {
  pi?: string;
  name?: string;
  value: number;
  level: number;
}

/**
 * `01 D312 Bayern 2  8840  45` or `15 0000           9550  88`; PI-less `01 9550 45` also accepted.
 * Some firmware builds fence the 8-character RDS name with `+`: `01 D312 +Bayern 2+  8840  45`.
 */
function parseRow(line: string): Row | undefined {
  const m = /^\s*\d+\s+([0-9A-Fa-f]{4})(?:\s+(.*?))?\s+(\d+)\s+(\d+)\s*$/.exec(line);
  if (m) {
    const pi = m[1].toUpperCase();
    const name = m[2]?.replace(/^\+([^+]*)\+$/, "$1").trim();
    return {
      pi: pi === "0000" ? undefined : pi,
      name: name || undefined,
      value: +m[3],
      level: +m[4],
    };
  }
  const n = /^\s*\d+\s+(\d+)\s+(\d+)\s*$/.exec(line);
  if (n) return { value: +n[1], level: +n[2] };
  return undefined;
}

export const etmTxt: Importer = {
  id: "etm-txt",
  label: "ETM scan (etm.txt)",
  accept: ".txt",
  parse(text) {
    const rows = lines(text)
      .map(parseRow)
      .filter((r): r is Row => !!r);
    // FM values are 10 kHz units (6400 to 10800), AM values are kHz and can overlap that range
    // (6975 kHz). A file is read as FM when every row fits the FM range; rows with RDS data
    // are FM regardless.
    const fmFile = rows.length > 0 && rows.every((r) => inFmRange(r.value));
    return rows.map((r): ImportedStation => {
      const fm = !!r.pi || !!r.name || (fmFile && inFmRange(r.value));
      const base = {
        level: r.level,
        ...(r.name ? { label: r.name } : {}),
        ...(r.pi ? { pi: r.pi } : {}),
      };
      return fm
        ? { khz: r.value * 10, mode: "FM", ...base }
        : { khz: r.value, mode: "AM", ...base };
    });
  },
};

export const memoTxt: Importer = {
  id: "memo-txt",
  label: "Memories (memo.txt)",
  accept: ".txt",
  parse(text) {
    const out: ImportedStation[] = [];
    for (const line of lines(text)) {
      const m = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*-?\d+\s*)?$/.exec(line);
      if (!m) continue;
      const [slot, freq, band, code] = [+m[1], +m[2], +m[3], +m[4]];
      if (slot === 9999 || slot < 1) continue;
      const label = `Mem ${String(slot).padStart(2, "0")}`;
      if (band === 0) {
        out.push({ khz: freq * 10, mode: "FM", label });
        continue;
      }
      if (freq === 9999) continue; // the firmware's "free slot" marker
      const mode: Mode = code === 1 ? "LSB" : code === 2 ? "USB" : "AM";
      out.push({ khz: freq, mode, label });
    }
    return out;
  },
};
