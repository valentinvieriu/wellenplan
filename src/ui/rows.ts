// What the planner's list and timeline show: which entries the filters let
// through, one row per frequency for a moment, and when a transmission ends.
import type {
  Activity,
  ListItem,
  RuntimeSchedule,
  ServiceKind,
  Slot,
  Window,
} from "../domain/types.ts";
import { codeName, langCodes, listenMode } from "../domain/schedule.ts";
import { candidatesAt, isCloseCall, type Candidate } from "./dial.ts";
import {
  fmtLocal,
  isBeamedHere,
  langShort,
  LEVEL_RANK,
  type Filters,
  type Selection,
} from "./helpers.ts";

// --------------------------------------------------------------- filters

/** What a listener can switch on and off: the "Show" boxes. */
export type ShowKind = "broadcast" | "utility" | "amateur" | "noise";

/** Digital signals and jammers are one kind: an analogue radio hears both as noise. */
export const showKind = (service: ServiceKind | undefined): ShowKind =>
  service === undefined ? "broadcast" : service === "utility" ? "utility" : "noise";
/** A mark for what is no programme on an analogue radio, however strong the signal. */
export const noiseTag = (service: ServiceKind | undefined): string | undefined =>
  service === "digital" ? "digital, only noise" : service === "jammer" ? "jammer" : undefined;
export const activityKind = (a: Activity): ShowKind =>
  a.band.kind === "ham" ? "amateur" : "utility";

const haystacks = new WeakMap<object, string>();
/** Station, languages, country and target of an entry, lower case, to search in. */
export function haystack(b: Slot["broadcast"], labels: RuntimeSchedule["labels"]): string {
  let h = haystacks.get(b);
  if (h === undefined) {
    h = [
      b.station,
      ...langCodes(b.lang).map((c) => codeName(labels.lang, c)),
      codeName(labels.country, b.country),
      codeName(labels.target, b.target.key),
    ]
      .join(" ")
      .toLowerCase();
    haystacks.set(b, h);
  }
  return h;
}

/**
 * Whether an entry passes the filters, apart from its audibility. A text search
 * looks through every kind of station, whatever the "Show" boxes say.
 */
export function passes(
  s: Slot,
  f: Filters,
  labels: RuntimeSchedule["labels"],
  regionTags: readonly string[],
  at?: Date,
): boolean {
  const b = s.broadcast;
  const q = f.text.trim().toLowerCase();
  if (q ? !haystack(b, labels).includes(q) : !f.show[showKind(b.service)]) return false;
  if (f.langs.length && !langCodes(b.lang).some((c) => f.langs.includes(c))) return false;
  return !f.beamed || isBeamedHere(s, regionTags, at);
}

// ------------------------------------------------------------------ rows

/** One frequency at one moment. */
export interface Row {
  readonly khz: number;
  /** The strongest of the filtered entries on air. */
  readonly top: Candidate;
  /** Other audible stations on the frequency right now, filtered or not. */
  readonly others: number;
  /** Too close to say which one you will hear. */
  readonly close: boolean;
}

export type SortBy = "best" | "dial";

export function byFrequency(slots: readonly Slot[]): Map<number, Slot[]> {
  const out = new Map<number, Slot[]>();
  for (const s of slots) {
    const l = out.get(s.broadcast.khz);
    if (l) l.push(s);
    else out.set(s.broadcast.khz, [s]);
  }
  return out;
}

/** A row for every frequency of `shown` on air at `t`; `all` also counts what the filters hide. */
export function rowsAt(
  shown: ReadonlyMap<number, readonly Slot[]>,
  all: ReadonlyMap<number, readonly Slot[]>,
  t: number,
): Row[] {
  const out: Row[] = [];
  for (const [khz, slots] of shown) {
    const top = candidatesAt(slots, t)[0];
    if (!top) continue;
    const everyone = candidatesAt(all.get(khz) ?? slots, t);
    const audible = audibleRivals(everyone, top.slot);
    out.push({ khz, top, others: audible.length, close: isCloseCall(everyone, top.slot) });
  }
  return out;
}
/** Other programmes worth listening for, including any hidden by filters.
 * The map also shows weak transmitters and relays of the same programme. */
export function audibleRivals(everyone: readonly Candidate[], selected: Slot): Candidate[] {
  const b = selected.broadcast;
  return everyone.filter(
    ({ level, slot }) =>
      LEVEL_RANK[level] >= 1 &&
      (slot.broadcast.station !== b.station || slot.broadcast.lang !== b.lang),
  );
}

/** For a search: the next entry of every frequency that is silent at `t`, soonest first. */
export function laterRows(shown: ReadonlyMap<number, readonly Slot[]>, at: Date): Slot[] {
  const out: Slot[] = [];
  for (const slots of shown.values()) {
    const next = currentOrNext(slots, at);
    if (next && !isOnAir(next, at)) out.push(next);
  }
  return out.toSorted(
    (a, b) => a.from.getTime() - b.from.getTime() || a.broadcast.khz - b.broadcast.khz,
  );
}

export const sortRows = (rows: readonly Row[], by: SortBy): Row[] =>
  rows.toSorted((a, b) => (by === "dial" ? 0 : b.top.score - a.top.score) || a.khz - b.khz);

// ------------------------------------------------------------------ until

export interface Until {
  readonly text: string;
  /** It ends within half an hour. */
  readonly soon: boolean;
}

/** When a transmission ends: "21:00", or "24 h" for a round-the-clock service. */
export function untilOf(slot: Slot, at: Date): Until {
  if (!slot.end) return { text: "24 h", soon: false };
  const left = slot.end.getTime() - at.getTime();
  return { text: fmtLocal(slot.end), soon: left > 0 && left <= 30 * 60_000 };
}
/** The same in a sentence: "until 21:00", "around the clock". */
export const untilText = (slot: Slot): string =>
  slot.end ? `until ${fmtLocal(slot.end)}` : "around the clock";

export const isOnAir = (slot: Slot, at: Date): boolean => slot.from <= at && at < slot.to;

/** The entry on air at `at`, else the next one to start. */
export function currentOrNext(slots: readonly Slot[], at: Date): Slot | undefined {
  let next: Slot | undefined;
  for (const s of slots) {
    if (isOnAir(s, at)) return s;
    if (s.from > at && (!next || s.from < next.from)) next = s;
  }
  return next;
}

// ------------------------------------------------------------------ strip

/** A stretch of the window during which one station leads on a frequency. */
export interface Stretch {
  readonly from: number;
  readonly to: number;
  readonly top: Candidate;
}

/** The leader can only change at a sample or at the end of an airing. */
export function stretchesOf(slots: readonly Slot[], window: Window): Stretch[] {
  const start = window.from.getTime();
  const end = window.to.getTime();
  const times = new Set([start, end]);
  for (const s of slots) {
    times.add(s.from.getTime());
    times.add(s.to.getTime());
    for (const x of s.samples) times.add(x.at.getTime());
  }
  const edges = [...times].filter((t) => t >= start && t <= end).toSorted((a, b) => a - b);
  const out: { from: number; to: number; top: Candidate }[] = [];
  for (let i = 0; i + 1 < edges.length; i++) {
    const t = edges[i];
    const top = candidatesAt(slots, t)[0];
    if (!top) continue;
    const last = out[out.length - 1];
    const to = edges[i + 1];
    if (last?.to === t && last.top.slot === top.slot && last.top.level === top.level) last.to = to;
    else out.push({ from: t, to, top });
  }
  return out;
}

// --------------------------------------------------------------- My list

/** What My list stores for a selection; a bare frequency has nothing to store. */
export function listItemOf(sel: Selection): ListItem | undefined {
  if (sel.kind === "slot") {
    const b = sel.slot.broadcast;
    return {
      key: `b${b.station}@${b.khz}`,
      kind: "broadcast",
      khz: b.khz,
      mode: listenMode(b),
      label: b.station,
    };
  }
  if (sel.kind === "fm") {
    const { mhz, name } = sel.station;
    return { key: `fm${mhz}`, kind: "fm", khz: Math.round(mhz * 1000), mode: "FM", label: name };
  }
  if (sel.kind === "activity") {
    const a = sel.activity;
    // Single sideband: LSB below 10 MHz, USB above, when the entry says plain AM.
    const mode = a.mode === "AM" || a.mode === "FM" ? (a.fromKhz < 10_000 ? "LSB" : "USB") : a.mode;
    return { key: `act${a.id}`, kind: "activity", khz: a.fromKhz, mode, label: a.label };
  }
  return undefined;
}

/** The entries of the plan a list item stands for. */
export const slotsOfItem = (item: ListItem, slots: readonly Slot[]): Slot[] =>
  item.kind === "broadcast"
    ? slots.filter((s) => s.broadcast.khz === item.khz && s.broadcast.station === item.label)
    : [];

// -------------------------------------------------------------- languages

/** The languages of the entries, the most frequent first. */
export function languagesOf(
  slots: readonly Slot[],
  labels: Readonly<Record<string, string>>,
): { code: string; label: string; count: number }[] {
  const n = new Map<string, number>();
  for (const s of slots) for (const c of langCodes(s.broadcast.lang)) n.set(c, (n.get(c) ?? 0) + 1);
  return [...n.entries()]
    .map(([code, count]) => ({ code, label: langShort(labels, code), count }))
    .toSorted((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}
