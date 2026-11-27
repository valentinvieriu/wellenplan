// "My list": stations the listener wants to export to their radio.

import { ref } from "vue";
import type { Store } from "../../app/storage.ts";
import type { ListItem } from "../helpers.ts";

export function useList(store: Store) {
  const list = ref<ListItem[]>([]);
  const save = () => store.set("list", list.value);

  function restore() {
    list.value = store.get<ListItem[]>("list") ?? [];
  }
  function addToList(it: ListItem) {
    if (list.value.some((i) => i.key === it.key)) return;
    list.value = [...list.value, it];
    save();
  }
  function removeFromList(key: string) {
    list.value = list.value.filter((i) => i.key !== key);
    save();
  }
  function clearList() {
    list.value = [];
    save();
  }
  return { list, restore, addToList, removeFromList, clearList };
}
