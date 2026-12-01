// The listener's antenna: which of the configured ones is in use, and its own size.

import { computed, reactive, ref } from "vue";
import type { Antenna, AntennaInput } from "../../domain/antenna.ts";
import { validSize, withSettings, type AntennaSettings } from "../../app/antenna.ts";
import type { Store } from "../../app/storage.ts";

const INPUTS: readonly AntennaInput[] = ["high-impedance", "matched"];

export function useAntenna(configured: readonly Antenna[], store: Store) {
  const settings = ref<AntennaSettings>({});
  const state = computed(() => withSettings(configured, settings.value));

  function save(next: AntennaSettings) {
    settings.value = next;
    store.set("antenna", next);
  }
  function restore() {
    const saved = store.get<AntennaSettings>("antenna");
    if (saved && typeof saved === "object") settings.value = saved;
  }
  function select(id: string) {
    save({ ...settings.value, id });
  }
  /** The listener's own full size for an antenna; undefined returns to the configured one. */
  function setSize(id: string, cm: number | undefined) {
    const sizes = { ...settings.value.sizes };
    if (validSize(cm)) sizes[id] = cm;
    else delete sizes[id];
    save({ ...settings.value, sizes });
  }
  const isCustom = (id: string) => validSize(settings.value.sizes?.[id]);
  /** The socket to calculate for; undefined returns to the receiver profile's. */
  function setInput(input: AntennaInput | undefined) {
    save({ ...settings.value, input });
  }

  return reactive({
    antennas: computed(() => state.value.antennas),
    selected: computed(() => state.value.selected),
    input: computed(() => INPUTS.find((i) => i === settings.value.input)),
    restore,
    select,
    setSize,
    isCustom,
    setInput,
  });
}

export type AntennaSetup = ReturnType<typeof useAntenna>;
