<script setup lang="ts">
// The model list and the reasoning control. Used in the settings form, on the
// first run and in the row under the panel's top line.
import { computed, nextTick, ref, useId, watch } from "vue";
import type { LlmModel } from "../../ports/index.ts";
import {
  type AiSettings,
  type Problem,
  providerOf,
  type Reasoning,
  REASONING_LABEL,
  reasoningChoices,
} from "../settings.ts";
import type { ListState } from "./use-models.ts";

const props = defineProps<{
  settings: AiSettings;
  models: readonly LlmModel[];
  state: ListState;
  problem?: Problem;
}>();
const emit = defineEmits<{
  update: [change: Pick<AiSettings, "model" | "reasoning">];
  refresh: [];
}>();

const OTHER = "\n"; // never a model id
const id = useId();
const typing = ref(false);
const typed = ref<HTMLInputElement>();

const provider = computed(() => providerOf(props.settings.kind));
/** Without a list there are still the provider's best known models. */
const listed = computed<readonly LlmModel[]>(() =>
  props.models.length > 0 || props.state === "ok"
    ? props.models
    : (provider.value.defaultModels ?? []).map((m) => ({ id: m })),
);
const usable = computed(() => listed.value.filter((m) => m.tools !== false));
const unusable = computed(() => listed.value.filter((m) => m.tools === false));
const chosen = computed(() => listed.value.find((m) => m.id === props.settings.model));
const optionText = (m: LlmModel) => `${m.label ?? m.id}${m.note ? ` (${m.note})` : ""}`;

const choices = computed(() => reasoningChoices(chosen.value));

function pick(model: string) {
  const offered = reasoningChoices(listed.value.find((m) => m.id === model));
  const { reasoning } = props.settings;
  emit("update", {
    model,
    // A level the new model does not have goes back to its default.
    reasoning: offered && offered.includes(reasoning) ? reasoning : "default",
  });
}
async function onSelect(value: string) {
  typing.value = value === OTHER;
  if (typing.value) {
    await nextTick();
    typed.value?.focus();
    typed.value?.select();
  } else pick(value);
}
const selected = computed({
  get: () => (typing.value ? OTHER : props.settings.model),
  set: (value) => void onSelect(value),
});
const setReasoning = (reasoning: Reasoning) =>
  emit("update", { model: props.settings.model, reasoning });

watch(
  () => props.settings.kind,
  () => (typing.value = false),
);
// The list can show that the saved level does not exist on this model.
watch([chosen, choices], () => {
  const { model, reasoning } = props.settings;
  if (chosen.value && reasoning !== "default" && !(choices.value || []).includes(reasoning)) {
    pick(model);
  }
});
// One provider default, or the only model there is, is chosen without asking.
watch(
  usable,
  (list) => {
    if (props.state !== "ok" || props.settings.model || typing.value) return;
    const known = provider.value.defaultModels?.find((d) => list.some((m) => m.id === d));
    const only = list.length === 1 ? list[0].id : undefined;
    const first = known ?? only;
    if (first) pick(first);
  },
  { immediate: true },
);

const listStatus = computed(() => {
  switch (props.state) {
    case "busy":
      return "Loading the models…";
    case "fail":
      return "";
    case "ok": {
      const n = usable.value.length;
      if (n === 0)
        return "No model here can be used. Install one that can use tools, then refresh.";
      return n === 1 ? "1 model" : `${n} models`;
    }
    default:
      return provider.value.needsKey ? "The list loads when you have entered the key." : "";
  }
});
</script>

<template>
  <div class="as-picker">
    <div class="as-field">
      <div class="as-fieldhead">
        <label :for="`${id}-model`">Model</label>
        <span class="as-small" role="status">{{ listStatus }}</span>
        <button
          v-if="state !== 'idle'"
          type="button"
          class="as-link"
          :disabled="state === 'busy'"
          aria-label="Refresh the model list"
          @click="emit('refresh')"
        >
          Refresh
        </button>
      </div>
      <select :id="`${id}-model`" v-model="selected" :aria-busy="state === 'busy'">
        <option value="" disabled>Choose a model</option>
        <option v-if="settings.model && !chosen" :value="settings.model">
          {{ settings.model }}{{ state === "ok" ? " (not in the list)" : "" }}
        </option>
        <option v-for="m in usable" :key="m.id" :value="m.id">{{ optionText(m) }}</option>
        <optgroup v-if="unusable.length > 0" label="Cannot use tools, so not here">
          <option v-for="m in unusable" :key="m.id" :value="m.id" disabled>
            {{ optionText(m) }}
          </option>
        </optgroup>
        <option :value="OTHER">Other model id…</option>
      </select>
      <input
        v-if="typing"
        ref="typed"
        type="text"
        aria-label="Model id"
        placeholder="Model id, then Enter"
        spellcheck="false"
        autocomplete="off"
        autocapitalize="off"
        :value="settings.model"
        @change="pick(($event.target as HTMLInputElement).value.trim())"
        @keydown.enter.prevent="pick(($event.target as HTMLInputElement).value.trim())"
      />
      <div v-if="state === 'fail' && problem" class="as-problem" role="alert">
        <p><b>The models could not be loaded.</b> {{ problem.title }}</p>
        <p v-if="problem.hint">{{ problem.hint }}</p>
        <p>You can also choose “Other model id…” and type one.</p>
      </div>
    </div>

    <fieldset v-if="settings.model && choices" class="as-reasoning">
      <legend>Reasoning</legend>
      <div class="as-segments">
        <label v-for="r in choices" :key="r">
          <input
            type="radio"
            :name="`${id}-reasoning`"
            :value="r"
            :checked="settings.reasoning === r"
            @change="setReasoning(r)"
          />
          <span>{{ REASONING_LABEL[r] }}</span>
        </label>
      </div>
      <small>More reasoning is slower and more thorough, less is quicker.</small>
    </fieldset>
    <p v-else-if="settings.model" class="as-small">This model has no reasoning to set.</p>
  </div>
</template>
