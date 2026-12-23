// What the listener sets once for the whole site, kept in the browser. The
// place, the antenna and the assistant's model have their own stores; the
// Settings window shows them all together.

import { computed, reactive, ref } from "vue";
import type { Store } from "../../app/storage.ts";
import type { GroupBy } from "../lanes.ts";

interface Saved {
  /** Which band list to show; absent means the site's default. */
  readonly bands?: GroupBy;
}

export function useSettings(store: Store, defaults: { bands: GroupBy }) {
  const saved = ref<Saved>({});
  function save(next: Saved) {
    saved.value = next;
    store.set("settings", next);
  }
  const known = (b: unknown): b is GroupBy => b === "receiver" || b === "bands";

  return reactive({
    bands: computed({
      get: () => (known(saved.value.bands) ? saved.value.bands : defaults.bands),
      set: (bands) => save({ ...saved.value, bands }),
    }),
    restore() {
      const s = store.get<Saved>("settings");
      if (s && typeof s === "object") saved.value = s;
    },
  });
}
export type Settings = ReturnType<typeof useSettings>;
