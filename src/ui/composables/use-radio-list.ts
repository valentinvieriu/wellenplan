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
  /** Takes what was just read from the radio; the draft keeps the listener's own changes. */
  took(fresh: readonly T[]): void;
  /** Drops the listener's changes. */
  discard(): void;
}

interface Saved<T> {
  base?: T[];
  readAt?: number;
  draft?: T[];
}

export function useRadioList<T>(
  store: Store,
  name: string,
  options: RadioListOptions<T>,
): RadioList<T> {
  const base = shallowRef<T[]>();
  const readAt = ref<number>();
  const draft = shallowRef<T[]>([]);

  const save = () =>
    store.set(name, { base: base.value, readAt: readAt.value, draft: draft.value });
  const sorted = (items: readonly T[]) => (options.order ? options.order(items) : [...items]);
  const byKey = (items: readonly T[]) => new Map(items.map((item) => [options.key(item), item]));

  /** Keys that differ between the radio and the draft: added, changed or removed. */
  const changes = computed(() => {
    const out = new Map<string | number, ListChange>();
    const before = byKey(base.value ?? []);
    const after = byKey(draft.value);
    for (const [key, item] of after) {
      const old = before.get(key);
      if (old === undefined) out.set(key, "added");
      else if (!options.same(old, item)) out.set(key, "changed");
    }
    for (const key of before.keys()) if (!after.has(key)) out.set(key, "removed");
    return out;
  });
  const dirty = computed(() => changes.value.size > 0);

  function restore() {
    const saved = store.get<Saved<T>>(name);
    if (!saved || typeof saved !== "object") return;
    base.value = Array.isArray(saved.base) ? saved.base : undefined;
    readAt.value = typeof saved.readAt === "number" ? saved.readAt : undefined;
    draft.value = Array.isArray(saved.draft) ? saved.draft : [...(base.value ?? [])];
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

  /** Drops the listener's changes: the draft is what the radio held. */
  function discard() {
    draft.value = sorted(base.value ?? []);
    save();
  }

  return reactive({
    base,
    readAt,
    draft,
    changes,
    dirty,
    restore,
    edit,
    took,
    discard,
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
