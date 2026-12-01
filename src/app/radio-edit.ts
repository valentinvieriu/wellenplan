// Pure editing and diff logic for the Radio page: memory slots, the station
// directory and settings lines. Every function returns new arrays, never mutates.

import type { MemoryEntry, SettingLine, StationEntry } from "../ports/index.ts";

/** A draft the listener edits, next to what the radio held when it was last read. */
export interface RadioDoc<T> {
  /** What the radio held at `readAt`; absent until the first read. */
  readonly base?: T;
  readonly readAt?: number;
  readonly draft: T;
}

export type SlotChange = "added" | "changed" | "removed";

type Fields = Omit<MemoryEntry, "slot">;

// ---- memories

/** Same station and same receiver fields (the slot is not compared). */
export function sameMemory(a: Fields, b: Fields): boolean {
  if (Math.round(a.khz) !== Math.round(b.khz) || a.mode !== b.mode) return false;
  const ra = a.raw ?? {};
  const rb = b.raw ?? {};
  for (const key of new Set([...Object.keys(ra), ...Object.keys(rb)])) {
    if ((ra[key] ?? 0) !== (rb[key] ?? 0)) return false;
  }
  return true;
}

/** Sorted by slot. */
export function sortMemories(entries: readonly MemoryEntry[]): MemoryEntry[] {
  return entries.toSorted((a, b) => a.slot - b.slot);
}

/** The lowest free slot at or after `from` (default 1), or undefined when all are taken. */
export function firstFreeSlot(
  entries: readonly MemoryEntry[],
  slots: number,
  from = 1,
): number | undefined {
  const taken = new Set(entries.map((e) => e.slot));
  for (let slot = Math.max(1, from); slot <= slots; slot++) {
    if (!taken.has(slot)) return slot;
  }
  return undefined;
}

/** Puts `entry` into `slot`, replacing what was there. */
export function placeMemory(
  entries: readonly MemoryEntry[],
  entry: Fields,
  slot: number,
): MemoryEntry[] {
  return sortMemories([...entries.filter((e) => e.slot !== slot), { ...entry, slot }]);
}

export function removeMemory(entries: readonly MemoryEntry[], slot: number): MemoryEntry[] {
  return entries.filter((e) => e.slot !== slot);
}

/**
 * Moves the entry in slot `from` to slot `to` the way a row is dragged in a list:
 * what lies between shifts by one slot towards `from`. Free slots in between shift too.
 */
export function moveMemory(
  entries: readonly MemoryEntry[],
  from: number,
  to: number,
): MemoryEntry[] {
  if (from === to || !entries.some((e) => e.slot === from)) return [...entries];
  const lo = Math.min(from, to);
  const hi = Math.max(from, to);
  const range: (MemoryEntry | undefined)[] = [];
  for (let slot = lo; slot <= hi; slot++) range.push(entries.find((e) => e.slot === slot));
  const [moved] = range.splice(from - lo, 1);
  range.splice(to - lo, 0, moved);
  const shifted: MemoryEntry[] = [];
  range.forEach((e, i) => {
    if (e) shifted.push({ ...e, slot: lo + i });
  });
  return sortMemories([...entries.filter((e) => e.slot < lo || e.slot > hi), ...shifted]);
}

/** Renumbers the entries 1, 2, 3 … in their current order, closing every gap. */
export function compactMemories(entries: readonly MemoryEntry[]): MemoryEntry[] {
  return sortMemories(entries).map((e, i) => ({ ...e, slot: i + 1 }));
}

/** What syncing would do, per slot. Slots that hold the same thing are not in the map. */
export function diffMemories(
  base: readonly MemoryEntry[],
  draft: readonly MemoryEntry[],
): Map<number, SlotChange> {
  const out = new Map<number, SlotChange>();
  const before = new Map(base.map((e) => [e.slot, e]));
  const after = new Map(draft.map((e) => [e.slot, e]));
  for (const [slot, e] of after) {
    const old = before.get(slot);
    if (!old) out.set(slot, "added");
    else if (!sameMemory(old, e)) out.set(slot, "changed");
  }
  for (const slot of before.keys()) if (!after.has(slot)) out.set(slot, "removed");
  return out;
}

/** The slot that already holds this frequency and mode (raw fields ignored), if any. */
export function slotOf(
  entries: readonly MemoryEntry[],
  entry: Pick<MemoryEntry, "khz" | "mode">,
): number | undefined {
  const khz = Math.round(entry.khz);
  return entries.find((e) => Math.round(e.khz) === khz && e.mode === entry.mode)?.slot;
}

// ---- station directory

/** Whole kHz, ascending, one per kHz (a later entry replaces an earlier one). */
export function sortStations(list: readonly StationEntry[]): StationEntry[] {
  const byKhz = new Map<number, StationEntry>();
  for (const s of list) byKhz.set(Math.round(s.khz), { ...s, khz: Math.round(s.khz) });
  return [...byKhz.values()].toSorted((a, b) => a.khz - b.khz);
}

/** Adds the entry or replaces the one on the same kHz; the result is sorted. */
export function putStation(list: readonly StationEntry[], entry: StationEntry): StationEntry[] {
  return sortStations([...list, entry]);
}

export function removeStation(list: readonly StationEntry[], khz: number): StationEntry[] {
  const k = Math.round(khz);
  return list.filter((s) => Math.round(s.khz) !== k);
}

/** Per kHz. A changed label is "changed". */
export function diffStations(
  base: readonly StationEntry[],
  draft: readonly StationEntry[],
): Map<number, SlotChange> {
  const before = new Map(sortStations(base).map((s) => [s.khz, s.label]));
  const after = new Map(sortStations(draft).map((s) => [s.khz, s.label]));
  const out = new Map<number, SlotChange>();
  for (const [khz, label] of after) {
    if (!before.has(khz)) out.set(khz, "added");
    else if (before.get(khz) !== label) out.set(khz, "changed");
  }
  for (const khz of before.keys()) if (!after.has(khz)) out.set(khz, "removed");
  return out;
}

// ---- settings

export function settingValue(lines: readonly SettingLine[], key: string): string | undefined {
  return lines.find((l) => l.key === key)?.value;
}

/** Sets the key's value in place, or appends the line. */
export function putSetting(
  lines: readonly SettingLine[],
  key: string,
  value: string,
): SettingLine[] {
  if (!lines.some((l) => l.key === key)) return [...lines, { key, value }];
  return lines.map((l) => (l.key === key ? { ...l, value } : l));
}

export function removeSetting(lines: readonly SettingLine[], key: string): SettingLine[] {
  return lines.filter((l) => l.key !== key);
}

/** Per key. */
export function diffSettings(
  base: readonly SettingLine[],
  draft: readonly SettingLine[],
): Map<string, SlotChange> {
  const before = new Map(base.map((l) => [l.key, l.value]));
  const after = new Map(draft.map((l) => [l.key, l.value]));
  const out = new Map<string, SlotChange>();
  for (const [key, value] of after) {
    if (!before.has(key)) out.set(key, "added");
    else if (before.get(key) !== value) out.set(key, "changed");
  }
  for (const key of before.keys()) if (!after.has(key)) out.set(key, "removed");
  return out;
}

/** How many changes a diff holds, as "3 changes" / "1 change" / "No changes". */
export function changeText(count: number): string {
  if (count <= 0) return "No changes";
  return count === 1 ? "1 change" : `${count} changes`;
}
