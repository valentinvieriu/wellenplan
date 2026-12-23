<script setup lang="ts">
// What is set once and used everywhere: the band names, the place, the antenna
// and the assistant's model. Changes apply at once and stay in this browser.
import type { AntennaInput } from "../../domain/antenna.ts";
import type { GroupBy } from "../lanes.ts";
import type { AntennaSetup } from "../composables/use-antenna.ts";
import AntennaPicker from "./antenna-picker.vue";
import ModalDialog from "./modal-dialog.vue";

const props = defineProps<{
  /** The receiver's name; its bands can be chosen only when it has a band menu. */
  receiverName: string;
  receiverBands: readonly string[];
  meterBands: readonly string[];
  antenna: AntennaSetup;
  antennaInput?: AntennaInput;
  canAsk: boolean;
}>();
const bands = defineModel<GroupBy>("bands", { required: true });
const emit = defineEmits<{ close: []; assistant: [] }>();

const choices = [
  {
    id: "receiver" as const,
    title: `${props.receiverName} bands`,
    text: "The names on the radio's display, in the order of its band menu.",
    sample: props.receiverBands,
  },
  {
    id: "bands" as const,
    title: "Meter bands",
    text: "The broadcast bands by wavelength, the same on every radio and in every schedule.",
    sample: props.meterBands,
  },
].filter((c) => c.sample.length);
</script>

<template>
  <ModalDialog title="Settings" @close="emit('close')">
    <div class="set">
      <fieldset>
        <legend>Bands</legend>
        <label v-for="c in choices" :key="c.id" class="choice" :class="{ on: bands === c.id }">
          <input v-model="bands" type="radio" name="bands" :value="c.id" />
          <span>
            <b>{{ c.title }}</b>
            <span class="pl-muted">{{ c.text }}</span>
            <span class="tags">
              <i v-for="b in c.sample" :key="b">{{ b }}</i>
            </span>
          </span>
        </label>
      </fieldset>

      <section aria-labelledby="set-place">
        <h3 id="set-place">Place</h3>
        <slot name="place" />
      </section>

      <section v-if="antenna.selected" aria-labelledby="set-ant">
        <h3 id="set-ant">Antenna</h3>
        <AntennaPicker :setup="antenna" :input="antennaInput" />
        <p class="pl-muted pl-small">
          The planner works out the best length of this antenna for each frequency.
        </p>
      </section>

      <section v-if="canAsk" aria-labelledby="set-ai">
        <h3 id="set-ai">Assistant</h3>
        <button type="button" class="pl-btn ai" @click="emit('assistant')">
          Model and reasoning
        </button>
      </section>

      <p class="pl-muted pl-small">Settings stay in this browser.</p>
    </div>
  </ModalDialog>
</template>

<style scoped>
.set {
  display: grid;
  gap: 20px;
}
fieldset {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  border: 0;
}
legend,
h3 {
  margin-bottom: 8px !important;
  padding: 0;
  font-size: 14px;
  font-weight: 600;
}
section {
  display: grid;
  justify-items: start;
  gap: 6px;
}
section h3 {
  margin-bottom: 2px !important;
}
.choice {
  display: flex;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  cursor: pointer;
}
.choice.on {
  border-color: var(--vp-c-brand-1);
  background: var(--ex-selected);
}
.choice input {
  align-self: flex-start;
  margin: 3px 0 0;
  accent-color: var(--vp-c-brand-1);
}
.choice > span {
  display: grid;
  gap: 3px;
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 3px;
}
.tags i {
  padding: 0 6px;
  border: 1px solid var(--line);
  border-radius: 4px;
  background: var(--vp-c-bg);
  font-size: 12px;
  font-style: normal;
}
</style>
