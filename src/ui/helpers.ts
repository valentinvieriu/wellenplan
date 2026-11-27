// Small pure helpers shared by the planner components.
import type {
  Activity,
  FmStation,
  Level,
  PredictionSample,
  Slot,
  Window,
} from "../domain/types.ts";

// ---------------------------------------------------------------- selection

export type Selection =
  | { kind: "slot"; slot: Slot }
  | { kind: "activity"; activity: Activity }
  | { kind: "fm"; station: FmStation };

export function slotKey(s: Slot): string {
  return `${s.broadcast.id}@${s.from.getTime()}`;
}

export function selectionKey(sel: Selection | undefined): string | undefined {
  if (!sel) return undefined;
  if (sel.kind === "slot") return slotKey(sel.slot);
  if (sel.kind === "activity") return `act:${sel.activity.id}`;
  return `fm:${sel.station.mhz}`;
}

// -------------------------------------------------------------------- time

const pad2 = (n: number) => String(n).padStart(2, "0");

export function fmtLocal(d: Date): string {
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
export function fmtUtc(d: Date): string {
  return `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
}
export function fmtMinutes(m: number): string {
  const mm = ((m % 1440) + 1440) % 1440;
  return `${pad2(Math.floor(mm / 60))}:${pad2(mm % 60)}`;
}
export function fmtDay(d: Date): string {
  return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}
export function dateInputValue(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export interface Preset {
  id: string;
  label: string;
  startHour: number;
  endHour: number;
}
export const PRESETS: readonly Preset[] = [
  { id: "evening", label: "Evening 17–01", startHour: 17, endHour: 25 },
  { id: "late", label: "Late 20–02", startHour: 20, endHour: 26 },
  { id: "night", label: "Night 00–06", startHour: 0, endHour: 6 },
  { id: "day", label: "Full day 00–24", startHour: 0, endHour: 24 },
];

/** Local-time window: `endHour` may exceed 24 to roll into the next day. */
export function makeWindow(dateStr: string, preset: Preset): Window {
  const [y, m, d] = dateStr.split("-").map(Number);
  return {
    from: new Date(y, m - 1, d, preset.startHour, 0, 0, 0),
    to: new Date(y, m - 1, d, preset.endHour, 0, 0, 0),
  };
}

// --------------------------------------------------------------------- geo

const rad = (d: number) => (d * Math.PI) / 180;

export function distKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
}
export function bearing(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLon = rad(lon2 - lon1);
  const y = Math.sin(dLon) * Math.cos(rad(lat2));
  const x =
    Math.cos(rad(lat1)) * Math.sin(rad(lat2)) -
    Math.sin(rad(lat1)) * Math.cos(rad(lat2)) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}
const POINTS = [
  "N",
  "NNE",
  "NE",
  "ENE",
  "E",
  "ESE",
  "SE",
  "SSE",
  "S",
  "SSW",
  "SW",
  "WSW",
  "W",
  "WNW",
  "NW",
  "NNW",
];
export function compass(deg: number): string {
  return POINTS[Math.round(deg / 22.5) % 16];
}

// ------------------------------------------------------------------ levels

export const LEVEL_RANK: Record<Level, number> = { unlikely: 0, possible: 1, likely: 2 };
export const LEVEL_LABEL: Record<Level, string> = {
  likely: "Likely",
  possible: "Possible",
  unlikely: "Unlikely",
};
export const levelColor = (l: Level) => `var(--ex-${l})`;
export const levelSoft = (l: Level) => `var(--ex-${l}-soft)`;

/**
 * CSS gradient that follows the level of each sample over time, as soft fills
 * (blocks) or solid colours (thin strips). `dir` is the direction time runs in.
 */
export function levelGradient(
  samples: readonly PredictionSample[],
  from: Date,
  to: Date,
  dir: "right" | "bottom",
  solid = false,
): string {
  const span = Math.max(1, to.getTime() - from.getTime());
  const stops: { level: Level; start: number; end: number }[] = [];
  const n = samples.length;
  for (let i = 0; i < n; i++) {
    const t = samples[i].at.getTime();
    const prev = i === 0 ? from.getTime() : (samples[i - 1].at.getTime() + t) / 2;
    const next = i === n - 1 ? to.getTime() : (samples[i + 1].at.getTime() + t) / 2;
    const level = samples[i].prediction.level;
    const start = Math.max(0, Math.min(100, ((prev - from.getTime()) / span) * 100));
    const end = Math.max(0, Math.min(100, ((next - from.getTime()) / span) * 100));
    const last = stops[stops.length - 1];
    if (last && last.level === level) last.end = end;
    else stops.push({ level, start, end });
  }
  if (!stops.length) stops.push({ level: "unlikely", start: 0, end: 100 });
  const c = solid ? levelColor : levelSoft;
  return `linear-gradient(to ${dir}, ${stops
    .map((s) => `${c(s.level)} ${s.start.toFixed(1)}% ${s.end.toFixed(1)}%`)
    .join(", ")})`;
}

export function bestLevelOf(samples: readonly PredictionSample[]): Level {
  let best: Level = "unlikely";
  for (const s of samples)
    if (LEVEL_RANK[s.prediction.level] > LEVEL_RANK[best]) best = s.prediction.level;
  return best;
}

/** The sample to explain: the one at "now" when inside, else the best one. */
export function focusSample(
  samples: readonly PredictionSample[],
  now = new Date(),
): PredictionSample | undefined {
  if (!samples.length) return undefined;
  const t = now.getTime();
  if (t >= samples[0].at.getTime()) {
    let cur = samples[0];
    for (const s of samples) if (s.at.getTime() <= t) cur = s;
    const last = samples[samples.length - 1];
    if (cur !== last || t - last.at.getTime() < 3600_000) return cur;
  }
  return samples.reduce((a, b) => (b.prediction.score > a.prediction.score ? b : a));
}

// ------------------------------------------------------------------ labels

/** "Ukrainian: Ukraine (32m), …" → "Ukrainian"; "Spanish/Castellano" → "Spanish". */
export function shortName(label: string): string {
  return label.split(/[:(/]/)[0].trim() || label;
}

/** Short language name for a schedule's language field, which may list several codes ("D,E"). */
export function langShort(labels: Readonly<Record<string, string>>, code: string): string {
  return code
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean)
    .map((c) => shortName(labels[c] ?? c))
    .join(" + ");
}

// -------------------------------------------------------------------- beam

/**
 * True when the broadcast is aimed at the listener's region: its target tags
 * overlap the region's tags, or the best sample has a "target-match" reason.
 */
export function isBeamedHere(slot: Slot, regionTags: readonly string[]): boolean {
  if (slot.broadcast.target.tags.some((t) => regionTags.includes(t))) return true;
  let best: PredictionSample | undefined;
  for (const s of slot.samples) if (!best || s.prediction.score > best.prediction.score) best = s;
  return !!best?.prediction.reasons.some((r) => r.code === "target-match");
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

// ----------------------------------------------------------------- filters

export interface Filters {
  text: string;
  level: "all" | "possible" | "likely";
  langs: string[];
  beamed: boolean;
  modes: { AM: boolean; FM: boolean; SSB: boolean };
}
export const defaultFilters = (): Filters => ({
  text: "",
  level: "possible",
  langs: [],
  beamed: false,
  modes: { AM: true, FM: true, SSB: true },
});
export const modeGroup = (m: "AM" | "FM" | "USB" | "LSB"): "AM" | "FM" | "SSB" =>
  m === "AM" ? "AM" : m === "FM" ? "FM" : "SSB";

/** Offer a text as a file download (a normal browser; some sandboxes block this). */
export function downloadText(filename: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
