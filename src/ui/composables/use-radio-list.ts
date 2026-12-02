// One list of the radio (memories, station directory, settings) as the
// listener edits it: what the radio held when it was last read (`base`) and
// the draft in the browser. Both are kept in the browser's storage, so a draft
// survives a reload and can be edited without the radio connected.

import { computed, reactive, ref, shallowRef } from "vue";
import type { Store } from "../../app/storage.ts";

export interface RadioListOptions<T> {
  /** What identifies an item: the slot, the frequency, the key. */
  key(item: T): string | number;
  /** True when two items with the same key hold the same thing. */
  same(a: T, b: T): boolean;
  /** The order the list is kept in. Without it: the radio's order, new items last. */
  order?(items: readonly T[]): T[];
}

export type ListChange = "added" | "changed" | "removed";

/** The list as the page's components see it (refs unwrapped). */
export interface RadioList<T> {
  /** What the radio held when it was last read; absent until the first read. */
  readonly base: readonly T[] | undefined;
  readonly readAt: number | undefined;
  readonly draft: readonly T[];
  /** Keys that differ between the radio and the draft. */
  readonly changes: ReadonlyMap<string | number, ListChange>;
  readonly dirty: boolean;
  restore(): void;
  /** The listener's edit: replaces the draft. */
  edit(items: readonly T[]): void;
  /**
   * Takes what was just read from the radio; the draft keeps the listener's own
   * changes. After a sync that was not confirmed it keeps everything in the
   * draft: what is missing on the radio then may be what the sync lost.
   */
  took(fresh: readonly T[]): void;
  /** Drops the listener's changes. */
  discard(): void;
  /** What the radio held before the last sync that was sent; kept until the next one. */
  readonly previous: readonly T[] | undefined;
  /** Call before sending: keeps what the radio holds. A sync repeated after a failure keeps the first copy. */
  sending(): void;
  /**
   * The radio's list as read back after a sync of `sent`. The draft stays as it
   * is, whatever came back. Returns how many items differ from `sent`.
   */
  sentAndRead(sent: readonly T[], back: readonly T[]): number;
  /** Puts `previous` into the draft. */
  restorePrevious(): void;
}

interface Saved<T> {
  base?: T[];
  readAt?: number;
  draft?: T[];
  previous?: T[];
  unconfirmed?: boolean;
}

export function useRadioList<T>(
  store: Store,
  name: string,
  options: RadioListOptions<T>,
): RadioList<T> {
  const base = shallowRef<T[]>();
  const readAt = ref<number>();
  const draft = shallowRef<T[]>([]);
  const previous = shallowRef<T[]>();
  /** A sync was sent and not confirmed by reading it back. */
  let unconfirmed = false;

  const save = () =>
    store.set(name, {
      base: base.value,
      readAt: readAt.value,
      draft: draft.value,
      previous: previous.value,
      unconfirmed,
    });
  const sorted = (items: readonly T[]) => (options.order ? options.order(items) : [...items]);
  const byKey = (items: readonly T[]) => new Map(items.map((item) => [options.key(item), item]));

  function difference(from: readonly T[], to: readonly T[]) {
    const out = new Map<string | number, ListChange>();
    const before = byKey(from);
    const after = byKey(to);
    for (const [key, item] of after) {
      const old = before.get(key);
      if (old === undefined) out.set(key, "added");
      else if (!options.same(old, item)) out.set(key, "changed");
    }
    for (const key of before.keys()) if (!after.has(key)) out.set(key, "removed");
    return out;
  }
  /** Keys that differ between the radio and the draft: added, changed or removed. */
  const changes = computed(() => difference(base.value ?? [], draft.value));
  const dirty = computed(() => changes.value.size > 0);

  function restore() {
    const saved = store.get<Saved<T>>(name);
    if (!saved || typeof saved !== "object") return;
    base.value = Array.isArray(saved.base) ? saved.base : undefined;
    readAt.value = typeof saved.readAt === "number" ? saved.readAt : undefined;
    draft.value = Array.isArray(saved.draft) ? saved.draft : [...(base.value ?? [])];
    previous.value = Array.isArray(saved.previous) ? saved.previous : undefined;
    unconfirmed = saved.unconfirmed === true;
  }

  /** The listener's edit: replaces the draft. */
  function edit(items: readonly T[]) {
    draft.value = sorted(items);
    save();
  }

  /**
   * Takes what was just read from the radio. It becomes the base. The draft
   * keeps the listener's own changes and follows the radio everywhere else:
   * an item the listener did not touch takes the radio's new state.
   */
  function took(fresh: readonly T[]) {
    if (unconfirmed) return tookAfterFailedSync(fresh);
    const old = byKey(base.value ?? []);
    const mine = byKey(draft.value);
    const merged = new Map<string | number, T>();
    for (const item of fresh) {
      const key = options.key(item);
      const before = old.get(key);
      const now = mine.get(key);
      // Untouched by the listener (or new on the radio): the radio's item.
      if (before === undefined ? now === undefined : now !== undefined && options.same(before, now))
        merged.set(key, item);
      // Changed by the listener: theirs. Removed by the listener: stays removed.
      else if (now !== undefined) merged.set(key, now);
    }
    // Added by the listener, or changed by them where the radio has nothing any more.
    for (const [key, item] of mine) {
      if (merged.has(key)) continue;
      const before = old.get(key);
      if (before === undefined || !options.same(before, item)) merged.set(key, item);
    }
    base.value = [...fresh];
    readAt.value = Date.now();
    draft.value = sorted([...merged.values()]);
    save();
  }

  /**
   * The draft stays, plus what is new on the radio since before the sync. The
   * ordinary merge comes back once the two agree or the listener discards.
   */
  function tookAfterFailedSync(fresh: readonly T[]) {
    const known = byKey([...(previous.value ?? []), ...(base.value ?? []), ...draft.value]);
    const added = fresh.filter((item) => !known.has(options.key(item)));
    base.value = [...fresh];
    readAt.value = Date.now();
    draft.value = sorted([...draft.value, ...added]);
    if (!dirty.value) unconfirmed = false;
    save();
  }

  /** Drops the listener's changes: the draft is what the radio held. */
  function discard() {
    unconfirmed = false;
    draft.value = sorted(base.value ?? []);
    save();
  }

  function sending() {
    if (!unconfirmed || !previous.value) previous.value = [...(base.value ?? [])];
    unconfirmed = true;
    save();
  }

  function sentAndRead(sent: readonly T[], back: readonly T[]): number {
    base.value = [...back];
    readAt.value = Date.now();
    const left = difference(back, sent).size;
    if (!left) unconfirmed = false;
    save();
    return left;
  }

  function restorePrevious() {
    if (previous.value) edit(previous.value);
  }

  return reactive({
    base,
    readAt,
    draft,
    changes,
    dirty,
    previous,
    restore,
    edit,
    took,
    discard,
    sending,
    sentAndRead,
    restorePrevious,
  });
}

/** The listener's own names for frequencies: the radio's memories store none. Kept in the browser. */
const nameId = (at: { khz: number; mode: string }) =>
  `${at.mode === "FM" ? "fm" : "am"}:${Math.round(at.khz)}`;

export function useRadioNames(store: Store, name: string) {
  const names = ref<Record<string, string>>({});
  return {
    restore() {
      const saved = store.get<Record<string, string>>(name);
      names.value = saved && typeof saved === "object" ? saved : {};
    },
    nameOf: (at: { khz: number; mode: string }): string | undefined => names.value[nameId(at)],
    setName(at: { khz: number; mode: string }, text: string) {
      const { [nameId(at)]: _old, ...rest } = names.value;
      names.value = text.trim() ? { ...rest, [nameId(at)]: text.trim() } : rest;
      store.set(name, names.value);
    },
  };
}

export type RadioNames = ReturnType<typeof useRadioNames>;
