<script setup lang="ts">
import {
  computed,
  markRaw,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  useId,
  watch,
} from "vue";
import type { ModelMessage } from "ai";
import type { AssistantContext, Slot } from "../../domain/types.ts";
import { slotKey } from "../../ui/helpers.ts";
import { renderMarkdown } from "../markdown.ts";
import { slotFor, type StationPick } from "../picks.ts";
import {
  focusPrompts,
  forecastLabel,
  forecastPrompt,
  type QuestionSubject,
  SUGGESTED_PROMPTS,
} from "../prompt.ts";
import {
  type AiSettings,
  createModel,
  DEFAULT_SETTINGS,
  explainError,
  findLocal,
  isConfigured,
  loadSettings,
  type LocalFind,
  mayLookLocally,
  modelLine,
  type Problem,
  saveSettings,
} from "../settings.ts";
import { doing, type Step, stepLabel, stepsSummary } from "../steps.ts";
import AssistantSettings from "./assistant-settings.vue";
import FirstRun from "./first-run.vue";
import ModelPicker from "./model-picker.vue";
import PickCard from "./pick-card.vue";
import { useModels } from "./use-models.ts";

const props = defineProps<{
  getContext: () => AssistantContext;
  /** The broadcast the listener asks about. */
  focus?: Slot;
  /** What the list shows now, e.g. "20:00, SW2". */
  contextLabel?: string;
  /** Already in My list. */
  inList?: (slot: Slot) => boolean;
  /** The list shows only the picks. */
  only?: boolean;
}>();
const emit = defineEmits<{
  "clear-focus": [];
  select: [slot: Slot];
  add: [slots: readonly Slot[]];
  picks: [slots: readonly Slot[]];
  "update:only": [on: boolean];
}>();

// ---------------------------------------------------------------- the model

type View = "looking" | "first" | "settings" | "chat";
const settings = ref<AiSettings>(DEFAULT_SETTINGS);
const view = ref<View>("looking");
const found = shallowRef<readonly LocalFind[]>([]);
const nothingFound = ref(false);
const list = useModels();
const modelOpen = ref(false);
const modelButton = ref<HTMLButtonElement>();
const modelRowId = useId();
const leaving = new AbortController();

const chosenModel = computed(() => list.models.value.find((m) => m.id === settings.value.model));

/** Looks for Ollama and LM Studio on this computer. Finding none is no error: the form follows. */
async function look() {
  view.value = "looking";
  nothingFound.value = false;
  const f = await findLocal(leaving.signal);
  if (leaving.signal.aborted || view.value !== "looking") return;
  found.value = f;
  nothingFound.value = f.length === 0;
  view.value = f.length > 0 ? "first" : "settings";
}
onMounted(() => {
  settings.value = loadSettings();
  if (isConfigured(settings.value)) view.value = "chat";
  else if (settings.value.kind === "" && mayLookLocally()) void look();
  else view.value = "settings";
});

function keep(value: AiSettings) {
  settings.value = value;
  saveSettings(value);
}
function onSave(value: AiSettings) {
  keep(value);
  view.value = "chat";
  void focusInput();
}
function toggleModel() {
  modelOpen.value = !modelOpen.value;
  if (modelOpen.value) list.ensure(settings.value);
}
function closeModel() {
  modelOpen.value = false;
  modelButton.value?.focus();
}

// ----------------------------------------------------------------- the chat

type Block =
  | { kind: "text"; text: string }
  | { kind: "picks"; at: Date; picks: readonly StationPick[] };
interface Answer {
  id: number;
  question: string;
  subject: QuestionSubject;
  /** The history before the question, for another try. */
  before: readonly ModelMessage[];
  steps: Step[];
  stepsOpen: boolean;
  blocks: Block[];
  seconds?: number;
  problem?: Problem;
  note?: string;
}

const answers = ref<Answer[]>([]);
// The messages for the model, and whose reasoning is in them.
let history: readonly ModelMessage[] = [];
let historyOf = "";
const input = ref("");
const running = ref(false);
const phase = ref("");
const elapsed = ref(0);
const root = ref<HTMLElement>();
const scroller = ref<HTMLElement>();
const inputBox = ref<HTMLTextAreaElement>();
let controller: AbortController | undefined;
let timer: ReturnType<typeof setInterval> | undefined;
let seq = 0;

/** The time the list looks at; undefined for now. */
const at = computed(() => {
  const t = props.getContext().at;
  return t && Math.abs(t.getTime() - Date.now()) > 5 * 60_000 ? t : undefined;
});
const languages = computed(() => props.getContext().schedule?.labels.lang ?? {});
const focusName = computed(() =>
  props.focus ? `${props.focus.broadcast.khz} ${props.focus.broadcast.station}` : "",
);
/** The last answer with stations: "Show only these" is about its cards. */
const lastPicks = computed(
  () => answers.value.findLast((a) => a.blocks.some((b) => b.kind === "picks"))?.id,
);
const slotsOf = (picks: readonly StationPick[]) => picks.map((p) => p.slot);
/** The slot in the list as it is now: the time may have moved since the answer. */
const current = (s: Slot): Slot => slotFor(s.broadcast.id, props.getContext()) ?? s;
const has = (s: Slot): boolean => props.inList?.(s) ?? false;
const missing = (picks: readonly StationPick[]) => slotsOf(picks).filter((s) => !has(s));
const addAllLabel = (picks: readonly StationPick[]): string => {
  const n = missing(picks).length;
  if (n === 0) return "All in my list";
  return n === picks.length ? `Add all ${n} to my list` : `Add the other ${n} to my list`;
};

const scrollDown = async (force = false) => {
  await nextTick();
  const el = scroller.value;
  if (!el) return;
  if (force || el.scrollHeight - el.scrollTop - el.clientHeight < 160) {
    el.scrollTop = el.scrollHeight;
  }
};

/** Text that follows text goes on; after cards it starts a new block. */
const addText = (a: Answer, delta: string) => {
  const last = a.blocks.at(-1);
  if (last?.kind === "text") last.text += delta;
  else a.blocks.push({ kind: "text", text: delta });
};
const addPicks = (a: Answer, picks: readonly StationPick[], when: Date) => {
  const block = a.blocks.find((b) => b.kind === "picks");
  const before = block?.picks ?? [];
  const known = new Set(slotsOf(before));
  // Raw, so that the planner gets its own slots back and not proxies of them.
  const all = markRaw([...before, ...picks.filter((p) => !known.has(p.slot))]);
  if (block) block.picks = all;
  else a.blocks.push({ kind: "picks", at: when, picks: all });
  emit("picks", slotsOf(all));
};

const emptyAnswer = (finish: string | undefined, using: AiSettings): Problem => {
  if (finish === "content-filter") {
    return { title: "The model declined to answer.", hint: "Ask in another way." };
  }
  if (finish === "length" && using.reasoning === "none") {
    return {
      title: "The model got stuck.",
      hint: "Try again. If it happens often, turn reasoning on or choose another model.",
    };
  }
  return {
    title: "The model gave no answer.",
    hint:
      finish === "length"
        ? "It used up its room for reasoning. Set Reasoning lower, or choose another model."
        : "Try again, or choose another model.",
  };
};

const send = async (text: string, about?: QuestionSubject) => {
  const question = text.trim();
  if (!question || running.value || !isConfigured(settings.value)) return;
  const subject = about ?? { focus: props.focus, contextLabel: props.contextLabel };
  const using = settings.value;
  const owner = [using.kind, using.baseURL, using.model, using.apiKey].join("\n");
  asked.value = subject.focus ? slotKey(subject.focus) : "";
  modelOpen.value = false;
  running.value = true;
  phase.value = "Waiting for the model";
  elapsed.value = 0;
  answers.value.push({
    id: ++seq,
    question,
    subject: markRaw(subject),
    before: markRaw([...history]),
    steps: [],
    stepsOpen: false,
    blocks: [],
  });
  const a = answers.value.at(-1)!;
  const t0 = Date.now();
  const seconds = () => Math.round((Date.now() - t0) / 1000);
  timer = setInterval(() => (elapsed.value = seconds()), 500);
  controller = new AbortController();
  const { signal } = controller;
  void scrollDown(true);
  try {
    const [{ portableHistory, runAgent }, model] = await Promise.all([
      import("../agent.ts"),
      createModel(using),
    ]);
    // Another model cannot use this one's reasoning.
    if (historyOf !== owner) history = portableHistory(history);
    const result = await runAgent({
      model,
      getContext: props.getContext,
      subject,
      reasoning: using.reasoning,
      history,
      userText: question,
      signal,
      onEvent: (e) => {
        switch (e.type) {
          case "status":
            if (e.phase === "waiting") phase.value = "Waiting for the model";
            else if (e.phase === "thinking") phase.value = "Thinking";
            else if (e.phase === "writing") phase.value = "Writing";
            break;
          case "text":
            addText(a, e.delta);
            break;
          case "tool-call":
            phase.value = doing(e.name);
            a.steps.push({ id: e.id, name: e.name, input: e.input, done: false });
            // What follows is a new thought, not the same sentence.
            if (a.blocks.at(-1)?.kind === "text") addText(a, "\n\n");
            break;
          case "tool-result":
          case "tool-error": {
            const step = a.steps.find((s) => s.id === e.id);
            if (!step) break;
            step.done = true;
            if (e.type === "tool-result") step.output = markRaw(Object(e.output) as object);
            else step.error = e.error;
            break;
          }
          case "picks":
            addPicks(a, e.picks, e.at);
            break;
          case "error":
            a.problem = explainError(e.error, using);
            break;
          default:
            break;
        }
        void scrollDown();
      },
    });
    const empty = !a.blocks.some((b) => b.kind === "picks" || b.text.trim() !== "");
    if (result.aborted) a.note = "Stopped.";
    else if (!result.failed && empty) a.problem = emptyAnswer(result.finish, using);
    else if (result.finish === "length") a.note = "Cut off: the model reached its length limit.";
    // A failed question is asked again from here, so the model does not see it twice.
    if (!a.problem) {
      history = result.messages;
      historyOf = owner;
    }
  } catch (error) {
    a.problem = explainError(error, using);
  } finally {
    a.seconds = seconds();
    running.value = false;
    clearInterval(timer);
    controller = undefined;
    void scrollDown();
  }
};

const ask = () => {
  const text = input.value;
  if (running.value || !text.trim()) return;
  input.value = "";
  void send(text);
};
const retry = (a: Answer) => {
  if (running.value) return;
  const had = a.id === lastPicks.value;
  answers.value = answers.value.filter((x) => x.id !== a.id);
  // Its stations go with it; the ones before count again.
  if (had) {
    const last = answers.value.find((x) => x.id === lastPicks.value);
    emit("picks", last?.blocks.flatMap((b) => (b.kind === "picks" ? slotsOf(b.picks) : [])) ?? []);
  }
  history = a.before;
  void send(a.question, a.subject);
};
const stop = () => controller?.abort();
const reset = () => {
  if (running.value) return;
  answers.value = [];
  history = [];
  asked.value = "";
  emit("picks", []);
  void focusInput();
};
const onKey = (e: KeyboardEvent) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    ask();
  }
};
onBeforeUnmount(() => {
  leaving.abort();
  controller?.abort();
  clearInterval(timer);
});

// --------------------------------------------------- a broadcast to ask about

/** The broadcast of the last question: its suggestions have done their job. */
const asked = ref("");
const offerFocus = computed(
  () =>
    props.focus !== undefined &&
    answers.value.length > 0 &&
    !running.value &&
    asked.value !== slotKey(props.focus),
);
watch(
  () => props.focus,
  (f) => {
    // "Ask about this" leads to the chat, not to a form that was left open.
    if (f && view.value === "settings" && isConfigured(settings.value)) view.value = "chat";
  },
);

const focusInput = async () => {
  await nextTick();
  const first = inputBox.value ?? root.value?.querySelector<HTMLElement>("select, input, button");
  first?.focus();
};
/** The planner's own settings lead here. */
const openSettings = async () => {
  modelOpen.value = false;
  view.value = "settings";
  await nextTick();
  root.value?.querySelector<HTMLElement>("select")?.focus();
};
defineExpose({ focusInput, openSettings });

const pretty = (s: Step): string => {
  try {
    return JSON.stringify(
      { input: s.input, ...(s.error ? { error: s.error } : { output: s.output }) },
      undefined,
      1,
    );
  } catch {
    return String(s.output);
  }
};
</script>

<template>
  <section ref="root" class="as-panel" aria-label="Assistant">
    <div v-if="view === 'looking'" class="as-scroll as-form" role="status">
      Looking for a model on this computer…
    </div>
    <FirstRun
      v-else-if="view === 'first'"
      class="as-scroll"
      :found="found"
      @start="onSave"
      @other="view = 'settings'"
    />
    <div v-else-if="view === 'settings'" class="as-scroll">
      <p v-if="nothingFound" class="as-notfound" role="status">
        No model server was found on this computer.
      </p>
      <AssistantSettings
        :model-value="settings"
        @save="onSave"
        @cancel="view = 'chat'"
        @look="look"
      />
    </div>

    <template v-else>
      <div class="as-top" @keydown.esc="modelOpen && ($event.stopPropagation(), closeModel())">
        <div class="as-topline">
          <button
            ref="modelButton"
            type="button"
            class="as-model"
            :aria-expanded="modelOpen"
            :aria-controls="modelRowId"
            title="Change the model or its reasoning"
            @click="toggleModel"
          >
            <span>{{ modelLine(settings, chosenModel) }}</span>
            <span aria-hidden="true">{{ modelOpen ? "▴" : "▾" }}</span>
          </button>
          <button
            v-if="answers.length > 0"
            type="button"
            class="as-link"
            :disabled="running"
            @click="reset"
          >
            New chat
          </button>
          <button type="button" class="as-link" @click="openSettings">Settings</button>
        </div>
        <div v-if="modelOpen" :id="modelRowId" class="as-modelrow">
          <ModelPicker
            :settings="settings"
            :models="list.models.value"
            :state="list.state.value"
            :problem="list.problem.value"
            @update="$event.model && keep({ ...settings, ...$event })"
            @refresh="list.load(settings)"
          />
          <button type="button" class="as-btn" @click="closeModel">Done</button>
        </div>
      </div>

      <div ref="scroller" class="as-scroll as-log">
        <div v-if="answers.length === 0" class="as-intro">
          <button type="button" class="as-btn as-primary as-big" @click="send(forecastPrompt(at))">
            {{ forecastLabel(at) }}
          </button>
          <ul class="as-prompts" aria-label="Suggested questions">
            <li v-for="p in [...(focus ? focusPrompts(focus) : []), ...SUGGESTED_PROMPTS]" :key="p">
              <button type="button" class="as-prompt" @click="send(p)">{{ p }}</button>
            </li>
          </ul>
          <p class="as-small">
            The answers are estimates from the schedule and a simple model, not a promise.
          </p>
        </div>

        <template v-for="a in answers" :key="a.id">
          <p class="as-question">{{ a.question }}</p>
          <article class="as-answer" :aria-busy="running && a === answers.at(-1)">
            <div v-if="a.steps.some((s) => s.done)" class="as-steps">
              <span>
                {{ stepsSummary(a.steps)
                }}{{ a.seconds === undefined ? "" : ` in ${a.seconds} s` }}.
              </span>
              <button
                type="button"
                class="as-link"
                :aria-expanded="a.stepsOpen"
                @click="a.stepsOpen = !a.stepsOpen"
              >
                {{ a.stepsOpen ? "Hide steps" : "Show steps" }}
              </button>
              <ol v-if="a.stepsOpen">
                <li v-for="s in a.steps" :key="s.id">
                  <details>
                    <summary>{{ stepLabel(s) }}</summary>
                    <pre class="as-json" tabindex="0">{{ pretty(s) }}</pre>
                  </details>
                </li>
              </ol>
            </div>

            <template v-for="(b, i) in a.blocks" :key="i">
              <!-- eslint-disable-next-line vue/no-v-html -- renderMarkdown escapes all HTML -->
              <div v-if="b.kind === 'text'" class="as-md" v-html="renderMarkdown(b.text)" />
              <div v-else class="as-picks">
                <ul aria-label="Stations to try">
                  <PickCard
                    v-for="p in b.picks"
                    :key="slotKey(p.slot)"
                    :pick="p"
                    :at="b.at"
                    :languages="languages"
                    :in-list="has(p.slot)"
                    @select="emit('select', current($event))"
                    @add="emit('add', [current($event)])"
                  />
                </ul>
                <div class="as-actions">
                  <button
                    v-if="b.picks.length > 1"
                    type="button"
                    class="as-btn as-accent"
                    :aria-disabled="missing(b.picks).length === 0"
                    @click="
                      missing(b.picks).length > 0 && emit('add', missing(b.picks).map(current))
                    "
                  >
                    {{ addAllLabel(b.picks) }}
                  </button>
                  <button
                    v-if="a.id === lastPicks"
                    type="button"
                    class="as-btn"
                    :aria-pressed="only"
                    @click="emit('update:only', !only)"
                  >
                    Show only these in the list
                  </button>
                </div>
              </div>
            </template>

            <p v-if="a.note" class="as-small">{{ a.note }}</p>
            <div v-if="a.problem" class="as-problem" role="alert">
              <p><b>{{ a.problem.title }}</b> {{ a.problem.hint }}</p>
              <button
                v-if="a === answers.at(-1)"
                type="button"
                class="as-btn"
                :disabled="running"
                @click="retry(a)"
              >
                Try again
              </button>
              <details v-if="a.problem.detail">
                <summary>Technical details</summary>
                {{ a.problem.detail }}
              </details>
            </div>
            <p v-if="a.id === lastPicks && a.seconds !== undefined" class="as-small">
              Estimates from the schedule and a simple model, not a promise.
            </p>
          </article>
        </template>
      </div>

      <div v-if="running" class="as-status">
        <span class="as-pulse" aria-hidden="true" />
        <span>
          <span role="status">{{ phase }}…</span>
          <span aria-hidden="true"> {{ elapsed }} s</span>
        </span>
        <button type="button" class="as-btn" @click="stop">Stop</button>
      </div>

      <form class="as-compose" @submit.prevent="ask">
        <ul
          v-if="offerFocus && focus"
          class="as-prompts"
          :aria-label="`Questions about ${focusName}`"
        >
          <li v-for="p in focusPrompts(focus)" :key="p">
            <button type="button" class="as-prompt" @click="send(p)">{{ p }}</button>
          </li>
        </ul>
        <div v-if="contextLabel || focus" class="as-subject">
          <span>Asking about</span>
          <span v-if="contextLabel" class="as-chip">{{ contextLabel }}</span>
          <span v-if="focus" class="as-chip">
            <span>{{ focusName }}</span>
            <button
              type="button"
              :aria-label="`Do not ask about ${focusName}`"
              title="Remove"
              @click="(emit('clear-focus'), focusInput())"
            >
              <span aria-hidden="true">&times;</span>
            </button>
          </span>
        </div>
        <div class="as-ask">
          <textarea
            ref="inputBox"
            v-model="input"
            rows="1"
            aria-label="Ask the assistant"
            :placeholder="answers.length > 0 ? 'Ask a follow-up' : 'Ask a question'"
            @keydown="onKey"
          />
          <button
            type="submit"
            class="as-btn as-primary"
            :disabled="running || input.trim() === ''"
          >
            Ask
          </button>
        </div>
      </form>
    </template>
  </section>
</template>

<style src="./assistant.css"></style>
