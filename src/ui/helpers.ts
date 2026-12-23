// Small pure helpers shared by the planner components.
import type {
  Activity,
  FmStation,
  Level,
  PredictionSample,
  Site,
  Slot,
  Window,
} from "../domain/types.ts";
import { codeName, shortName } from "../domain/schedule.ts";
import { sunTimes } from "../domain/sun.ts";
import { fmKey } from "../app/fm.ts";

// ---------------------------------------------------------------- selection

export type Selection =
  | { kind: "slot"; slot: Slot }
  | { kind: "activity"; activity: Activity }
  | { kind: "fm"; station: FmStation }
  /** A frequency with nothing on it right now. */
  | { kind: "khz"; khz: number };

export function slotKey(s: Slot): string {
  return `${s.broadcast.id}@${s.from.getTime()}`;
}

export function selectionKey(sel: Selection | undefined): string | undefined {
  if (!sel) return undefined;
  if (sel.kind === "slot") return slotKey(sel.slot);
  if (sel.kind === "activity") return `act:${sel.activity.id}`;
  if (sel.kind === "khz") return `khz:${sel.khz}`;
  return fmSelKey(sel.station);
}
/** The place without the note that it is the default one. */
export const placeName = (label: string): string => label.replace(" (default)", "");
/** "6180" or, for FM, "95.5". */
export const fmtKhz = (khz: number): string =>
  khz >= 87_500 ? (khz / 1000).toFixed(1) : String(khz);
export const unitOf = (khz: number): string => (khz >= 87_500 ? "MHz" : "kHz");
export const fmSelKey = (st: FmStation): string => `fm:${fmKey(st)}`;

/** The proximity colour of an FM station; neutral when its transmitter is not known. */
export const fmColor = (st: FmStation): string =>
  st.transmitter ? `var(--ex-fm-${st.transmitter.proximity})` : "var(--vp-c-text-3)";
/** CSS class for the proximity tier: "near", "regional", "distant" or "unknown". */
export const fmTier = (st: FmStation): string => st.transmitter?.proximity ?? "unknown";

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

/** How many hours the schedule shows, and how many of them lie before the selected time. */
export const WINDOW_HOURS = 12;
const LEAD_HOURS = 1;
const HOUR = 3600_000;

/**
 * The window around a moment: from the top of its hour, minus the lead, for
 * WINDOW_HOURS. No calendar dates, so midnight is not an edge.
 */
export function windowAround(t: Date, hours = WINDOW_HOURS): Window {
  const top = new Date(t);
  top.setMinutes(0, 0, 0);
  const from = new Date(top.getTime() - LEAD_HOURS * HOUR);
  return { from, to: new Date(from.getTime() + hours * HOUR) };
}

/**
 * Where "Tonight" starts: an hour before sunset of the evening in progress or
 * ahead (until 06:00 local, that is the previous day's), on a 5-minute mark.
 * Without a sunset (polar day or night) it is 17:00.
 */
export function tonightStart(lat: number, lon: number, now: Date): Date {
  const ref = new Date(now.getTime() - 6 * HOUR);
  const noon = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate(), 12);
  const sunset = sunTimes(lat, lon, noon).sunset;
  const t = sunset
    ? sunset.getTime() - HOUR
    : new Date(ref.getFullYear(), ref.getMonth(), ref.getDate(), 17).getTime();
  return new Date(Math.floor(t / (5 * 60_000)) * 5 * 60_000);
}

/** Night at the place (dusk to dawn) inside the window, as 0..1 fractions of it. */
export function nightSpans(lat: number, lon: number, win: Window): { a: number; b: number }[] {
  const w0 = win.from.getTime();
  const span = Math.max(1, win.to.getTime() - w0);
  const frac = (t: number) => (t - w0) / span;
  const events: { t: number; kind: "dusk" | "dawn" }[] = [];
  for (let d = -1; d <= Math.ceil(span / (24 * HOUR)) + 1; d++) {
    const s = sunTimes(lat, lon, new Date(w0 + d * 24 * HOUR));
    const dusk = s.dusk ?? s.sunset;
    const dawn = s.dawn ?? s.sunrise;
    if (dusk) events.push({ t: dusk.getTime(), kind: "dusk" });
    if (dawn) events.push({ t: dawn.getTime(), kind: "dawn" });
  }
  events.sort((x, y) => x.t - y.t);
  const out: { a: number; b: number }[] = [];
  for (let i = 0; i < events.length; i++) {
    if (events[i].kind !== "dusk") continue;
    const dawn = events.slice(i + 1).find((e) => e.kind === "dawn");
    if (!dawn) continue;
    const a = Math.max(frac(events[i].t), 0);
    const b = Math.min(frac(dawn.t), 1);
    if (b > a) out.push({ a, b });
  }
  return out;
}

/** The value of an `<input type="datetime-local">` for a local time. */
export function dateTimeInputValue(d: Date): string {
  return `${dateInputValue(d)}T${fmtLocal(d)}`;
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

/** "Emirler, Turkey"; for a position averaged over a country, "Somewhere in Turkey". */
export function siteName(site: Site, countries: Readonly<Record<string, string>>): string {
  const country = shortName(codeName(countries, site.country));
  const name = site.name.replace(/\s*\d+\s*kW\b/u, "");
  return /centroid/u.test(name) ? `Somewhere in ${country}` : `${name}, ${country}`;
}

// ------------------------------------------------------------------ levels

export const LEVEL_RANK: Record<Level, number> = { unlikely: 0, possible: 1, likely: 2 };
export const LEVEL_LABEL: Record<Level, string> = {
  likely: "Likely",
  possible: "Possible",
  unlikely: "Unlikely",
};
export const levelColor = (l: Level) => `var(--ex-${l})`;
export const levelSoft = (l: Level) => `var(--ex-${l}-fill)`;

/**
 * CSS gradient that follows the level of each sample over time, as fills behind text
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
    // A sample takes effect at its timestamp, just as on the dial.
    const prev = i === 0 ? from.getTime() : t;
    const next = i === n - 1 ? to.getTime() : samples[i + 1].at.getTime();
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

/** The sample to explain: the one at the selected time when inside, else the best one. */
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

/** "1 station", "3 stations". */
export const plural = (n: number, one: string, many = `${one}s`): string =>
  `${n.toLocaleString()} ${n === 1 ? one : many}`;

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

/** Use the model's verdict for this time, including a registered beam that
 * misses the listener. Only fall back to region tags without a verdict. */
export function isBeamedHere(slot: Slot, regionTags: readonly string[], at?: Date): boolean {
  const sample =
    at && slot.from <= at && at < slot.to
      ? focusSample(slot.samples, at)
      : slot.samples.find((s) => s.prediction.score === slot.best);
  const target = sample?.prediction.reasons.find(
    (r) => r.code === "target-match" || r.code === "target-elsewhere",
  );
  return target
    ? target.code === "target-match"
    : slot.broadcast.target.tags.some((t) => regionTags.includes(t));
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
  /** A search applied to the list; it looks through every band and kind. */
  text: string;
  level: "all" | "possible" | "likely";
  /** Language keys; empty means every language. */
  langs: string[];
  beamed: boolean;
  /** The kinds of station to show (see `showKind` in rows.ts). */
  show: { broadcast: boolean; utility: boolean; amateur: boolean; noise: boolean };
}
export const defaultFilters = (): Filters => ({
  text: "",
  level: "possible",
  langs: [],
  beamed: false,
  show: { broadcast: true, utility: false, amateur: false, noise: false },
});

/** Whether anything but the search differs from the defaults. */
export function filtersChanged(f: Filters): boolean {
  const d = defaultFilters();
  return (
    f.langs.length > 0 ||
    f.beamed !== d.beamed ||
    f.level !== d.level ||
    Object.entries(d.show).some(([k, on]) => f.show[k as keyof Filters["show"]] !== on)
  );
}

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
