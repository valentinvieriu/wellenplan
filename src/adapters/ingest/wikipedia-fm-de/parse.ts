// Parser for the table in the German Wikipedia "Liste der UKW-Hörfunksender in
// Deutschland" (HTML as returned by the MediaWiki parse API). No DOM: the table is
// regular enough for a small tokenizer. Handles rowspan/colspan by filling a grid.

import type { FmEntry } from "../../../domain/types.ts";

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

/** Cell HTML to plain text: footnote refs and tags dropped, entities decoded, whitespace folded. */
export function cellText(html: string): string {
  return decodeEntities(
    html
      .replace(/<sup\b[\s\S]*?<\/sup>/gi, "")
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<[^>]+>/g, "")
      .replace(/&#91;[^&]*&#93;/g, ""),
  )
    .replace(/\[\d+\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** The rows of the first table as plain-text cells, rowspan and colspan expanded. */
export function tableRows(html: string): string[][] {
  const start = html.indexOf("<table");
  const end = html.indexOf("</table>", start);
  if (start < 0) return [];
  const table = html.slice(start, end < 0 ? undefined : end);
  const rows: string[][] = [];
  const carry: { text: string; left: number }[] = []; // rowspan carry per column
  for (const tr of table.split(/<tr\b[^>]*>/i).slice(1)) {
    const row: string[] = [];
    let col = 0;
    const fill = () => {
      while (carry[col]?.left > 0) {
        row[col] = carry[col].text;
        carry[col].left--;
        col++;
      }
    };
    for (const m of tr.matchAll(/<(td|th)\b([^>]*)>([\s\S]*?)(?=<\/t[dh]>|<t[dh]\b|$)/gi)) {
      fill();
      const text = cellText(m[3]);
      const rs = Number(/rowspan="?(\d+)/i.exec(m[2])?.[1] ?? 1);
      const cs = Number(/colspan="?(\d+)/i.exec(m[2])?.[1] ?? 1);
      for (let i = 0; i < cs; i++) {
        row[col] = text;
        if (rs > 1) carry[col] = { text, left: rs - 1 };
        col++;
      }
    }
    fill();
    if (row.length) rows.push(row);
  }
  return rows;
}

/** "48°15'02 N 11°45'03 O" or `50°3'20" N 8°44'46" O` (O = Ost, W = West). */
export function parseDms(s: string): { lat: number; lon: number } | undefined {
  const m =
    /(\d+)\s*°\s*(\d+)?\s*['′]?\s*(\d+(?:[.,]\d+)?)?\s*["″]?\s*([NS])[\s,;]+(\d+)\s*°\s*(\d+)?\s*['′]?\s*(\d+(?:[.,]\d+)?)?\s*["″]?\s*([OEW])/i.exec(
      s,
    );
  if (!m) return undefined;
  const deg = (d: string, mi?: string, se?: string) =>
    Number(d) + Number(mi ?? 0) / 60 + Number((se ?? "0").replace(",", ".")) / 3600;
  const lat = deg(m[1], m[2], m[3]) * (m[4].toUpperCase() === "S" ? -1 : 1);
  const lon = deg(m[5], m[6], m[7]) * (m[8].toUpperCase() === "W" ? -1 : 1);
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return undefined;
  return { lat: Math.round(lat * 1e4) / 1e4, lon: Math.round(lon * 1e4) / 1e4 };
}

const num = (s: string): number | undefined => {
  const n = Number(s.replace(",", ".").replace(/[^\d.]/g, ""));
  return s.trim() && Number.isFinite(n) ? n : undefined;
};

export function parsePolarization(s: string): FmEntry["polarization"] {
  const t = s.toLowerCase();
  if (t.startsWith("horiz")) return "h";
  if (t.startsWith("vert")) return "v";
  if (t.startsWith("zirk") || t.startsWith("gemischt") || t === "c" || t === "m") return "m";
  return undefined;
}

/** Parses the list's table into FmEntry rows; rows without frequency or coordinates are skipped. */
export function parseStations(html: string): { stations: FmEntry[]; skipped: number } {
  const rows = tableRows(html);
  const header = rows.findIndex((r) => /Frequenz/i.test(r[0] ?? ""));
  const stations: FmEntry[] = [];
  let skipped = 0;
  for (const r of rows.slice(header + 1)) {
    const mhz = num(r[0] ?? "");
    const pos = parseDms(r[4] ?? "");
    const name = (r[1] ?? "").replace(/\s*\?$/, "").trim();
    // Drive-in cinema sound (Film-Begleitton) is not a radio programme.
    if (mhz === undefined || mhz < 87 || mhz > 108.5 || !pos || /^Film-Begleitton/i.test(name)) {
      skipped++;
      continue;
    }
    const erpKw = num(r[5] ?? "");
    const pol = parsePolarization(r[6] ?? "");
    const site = r[3] || undefined;
    stations.push({
      mhz,
      name: name || "Unknown programme",
      ...(site ? { site } : {}),
      lat: pos.lat,
      lon: pos.lon,
      ...(erpKw !== undefined && erpKw > 0 ? { erpKw } : {}),
      ...(pol ? { polarization: pol } : {}),
      ...(r[2] ? { region: r[2] } : {}),
      verified: "listed",
      source: "de.wikipedia",
    });
  }
  return { stations, skipped };
}
