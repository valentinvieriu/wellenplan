<script setup lang="ts">
// Which antenna is on the radio, its size and the socket it plugs into. Shown
// with the antenna advice and in Settings.
import { computed } from "vue";
import type { AntennaInput } from "../../domain/antenna.ts";
import { MAX_CM, MIN_CM } from "../../app/antenna.ts";
import type { AntennaSetup } from "../composables/use-antenna.ts";

const props = defineProps<{
  setup: AntennaSetup;
  /** The receiver's antenna socket, if its profile says. */
  input?: AntennaInput;
}>();

const SOCKETS: Record<AntennaInput, string> = {
  "high-impedance": "High-impedance",
  matched: "Matched, 50 to 75 ohms",
};
/** The socket to calculate for: the listener's choice, else the profile's. */
const socket = computed<AntennaInput>(() => props.setup.input ?? props.input ?? "matched");
const antenna = computed(() => props.setup.selected!);

function plug(e: Event) {
  const v = (e.target as HTMLSelectElement).value as AntennaInput;
  props.setup.setInput(v === props.input ? undefined : v);
}
function pick(e: Event) {
  props.setup.select((e.target as HTMLSelectElement).value);
}
function resize(e: Event) {
  const v = (e.target as HTMLInputElement).valueAsNumber;
  props.setup.setSize(antenna.value.id, Number.isFinite(v) ? v : undefined);
}
</script>

<template>
  <div class="pick">
    <label v-if="setup.antennas.length > 1">
      Antenna
      <select :value="antenna.id" @change="pick">
        <option v-for="a in setup.antennas" :key="a.id" :value="a.id">{{ a.label }}</option>
      </select>
    </label>
    <label>
      {{ antenna.design.sizeLabel }}
      <input
        type="number"
        inputmode="numeric"
        :min="MIN_CM"
        :max="MAX_CM"
        :value="antenna.maxCm"
        @change="resize"
      />
      cm
    </label>
    <button
      v-if="setup.isCustom(antenna.id)"
      type="button"
      @click="setup.setSize(antenna.id, undefined)"
    >
      Reset
    </button>
    <label v-if="antenna.design.direct">
      Socket
      <select :value="socket" @change="plug">
        <option v-for="(label, id) in SOCKETS" :key="id" :value="id">
          {{ label }}{{ id === input ? " (this radio)" : "" }}
        </option>
      </select>
    </label>
  </div>
</template>

<style scoped>
.pick {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
  align-items: center;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.pick select,
.pick input,
.pick button {
  min-height: 26px;
  padding: 1px 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  font-size: 12.5px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
.pick select {
  max-width: 190px;
  appearance: auto;
}
.pick input {
  width: 62px;
}
.pick button {
  cursor: pointer;
  background: var(--vp-c-bg-soft);
}
</style>
