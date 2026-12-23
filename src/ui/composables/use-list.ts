// "My list": stations the listener wants to export to their radio.

import { ref } from "vue";
import type { Store } from "../../app/storage.ts";
import type { ListItem, Mode } from "../../domain/types.ts";

/** The pre-refactor shape: receiver memory fields instead of a plain mode. */
interface LegacyItem {
  key: string;
  kind: ListItem["kind"];
  khz: number;
  label: string;
  memFreq?: number;
  memBand?: number;
  memMode?: number;
}

function migrate(raw: ListItem | LegacyItem): ListItem | undefined {
  if (!raw || typeof raw.key !== "string") return undefined;
  const l = raw as LegacyItem;
  if (l.memFreq === undefined) {
    const it = raw as ListItem;
    return it.mode ? it : undefined;
  }
  const fm = l.kind === "fm" || l.memBand === 0;
  const mode: Mode = fm ? "FM" : l.memMode === 1 ? "LSB" : l.memMode === 2 ? "USB" : "AM";
  return { key: l.key, kind: l.kind, khz: fm ? l.memFreq * 10 : l.memFreq, mode, label: l.label };
}

export function useList(store: Store) {
  const list = ref<ListItem[]>([]);
  const save = () => store.set("list", list.value);

  function restore() {
    const saved = store.get<(ListItem | LegacyItem)[]>("list");
    list.value = Array.isArray(saved) ? saved.map(migrate).filter((i): i is ListItem => !!i) : [];
  }
  /** The list before the last removal, for one step back. */
  const undoable = ref<ListItem[]>();
  function change(next: ListItem[], undo?: ListItem[]) {
    list.value = next;
    undoable.value = undo;
    save();
  }
  function addToList(...items: readonly ListItem[]) {
    const have = new Set(list.value.map((i) => i.key));
    const fresh = items.filter((i) => !have.has(i.key) && have.add(i.key));
    if (fresh.length) change([...list.value, ...fresh]);
  }
  function removeFromList(key: string) {
    change(
      list.value.filter((i) => i.key !== key),
      list.value,
    );
  }
  const clearList = () => change([], list.value);
  function undoRemoval() {
    if (undoable.value) change(undoable.value);
  }
  return { list, undoable, restore, addToList, removeFromList, clearList, undoRemoval };
}
