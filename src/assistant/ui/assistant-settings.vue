<script setup lang="ts">
// The full settings form: provider, address, key or sign-in, model, reasoning.
import { computed, onBeforeUnmount, ref, watch } from "vue";
import type { LlmSession } from "../../ports/index.ts";
import {
  type AiSettings,
  isConfigured,
  keyMode,
  PROVIDERS,
  providerOf,
  settingsFor,
  testConnection,
  type TestResult,
} from "../settings.ts";
import ModelPicker from "./model-picker.vue";
import { useModels } from "./use-models.ts";

const props = defineProps<{ modelValue: AiSettings }>();
const emit = defineEmits<{ save: [value: AiSettings]; cancel: []; look: [] }>();

const draft = ref<AiSettings>({ ...props.modelValue });
const provider = computed(() => providerOf(draft.value.kind));
const chosen = computed(() => draft.value.kind !== "");
const key = computed(() => keyMode(provider.value));
const { models, state, problem, load, loadSoon, clear } = useModels();
const testing = ref(false);
const test = ref<TestResult>();
/** The key was kept in memory only, and the page was loaded again. */
const keyForgotten = computed(
  () =>
    key.value === "required" &&
    props.modelValue.kind === draft.value.kind &&
    props.modelValue.model !== "" &&
    props.modelValue.apiKey === "" &&
    draft.value.apiKey === "",
);

function change(part: Partial<AiSettings>) {
  draft.value = { ...draft.value, ...part };
  test.value = undefined;
}

// Sign-in providers (provider.signIn) replace the base URL and key with an account.
const signIn = computed(() => (chosen.value ? provider.value.signIn : undefined));
const unavailable = computed(() => signIn.value?.unavailable());
const session = ref<LlmSession>();
const signInError = ref("");
const signingIn = ref(false);
let poll: ReturnType<typeof setTimeout> | undefined;
let sessionRead = 0;
const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

const readSession = async () => {
  clearTimeout(poll);
  const s = signIn.value;
  const read = ++sessionRead;
  if (!s || unavailable.value) {
    session.value = undefined;
    return;
  }
  try {
    const next = await s.status();
    if (read !== sessionRead) return;
    const wasConnected = session.value?.connected === true;
    session.value = next;
    signInError.value = next.error ?? "";
    if (next.connected && !wasConnected) void load(draft.value);
    if (next.pending) poll = setTimeout(() => void readSession(), 1000);
  } catch (error) {
    if (read === sessionRead) signInError.value = message(error);
  }
};

const startSignIn = async () => {
  const s = signIn.value;
  if (!s) return;
  // Open the tab inside the click, or the browser blocks it as a pop-up.
  const tab = window.open("about:blank", "_blank");
  if (!tab) {
    signInError.value = "Allow pop-ups for this page to sign in.";
    return;
  }
  tab.opener = null;
  signInError.value = "";
  signingIn.value = true;
  try {
    tab.location.replace(await s.start());
    await readSession();
  } catch (error) {
    tab.close();
    signInError.value = message(error);
  } finally {
    signingIn.value = false;
  }
};

const signOut = async () => {
  const s = signIn.value;
  if (!s) return;
  signingIn.value = true;
  try {
    await s.signOut();
    clear();
  } catch (error) {
    signInError.value = message(error);
  } finally {
    signingIn.value = false;
    await readSession();
  }
};

/** Lists the models now, or after reading the session when the provider signs in. */
const connect = () => {
  if (signIn.value) void readSession();
  else void load(draft.value);
};

const kindChanged = (kind: string) => {
  clear();
  draft.value = settingsFor(providerOf(kind));
  test.value = undefined;
  session.value = undefined;
  signInError.value = "";
  connect();
};

const addressTyped = (baseURL: string) => {
  change({ baseURL });
  // A key goes only to an address that is complete: then the field's change event loads the list.
  if (draft.value.apiKey.trim() === "") loadSoon(draft.value);
  else clear();
};
const keyTyped = (apiKey: string) => {
  change({ apiKey });
  loadSoon(draft.value);
};

const runTest = async () => {
  testing.value = true;
  test.value = undefined;
  const asked = draft.value;
  const result = await testConnection(asked);
  testing.value = false;
  if (asked === draft.value) test.value = result;
};

watch(
  () => props.modelValue,
  (v) => (draft.value = { ...v }),
);
if (chosen.value) connect();
onBeforeUnmount(() => {
  clearTimeout(poll);
  sessionRead += 1;
});
</script>

<template>
  <form class="as-form" @submit.prevent="isConfigured(draft) && emit('save', draft)">
    <h2>{{ isConfigured(modelValue) ? "Settings" : "Set up the assistant" }}</h2>
    <p v-if="keyForgotten" class="as-lead">
      Enter your key again. It was kept in memory only and is gone since the page was loaded.
    </p>
    <p v-else-if="!signIn" class="as-lead">
      The assistant needs a model: one on this computer, or an account with a provider. The browser
      talks to it directly.
    </p>

    <label class="as-field">
      <span>Provider</span>
      <select :value="draft.kind" @change="kindChanged(($event.target as HTMLSelectElement).value)">
        <option value="" disabled>Choose a provider</option>
        <option v-for="p in PROVIDERS" :key="p.id" :value="p.id">{{ p.label }}</option>
      </select>
    </label>
    <button v-if="!chosen" type="button" class="as-btn" @click="emit('look')">
      Look for a model on this computer
    </button>

    <template v-if="chosen">
      <div v-if="signIn" class="as-signin">
        <p v-if="unavailable" class="as-problem">{{ unavailable }}</p>
        <template v-else-if="session?.connected">
          <p>
            Signed in<template v-if="session.account"> as {{ session.account }}</template>.
            <a v-if="signIn.manageURL" :href="signIn.manageURL" target="_blank" rel="noopener">
              Manage usage
            </a>
          </p>
          <button type="button" class="as-btn" :disabled="signingIn" @click="signOut">
            Sign out
          </button>
        </template>
        <template v-else>
          <p v-if="session?.pending" role="status">Finish signing in in the new tab.</p>
          <button
            type="button"
            class="as-btn as-primary"
            :disabled="signingIn || session?.pending"
            @click="startSignIn"
          >
            {{ signIn.label }}
          </button>
        </template>
        <p v-if="signInError" class="as-problem" role="alert">{{ signInError }}</p>
      </div>

      <template v-else>
        <label class="as-field">
          <span>Address</span>
          <input
            :value="draft.baseURL"
            type="url"
            spellcheck="false"
            autocomplete="off"
            @input="addressTyped(($event.target as HTMLInputElement).value)"
            @change="load(draft)"
          />
        </label>
        <template v-if="key !== 'none'">
          <label class="as-field">
            <span>API key{{ key === "optional" ? " (optional)" : "" }}</span>
            <input
              :value="draft.apiKey"
              type="password"
              autocomplete="off"
              spellcheck="false"
              @input="keyTyped(($event.target as HTMLInputElement).value)"
            />
          </label>
          <label class="as-check">
            <input
              type="checkbox"
              :checked="draft.rememberKey"
              @change="change({ rememberKey: ($event.target as HTMLInputElement).checked })"
            />
            <span>
              Remember key on this device
              <small>Otherwise it is kept in memory until you close the page.</small>
            </span>
          </label>
        </template>
      </template>

      <ModelPicker
        v-if="!signIn || session?.connected"
        :settings="draft"
        :models="models"
        :state="state"
        :problem="problem"
        @update="change($event)"
        @refresh="load(draft)"
      />

      <p v-if="provider.setupHint && state !== 'fail'" class="as-hint">{{ provider.setupHint }}</p>

      <div class="as-actions">
        <button type="submit" class="as-btn as-primary" :disabled="!isConfigured(draft)">
          Save
        </button>
        <button
          type="button"
          class="as-btn"
          :disabled="!isConfigured(draft) || testing"
          @click="runTest"
        >
          {{ testing ? "Testing…" : "Test connection" }}
        </button>
        <button
          v-if="isConfigured(modelValue)"
          type="button"
          class="as-btn"
          @click="emit('cancel')"
        >
          Cancel
        </button>
      </div>
      <div role="status">
        <p v-if="test && !test.error" class="as-ok">
          It works: the model answered in {{ (test.ms / 1000).toFixed(1) }} s.
        </p>
        <div v-else-if="test?.error" class="as-problem">
          <p><b>{{ test.error.title }}</b> {{ test.error.hint }}</p>
          <details v-if="test.error.detail">
            <summary>Technical details</summary>
            {{ test.error.detail }}
          </details>
        </div>
      </div>
    </template>
  </form>
</template>
