// Small pure helpers shared by the planner components.
import type {
  Activity,
  Broadcast,
  FmStation,
  Level,
  Place,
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

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const KEYWORDS: Record<string, string> = {
  irr: "irregular",
  alt: "alternate days",
  test: "test transmission",
  tent: "tentative",
};

/** EiBi days field in plain words. Local weekday may differ from the UTC one. */
export function daysText(days: string): string {
  if (!days) return "Daily";
  if (KEYWORDS[days]) return KEYWORDS[days];
  if (/^\d+$/.test(days)) {
    return (
      days
        .split("")
        .map((c) => DAY_NAMES[Number(c) - 1] ?? c)
        .join(", ") + " (UTC days)"
    );
  }
  if (/^(Mo|Tu|We|Th|Fr|Sa|Su)(-|$)/.test(days) || /^[A-Z][a-z]/.test(days))
    return `${days} (UTC days)`;
  return days;
}

export function lastHeardText(mmyy?: string): string | undefined {
  if (!mmyy || mmyy.length !== 4) return mmyy;
  return `${mmyy.slice(0, 2)}/20${mmyy.slice(2)}`;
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
 * Horizontal gradient (CSS background) for a block: a thin solid strip at the
 * bottom plus a soft fill, both following the level of each sample over time.
 */
export function gradientFor(samples: readonly PredictionSample[], from: Date, to: Date): string {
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
  const build = (c: (l: Level) => string) =>
    `linear-gradient(to right, ${stops
      .map((s) => `${c(s.level)} ${s.start.toFixed(1)}% ${s.end.toFixed(1)}%`)
      .join(", ")})`;
  return `${build(levelColor)} left bottom / 100% 3px no-repeat, ${build(levelSoft)}`;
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

// -------------------------------------------------------------- region/beam

/** Crude region name for a place; matched against EiBi target names. */
export function regionFor(p: Place): string | undefined {
  const { lat, lon } = p;
  if (lat > 34 && lat < 72 && lon > -25 && lon < 45) return "Europe";
  if (lat > 5 && lon > -170 && lon < -50) return "America";
  if (lat < 15 && lon > -90 && lon < -30) return "America";
  if (lat > -36 && lat < 38 && lon > -20 && lon < 52) return "Africa";
  if (lat > 12 && lat < 45 && lon > 25 && lon < 62) return "Middle East";
  if (lon >= 60 && lat > -12) return "Asia";
  if (lat < -10 && lon > 110) return "Australia";
  return undefined;
}

/** True when the broadcast is aimed at the listener's region. One place for this rule. */
export function isBeamedHere(
  slot: Slot,
  targetName: string,
  region: string | undefined,
  sample?: PredictionSample,
): boolean {
  const reasons = (sample ?? focusSample(slot.samples))?.prediction.reasons ?? [];
  if (reasons.some((r) => r.effect > 0 && /target|beam|aimed|directed/i.test(r.text))) return true;
  if (region && targetName.toLowerCase().includes(region.toLowerCase())) return true;
  return false;
}

// -------------------------------------------------------------- name tools

const FOLD: Record<string, string> = {
  ß: "ss",
  æ: "ae",
  Æ: "AE",
  ø: "o",
  Ø: "O",
  œ: "oe",
  Œ: "OE",
  đ: "d",
  Đ: "D",
  ł: "l",
  Ł: "L",
  ı: "i",
  þ: "th",
};
/** ASCII-fold umlauts and accents, drop commas and control characters. */
export function asciiFold(s: string): string {
  return s
    .replace(/[ßæÆøØœŒđĐłŁıþ]/g, (c) => FOLD[c] ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/,/g, " ")
    .replace(/[^\x20-\x7e]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
export function shortLabel(name: string, max = 16): string {
  const s = asciiFold(name);
  return s.length <= max ? s : s.slice(0, max).trim();
}

// ---------------------------------------------------------- receiver lines

const pad5 = (n: number) => String(Math.round(n)).padStart(5, "0");
const pad2s = (n: number) => String(n).padStart(2, "0");

export interface ListItem {
  /** Dedup key for the list: kind + frequency. */
  key: string;
  kind: "broadcast" | "fm" | "activity";
  /** AM/SW frequency in kHz, or FM in MHz*1000 for sorting (kHz scale). */
  khz: number;
  label: string;
  /** mem.txt fields. */
  memFreq: number;
  memBand: number;
  memMode: number;
}

export function memFields(kind: ListItem["kind"], khz: number, mode: "AM" | "FM" | "USB" | "LSB") {
  if (kind === "fm") return { memFreq: Math.round(khz / 10), memBand: 0, memMode: 0 };
  const memMode = mode === "LSB" ? 1 : mode === "USB" ? 2 : 3;
  return { memFreq: Math.round(khz), memBand: 19, memMode };
}

export function memLine(
  slot: number,
  it: Pick<ListItem, "memFreq" | "memBand" | "memMode">,
): string {
  return `${pad2s(slot)},${pad5(it.memFreq)},${it.memBand},${it.memMode},0`;
}
export function userLine(khz: number, label: string): string {
  return `${Math.round(khz)},${shortLabel(label)}`;
}

export function buildUserTxt(items: readonly ListItem[]): string {
  const byKhz = new Map<number, string[]>();
  for (const it of items) {
    if (it.kind !== "broadcast") continue;
    const k = Math.round(it.khz);
    const l = byKhz.get(k) ?? [];
    const lab = asciiFold(it.label);
    if (lab && !l.includes(lab)) l.push(lab);
    byKhz.set(k, l);
  }
  const lines = [...byKhz.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(
      ([k, labels]) =>
        `${k},${labels.length === 1 ? shortLabel(labels[0]) : shortLabel(labels.join("/"), 18)}`,
    );
  return ["9998", ...lines].join("\n");
}

export function buildMemTxt(
  items: readonly ListItem[],
  startSlot: number,
): { text: string; overflow: boolean } {
  const seen = new Set<string>();
  const sorted = [...items]
    .sort((a, b) => a.khz - b.khz)
    .filter((it) => {
      const k = `${it.memBand}:${it.memFreq}:${it.memMode}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  const lines = sorted.map((it, i) => memLine(startSlot + i, it));
  const overflow = startSlot + sorted.length - 1 > 64;
  return { text: ["9999", ...lines].join("\n"), overflow };
}

// ------------------------------------------------------------- persistence

export function loadJson<T>(key: string): T | undefined {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}
export function saveJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be blocked */
  }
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

export function metreBandLabel(b: Broadcast, bandLabel: string): string {
  return `${b.khz} kHz (${bandLabel})`;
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
