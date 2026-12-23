// The receiver's export files for some stations, with the listener's options.

import { computed, reactive, ref } from "vue";
import type { ListItem } from "../../domain/types.ts";
import type { Exporter, ReceiverProfile } from "../../ports/index.ts";
import { copyText } from "../helpers.ts";

type ExporterOption = NonNullable<Exporter["options"]>[number];

/** An option's value: what was typed, kept in range; an empty field is the default. */
export function optionValue(o: ExporterOption, typed: unknown): number {
  const v = typeof typed === "number" && Number.isFinite(typed) ? Math.round(typed) : o.default;
  return Math.min(o.max ?? Infinity, Math.max(o.min ?? -Infinity, v));
}

export function useExports(receiver: () => ReceiverProfile, items: () => readonly ListItem[]) {
  /** What the option fields hold; an absent or empty one means the default. */
  const typed = reactive<Record<string, number | "">>({});
  const keyOf = (e: Exporter, o: ExporterOption) => `${e.id}.${o.id}`;
  const files = computed(() =>
    receiver().exporters.map((exporter) => {
      const options = Object.fromEntries(
        (exporter.options ?? []).map((o) => [o.id, optionValue(o, typed[keyOf(exporter, o)])]),
      );
      return { exporter, ...exporter.build(items(), options) };
    }),
  );
  /** The file just copied, or "failed". */
  const copied = ref("");
  async function copy(id: string, text: string) {
    copied.value = (await copyText(text)) ? id : "failed";
    setTimeout(() => (copied.value = ""), 1800);
  }
  return { typed, keyOf, files, copied, copy };
}
