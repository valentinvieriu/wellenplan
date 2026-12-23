<script setup lang="ts">
// Nothing is set up yet, but a local server answers: choose a model and start.
import { computed, ref } from "vue";
import {
  type AiSettings,
  isConfigured,
  type LocalFind,
  type Provider,
  settingsFor,
} from "../settings.ts";
import ModelPicker from "./model-picker.vue";
import { useModels } from "./use-models.ts";

const props = defineProps<{ found: readonly LocalFind[] }>();
const emit = defineEmits<{ start: [settings: AiSettings]; other: [] }>();

const name = (p: Provider) => p.label.replace(/\s*\(.*\)$/u, "");
const draft = ref<AiSettings>(settingsFor(props.found[0].provider));
const { models, state, problem, load, set } = useModels();
function use(kind: string) {
  const f = props.found.find((x) => x.provider.id === kind) ?? props.found[0];
  draft.value = settingsFor(f.provider);
  set(draft.value, f.models);
}
use(draft.value.kind);
const title = computed(() => {
  const names = props.found.map((f) => name(f.provider));
  return `${names.join(" and ")} ${names.length > 1 ? "are" : "is"} running on this computer.`;
});
</script>

<template>
  <form class="as-form" @submit.prevent="isConfigured(draft) && emit('start', draft)">
    <h2>Set up the assistant</h2>
    <p class="as-lead">
      {{ title }} With a model installed here, your questions stay on this computer, and no key is
      needed.
    </p>
    <label v-if="found.length > 1" class="as-field">
      <span>Server</span>
      <select :value="draft.kind" @change="use(($event.target as HTMLSelectElement).value)">
        <option v-for="f in found" :key="f.provider.id" :value="f.provider.id">
          {{ name(f.provider) }}
        </option>
      </select>
    </label>
    <ModelPicker
      :settings="draft"
      :models="models"
      :state="state"
      :problem="problem"
      @update="draft = { ...draft, ...$event }"
      @refresh="load(draft)"
    />
    <button type="submit" class="as-btn as-primary" :disabled="!isConfigured(draft)">Start</button>
    <button type="button" class="as-btn" @click="emit('other')">Choose another provider</button>
  </form>
</template>
