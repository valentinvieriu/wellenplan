<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import type { ModelMessage } from "ai";
import type { AssistantContext, Slot } from "../../domain/types.ts";
import { FORECAST_PROMPT, suggestedPrompts } from "../prompt.ts";
import { renderMarkdown, toolLabel } from "../markdown.ts";
import {
  type AiSettings,
  DEFAULT_SETTINGS,
  providerOf,
  createModel,
  explainError,
  isConfigured,
  loadSettings,
  saveSettings,
} from "../settings.ts";
import AssistantSettings from "./assistant-settings.vue";

const props = defineProps<{ getContext: () => AssistantContext; focus?: Slot }>();
const emit = defineEmits<{ (e: "close"): void }>();

type Part =
  | { kind: "text"; text: string }
  | {
      kind: "tool";
      id: string;
      name: string;
      input: unknown;
      output?: unknown;
      error?: string;
      done: boolean;
      open: boolean;
    };
interface Msg {
  id: number;
  role: "user" | "assistant";
  parts: Part[];
  error?: { message: string; hint?: string };
  stopped?: boolean;
}

const settings = ref<AiSettings>(DEFAULT_SETTINGS);
const catalog = ref<readonly string[]>([]);
const showSettings = ref(true);
const messages = ref<Msg[]>([]);
const history = ref<ModelMessage[]>([]);
const input = ref("");
const running = ref(false);
const phase = ref<"waiting" | "thinking" | "tool" | "writing">("waiting");
const toolName = ref("");
const elapsed = ref(0);
const scroller = ref<HTMLElement | null>(null);
let controller: AbortController | undefined;
let timer: ReturnType<typeof setInterval> | undefined;
let seq = 0;

onMounted(() => {
  settings.value = loadSettings();
  showSettings.value = !isConfigured(settings.value);
});
onBeforeUnmount(() => {
  controller?.abort();
  clearInterval(timer);
});

const prompts = computed(() => suggestedPrompts(props.focus));
const providerName = computed(() => providerOf(settings.value.kind).label);
const statusText = computed(() => {
  const s = `${elapsed.value}s`;
  switch (phase.value) {
    case "thinking":
      return `Thinking… ${s}`;
    case "tool":
      return `Calling ${toolName.value.replaceAll("_", " ")}… ${s}`;
    case "writing":
      return `Writing… ${s}`;
    default:
      return `Waiting for the model… ${s}`;
  }
});

const onSave = (value: AiSettings) => {
  settings.value = value;
  saveSettings(value);
  showSettings.value = false;
};

const scrollDown = async () => {
  await nextTick();
  const el = scroller.value;
  if (el && el.scrollHeight - el.scrollTop - el.clientHeight < 160) el.scrollTop = el.scrollHeight;
};

const send = async (text: string) => {
  const content = text.trim();
  if (!content || running.value || !isConfigured(settings.value)) return;
  input.value = "";
  messages.value.push({ id: ++seq, role: "user", parts: [{ kind: "text", text: content }] });
  const reply: Msg = { id: ++seq, role: "assistant", parts: [] };
  messages.value.push(reply);
  const live = messages.value[messages.value.length - 1]!;
  running.value = true;
  phase.value = "waiting";
  elapsed.value = 0;
  const t0 = Date.now();
  timer = setInterval(() => (elapsed.value = Math.round((Date.now() - t0) / 1000)), 500);
  controller = new AbortController();
  const signal = controller.signal;
  void scrollDown();
  try {
    const [{ runAgent }, model] = await Promise.all([
      import("../agent.ts"),
      createModel(settings.value),
    ]);
    const result = await runAgent({
      model,
      getContext: props.getContext,
      focus: props.focus,
      history: history.value,
      userText: content,
      signal,
      onEvent: (e) => {
        switch (e.type) {
          case "status":
            phase.value = e.phase;
            break;
          case "text": {
            const last = live.parts[live.parts.length - 1];
            if (last?.kind === "text") last.text += e.delta;
            else live.parts.push({ kind: "text", text: e.delta });
            break;
          }
          case "tool-call":
            toolName.value = e.name;
            live.parts.push({
              kind: "tool",
              id: e.id,
              name: e.name,
              input: e.input,
              done: false,
              open: false,
            });
            break;
          case "tool-result":
          case "tool-error": {
            const p = live.parts.find((x) => x.kind === "tool" && x.id === e.id);
            if (p?.kind === "tool") {
              p.done = true;
              if (e.type === "tool-result") p.output = e.output;
              else p.error = e.error;
            }
            break;
          }
          case "error":
            live.error = explainError(e.error, settings.value);
            break;
          default:
            break;
        }
        void scrollDown();
      },
    });
    history.value = result.messages;
    if (result.aborted) live.stopped = true;
  } catch (error) {
    live.error = explainError(error, settings.value);
  } finally {
    running.value = false;
    clearInterval(timer);
    controller = undefined;
    void scrollDown();
  }
};

const stop = () => controller?.abort();
const reset = () => {
  if (running.value) return;
  messages.value = [];
  history.value = [];
};
const onKey = (e: KeyboardEvent) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    void send(input.value);
  }
};

const pretty = (v: unknown): string => {
  try {
    return JSON.stringify(v, null, 1);
  } catch {
    return String(v);
  }
};
const chip = (p: Extract<Part, { kind: "tool" }>): string =>
  p.error
    ? `${p.name.replaceAll("_", " ")} failed`
    : toolLabel(p.name, p.done ? p.output : undefined);
</script>

<template>
  <section class="as-panel" aria-label="Assistant">
    <header class="as-head">
      <strong class="as-title"><span class="as-dot" aria-hidden="true" />Assistant</strong>
      <button
        v-if="isConfigured(settings) && !showSettings"
        type="button"
        class="as-model"
        :title="`${providerName}: change model`"
        @click="showSettings = true"
      >
        {{ settings.model }}
      </button>
      <span class="as-spacer" />
      <button
        v-if="messages.length > 0"
        type="button"
        class="as-icon"
        title="New conversation"
        :disabled="running"
        @click="reset"
      >
        New
      </button>
      <button
        type="button"
        class="as-icon"
        title="Settings"
        aria-label="Settings"
        @click="showSettings = !showSettings"
      >
        &#9881;
      </button>
      <button type="button" class="as-icon" title="Close" aria-label="Close" @click="emit('close')">
        &times;
      </button>
    </header>

    <AssistantSettings
      v-if="showSettings"
      class="as-scroll"
      :model-value="settings"
      :catalog="catalog"
      @save="onSave"
      @cancel="showSettings = false"
      @catalog="catalog = $event"
    />

    <template v-else>
      <div ref="scroller" class="as-scroll as-log">
        <div v-if="messages.length === 0" class="as-intro">
          <button
            type="button"
            class="as-forecast"
            :disabled="running"
            @click="send(FORECAST_PROMPT)"
          >
            What can I hear now?
          </button>
          <p class="as-note">
            Predictions are heuristic. A schedule says what is on air, not what you will hear.
          </p>
          <div class="as-prompts">
            <button v-for="p in prompts" :key="p" type="button" class="as-chipbtn" @click="send(p)">
              {{ p }}
            </button>
          </div>
        </div>

        <article v-for="m in messages" :key="m.id" class="as-msg" :class="`as-${m.role}`">
          <template v-for="(p, i) in m.parts" :key="i">
            <div v-if="p.kind === 'text' && m.role === 'user'" class="as-text">{{ p.text }}</div>
            <!-- eslint-disable-next-line vue/no-v-html -- renderMarkdown escapes all HTML -->
            <div
              v-else-if="p.kind === 'text'"
              class="as-text as-md"
              v-html="renderMarkdown(p.text)"
            />
            <div v-else class="as-tool" :class="{ 'as-tool-err': p.error }">
              <button
                type="button"
                class="as-toolbtn"
                :aria-expanded="p.open"
                @click="p.open = !p.open"
              >
                <span class="as-state">{{ p.error ? "!" : p.done ? "✓" : "…" }}</span>
                {{ chip(p) }}
              </button>
              <pre v-if="p.open" class="as-json">{{
                pretty({ input: p.input, ...(p.error ? { error: p.error } : { output: p.output }) })
              }}</pre>
            </div>
          </template>
          <div v-if="m.error" class="as-error" role="alert">
            <b>The assistant stopped:</b> {{ m.error.message }}
            <p v-if="m.error.hint">{{ m.error.hint }}</p>
          </div>
          <div v-if="m.stopped" class="as-stopped">Stopped.</div>
        </article>
      </div>

      <div v-if="running" class="as-status" role="status">
        <span class="as-pulse" aria-hidden="true" />
        <span>{{ statusText }}</span>
        <button type="button" class="as-stop" @click="stop">Stop</button>
      </div>

      <form class="as-compose" @submit.prevent="send(input)">
        <textarea
          v-model="input"
          rows="2"
          placeholder="Ask a follow-up…"
          :disabled="running"
          @keydown="onKey"
        />
        <button type="submit" class="as-send" :disabled="running || !input.trim()">Send</button>
      </form>
    </template>
  </section>
</template>

<style scoped>
.as-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
  line-height: 1.5;
}
.as-head {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  border-bottom: 1px solid var(--vp-c-divider);
  border-top: 3px solid var(--ex-ai);
  flex: none;
}
.as-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}
.as-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ex-ai);
}
.as-spacer {
  flex: 1;
}
.as-model {
  max-width: 11em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  padding: 1px 8px;
  background: var(--ex-ai-soft);
  color: var(--vp-c-text-2);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.as-icon {
  border: 0;
  background: none;
  color: var(--vp-c-text-2);
  font: inherit;
  font-size: 16px;
  line-height: 1;
  padding: 4px 6px;
  border-radius: 4px;
  cursor: pointer;
}
.as-icon:hover:not(:disabled) {
  background: var(--vp-c-bg-soft);
}
.as-icon:disabled {
  opacity: 0.4;
}
.as-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}
.as-log {
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.as-intro {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.as-forecast {
  padding: 10px 14px;
  border: 0;
  border-radius: 8px;
  background: var(--ex-ai);
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.as-forecast:disabled {
  opacity: 0.6;
}
.as-note {
  margin: 0;
  color: var(--vp-c-text-3);
  font-size: 12px;
}
.as-prompts {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.as-chipbtn {
  text-align: left;
  padding: 6px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font: inherit;
  cursor: pointer;
}
.as-chipbtn:hover {
  border-color: var(--ex-ai);
  background: var(--ex-ai-soft);
}
.as-msg {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: 100%;
}
.as-user {
  align-self: flex-end;
  max-width: 92%;
}
.as-user .as-text {
  background: var(--vp-c-bg-soft);
  border-radius: 10px 10px 2px 10px;
  padding: 6px 10px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.as-assistant {
  border-left: 3px solid var(--ex-ai);
  padding-left: 9px;
}
.as-md :deep(p),
.as-md :deep(ul),
.as-md :deep(ol) {
  margin: 0 0 6px;
}
.as-md :deep(ul),
.as-md :deep(ol) {
  padding-left: 1.3em;
}
.as-md :deep(li) {
  margin: 2px 0;
}
.as-md :deep(h3),
.as-md :deep(h4),
.as-md :deep(h5),
.as-md :deep(h6) {
  margin: 8px 0 4px;
  font-size: 13.5px;
  font-weight: 700;
  border: 0;
  padding: 0;
  letter-spacing: 0;
}
.as-md :deep(code) {
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--vp-c-bg-soft);
  font-size: 12px;
}
.as-md :deep(a) {
  color: var(--ex-ai);
  text-decoration: underline;
}
.as-md {
  overflow-wrap: anywhere;
}
.as-md :deep(.md-table) {
  margin: 0 0 8px;
  overflow-x: auto;
}
.as-md :deep(table) {
  display: table;
  width: 100%;
  margin: 0;
  border-collapse: collapse;
  font-size: 12.5px;
  line-height: 1.4;
}
.as-md :deep(th),
.as-md :deep(td) {
  padding: 3px 6px;
  border: 1px solid var(--vp-c-divider);
  text-align: left;
  vertical-align: top;
  overflow-wrap: normal;
  word-break: normal;
}
.as-md :deep(tr) {
  background: transparent;
}
.as-md :deep(th),
.as-md :deep(td:first-child) {
  font-weight: 600;
  white-space: nowrap;
  background: var(--vp-c-bg-soft);
}
.as-tool {
  font-size: 12px;
}
.as-toolbtn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  padding: 1px 9px 1px 6px;
  background: var(--ex-ai-soft);
  color: var(--vp-c-text-2);
  font: inherit;
  cursor: pointer;
}
.as-state {
  font-weight: 700;
  color: var(--ex-ai);
}
.as-tool-err .as-toolbtn,
.as-tool-err .as-state {
  color: #dc2626;
}
.as-json {
  margin: 4px 0 0;
  padding: 6px 8px;
  max-height: 240px;
  overflow: auto;
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  font-size: 11px;
  line-height: 1.4;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.as-error {
  padding: 8px 10px;
  border-radius: 6px;
  background: rgba(220, 38, 38, 0.1);
  overflow-wrap: anywhere;
}
.as-error p {
  margin: 4px 0 0;
}
.as-stopped {
  color: var(--vp-c-text-3);
  font-size: 12px;
}
.as-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-top: 1px solid var(--vp-c-divider);
  background: var(--ex-ai-soft);
  flex: none;
}
.as-status > span:nth-child(2) {
  flex: 1;
}
.as-pulse {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ex-ai);
  animation: as-pulse 1.1s ease-in-out infinite;
}
@keyframes as-pulse {
  50% {
    opacity: 0.25;
    transform: scale(0.7);
  }
}
@media (prefers-reduced-motion: reduce) {
  .as-pulse {
    animation: none;
  }
}
.as-stop {
  border: 1px solid var(--ex-ai);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font: inherit;
  padding: 2px 10px;
  cursor: pointer;
}
.as-compose {
  display: flex;
  gap: 6px;
  padding: 8px 10px;
  border-top: 1px solid var(--vp-c-divider);
  flex: none;
}
.as-compose textarea {
  flex: 1;
  min-width: 0;
  resize: none;
  padding: 6px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font: inherit;
}
.as-compose textarea:focus {
  outline: 2px solid var(--ex-ai);
  outline-offset: -1px;
}
.as-send {
  align-self: flex-end;
  padding: 6px 12px;
  border: 0;
  border-radius: 6px;
  background: var(--ex-ai);
  color: #fff;
  font: inherit;
  cursor: pointer;
}
.as-send:disabled {
  opacity: 0.5;
  cursor: default;
}
</style>
