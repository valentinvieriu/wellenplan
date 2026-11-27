<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import {
  type AiSettings,
  KINDS,
  type ProviderKind,
  TEMPLATES,
  fetchCatalog,
  isConfigured,
  testConnection,
  type TestResult,
} from "../settings.ts";

const props = defineProps<{ modelValue: AiSettings; catalog: readonly string[] }>();
const emit = defineEmits<{
  (e: "save", value: AiSettings): void;
  (e: "cancel"): void;
  (e: "catalog", models: readonly string[]): void;
}>();

const draft = ref<AiSettings>({ ...props.modelValue });
const tpl = computed(() => TEMPLATES[draft.value.kind]);
const models = ref<readonly string[]>(props.catalog);
const listing = ref<"idle" | "busy" | "ok" | "fail">("idle");
const listError = ref("");
const testing = ref(false);
const test = ref<TestResult | undefined>();
let controller: AbortController | undefined;

const choices = computed(() => {
  const s = new Set<string>([...(tpl.value.suggested ?? []), ...models.value]);
  return [...s];
});

const kindChanged = (kind: ProviderKind) => {
  const t = TEMPLATES[kind];
  draft.value = {
    ...draft.value,
    kind,
    baseURL: t.baseURL,
    model: t.defaultModel ?? "",
  };
  models.value = [];
  test.value = undefined;
  listing.value = "idle";
  if (t.key !== "required") void loadModels();
};

const loadModels = async () => {
  controller?.abort();
  controller = new AbortController();
  listing.value = "busy";
  const r = await fetchCatalog(draft.value, controller.signal);
  if (controller.signal.aborted) return;
  models.value = r.models;
  listError.value = r.error ?? "";
  listing.value = r.ok ? "ok" : "fail";
  if (r.ok) {
    emit("catalog", r.models);
    if (!draft.value.model && r.models[0]) draft.value = { ...draft.value, model: r.models[0] };
  }
};

const runTest = async () => {
  testing.value = true;
  test.value = undefined;
  test.value = await testConnection(draft.value);
  testing.value = false;
};

const canSave = computed(() => isConfigured(draft.value));

watch(
  () => props.modelValue,
  (v) => (draft.value = { ...v }),
);
if (draft.value.kind !== "anthropic" && draft.value.kind !== "openai") void loadModels();
onBeforeUnmount(() => controller?.abort());
</script>

<template>
  <form class="as-form" @submit.prevent="emit('save', draft)">
    <p class="as-lead">
      Pick a model. The browser talks to it directly: this site has no backend and ships no key.
    </p>

    <label class="as-field">
      <span>Provider</span>
      <select
        :value="draft.kind"
        @change="kindChanged(($event.target as HTMLSelectElement).value as ProviderKind)"
      >
        <option v-for="k in KINDS" :key="k" :value="k">{{ TEMPLATES[k].name }}</option>
      </select>
    </label>

    <label class="as-field">
      <span>Base URL</span>
      <input
        v-model="draft.baseURL"
        type="url"
        spellcheck="false"
        autocomplete="off"
        @change="loadModels"
      />
    </label>

    <label v-if="tpl.key !== 'none'" class="as-field">
      <span>API key{{ tpl.key === "optional" ? " (optional)" : "" }}</span>
      <input
        v-model="draft.apiKey"
        type="password"
        autocomplete="off"
        spellcheck="false"
        @change="tpl.key === 'required' ? loadModels() : undefined"
      />
    </label>
    <label v-if="tpl.key !== 'none'" class="as-check">
      <input v-model="draft.rememberKey" type="checkbox" />
      Remember key on this device
      <small>Otherwise it is kept in memory until you close the page.</small>
    </label>

    <label class="as-field">
      <span>
        Model
        <button type="button" class="as-link" :disabled="listing === 'busy'" @click="loadModels">
          {{ listing === "busy" ? "loading…" : "load list" }}
        </button>
      </span>
      <input
        v-model="draft.model"
        list="as-models"
        spellcheck="false"
        autocomplete="off"
        placeholder="model id"
      />
      <datalist id="as-models">
        <option v-for="m in choices" :key="m" :value="m" />
      </datalist>
      <small v-if="listing === 'fail'" class="as-warn">
        Could not list models ({{ listError }}). Type a model id instead.
      </small>
      <small v-else-if="listing === 'ok'">{{ models.length }} models found.</small>
    </label>

    <p v-if="tpl.kind === 'ollama'" class="as-hint">
      Ollama must allow this page: run it with <code>OLLAMA_ORIGINS=*</code> (or this site's
      origin). Choose a model that supports tool calling.
    </p>
    <p v-else-if="tpl.kind === 'lmstudio'" class="as-hint">
      In LM Studio start the local server and switch on <b>Enable CORS</b>. Use a tool-capable
      model.
    </p>
    <p v-else-if="tpl.kind === 'anthropic'" class="as-hint">
      Your key is sent only to api.anthropic.com, with the direct-browser-access header.
    </p>

    <div class="as-actions">
      <button type="button" class="as-btn" :disabled="!canSave || testing" @click="runTest">
        {{ testing ? "Testing…" : "Test connection" }}
      </button>
      <button type="submit" class="as-btn as-primary" :disabled="!canSave">Save</button>
      <button v-if="isConfigured(modelValue)" type="button" class="as-btn" @click="emit('cancel')">
        Cancel
      </button>
    </div>
    <p v-if="test?.ok" class="as-ok">
      Works: replied "{{ test.reply }}" in {{ (test.ms / 1000).toFixed(1) }} s.
    </p>
    <div v-else-if="test" class="as-err">
      <b>Failed:</b> {{ test.error }}
      <p v-if="test.hint">{{ test.hint }}</p>
    </div>
  </form>
</template>

<style scoped>
.as-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  font-size: 13px;
}
.as-lead {
  margin: 0;
  color: var(--vp-c-text-2);
}
.as-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.as-field > span {
  font-weight: 600;
  display: flex;
  justify-content: space-between;
}
.as-field select,
.as-field input {
  padding: 6px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font: inherit;
  min-width: 0;
}
.as-field input:focus,
.as-field select:focus {
  outline: 2px solid var(--ex-ai);
  outline-offset: -1px;
}
.as-check {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: baseline;
}
.as-check small {
  flex-basis: 100%;
  color: var(--vp-c-text-3);
}
small {
  color: var(--vp-c-text-3);
}
.as-warn {
  color: var(--ex-possible);
}
.as-hint {
  margin: 0;
  padding: 8px 10px;
  border-radius: 6px;
  background: var(--ex-ai-soft);
  color: var(--vp-c-text-2);
}
.as-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.as-btn {
  padding: 6px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font: inherit;
  cursor: pointer;
}
.as-btn:disabled {
  opacity: 0.5;
  cursor: default;
}
.as-primary {
  background: var(--ex-ai);
  border-color: var(--ex-ai);
  color: #fff;
}
.as-link {
  border: 0;
  background: none;
  color: var(--ex-ai);
  cursor: pointer;
  font: inherit;
  font-weight: 400;
  padding: 0;
}
.as-ok {
  margin: 0;
  color: var(--ex-likely);
}
.as-err {
  padding: 8px 10px;
  border-radius: 6px;
  background: rgba(220, 38, 38, 0.1);
  color: var(--vp-c-text-1);
}
.as-err p {
  margin: 4px 0 0;
}
code {
  font-size: 12px;
}
</style>
