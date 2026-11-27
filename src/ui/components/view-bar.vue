<script setup lang="ts">
// The schedule's own toolbar: which view, which moment, which frequency.
import { computed, ref, watch } from "vue";
import type { Window } from "../../domain/types.ts";
import { fmtLocal, fmtUtc } from "../helpers.ts";

export type ScheduleView = "freq" | "now";

const props = defineProps<{
  view: ScheduleView;
  window: Window;
  /** The selected time. */
  at: Date;
  /** The selected time follows the clock. */
  live: boolean;
  /** The clock is inside the window, so "Now" can be chosen. */
  canLive: boolean;
  full: boolean;
  /** The tuned frequency in kHz (FM included), shown in the box. */
  tunedKhz?: number;
}>();
const emit = defineEmits<{
  "update:view": [ScheduleView];
  "update:at": [Date];
  "update:full": [boolean];
  live: [];
  /** A frequency in kHz (FM included), or undefined to clear. */
  tune: [number | undefined];
}>();

const VIEWS: { id: ScheduleView; label: string }[] = [
  { id: "freq", label: "By frequency" },
  { id: "now", label: "On air now" },
];
const MIN = 60_000;
const minutes = computed(() =>
  Math.round((props.window.to.getTime() - props.window.from.getTime()) / MIN),
);
const offset = computed(() => Math.round((props.at.getTime() - props.window.from.getTime()) / MIN));
const setOffset = (m: number) =>
  emit(
    "update:at",
    new Date(props.window.from.getTime() + Math.max(0, Math.min(minutes.value - 1, m)) * MIN),
  );
const hourMarks = computed(() => {
  const out: string[] = [];
  const step = minutes.value > 14 * 60 ? 3 : 1;
  for (let h = 0; h * 60 <= minutes.value; h += step) {
    out.push(
      String(new Date(props.window.from.getTime() + h * 3600_000).getHours()).padStart(2, "0"),
    );
  }
  return out;
});

// "Tune to": kHz, or MHz for FM (87.5 to 108).
const text = ref("");
const fmtTuned = (khz: number) => (khz >= 87500 ? (khz / 1000).toFixed(1) : String(khz));
watch(
  () => props.tunedKhz,
  (k) => {
    if (k === undefined) text.value = "";
    else if (parse(text.value) !== k) text.value = fmtTuned(k);
  },
  { immediate: true },
);
function parse(v: string): number | undefined {
  const n = Number.parseFloat(v.replace(",", "."));
  if (!Number.isFinite(n) || n <= 0) return undefined;
  return n >= 87.5 && n <= 108 ? Math.round(n * 1000) : n;
}
let timer: ReturnType<typeof setTimeout> | undefined;
function onInput() {
  clearTimeout(timer);
  timer = setTimeout(() => emit("tune", parse(text.value)), 500);
}
function onEnter() {
  clearTimeout(timer);
  emit("tune", parse(text.value));
}
</script>

<template>
  <div class="vbar">
    <div class="seg view" role="group" aria-label="View">
      <button
        v-for="v in VIEWS"
        :key="v.id"
        :class="{ on: view === v.id }"
        :aria-pressed="view === v.id"
        @click="emit('update:view', v.id)"
      >
        {{ v.label }}
      </button>
    </div>

    <div class="clock" :title="live ? 'Following the clock' : 'A fixed time'">
      <b>{{ fmtLocal(at) }}</b>
      <small :class="{ live }">{{ fmtUtc(at) }} UTC<template v-if="live"> · live</template></small>
    </div>
    <div class="tctl">
      <button aria-label="30 minutes earlier" @click="setOffset(offset - 30)">&minus;30</button>
      <button
        :disabled="!canLive || live"
        :title="canLive ? 'Follow the clock' : 'The clock is outside this window'"
        @click="emit('live')"
      >
        Now
      </button>
      <button aria-label="30 minutes later" @click="setOffset(offset + 30)">+30</button>
    </div>
    <div class="time">
      <input
        type="range"
        min="0"
        :max="minutes - 1"
        step="5"
        :value="offset"
        aria-label="Time in this window"
        @input="setOffset(Number(($event.target as HTMLInputElement).value))"
      />
      <div class="hrs" aria-hidden="true">
        <span v-for="(h, i) in hourMarks" :key="i">{{ h }}</span>
      </div>
    </div>

    <label class="jump" title="The number on your radio's display. FM in MHz.">
      <span>Tune to</span>
      <input
        v-model="text"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        placeholder="6160"
        @input="onInput"
        @keydown.enter="onEnter"
      />
      <span>kHz</span>
    </label>

    <button
      class="fullbtn"
      :aria-pressed="full"
      title="Fill the window with the schedule (F)"
      @click="emit('update:full', !full)"
    >
      {{ full ? "Exit full view" : "Full view" }}
    </button>
  </div>
</template>

<style scoped>
.vbar {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  align-items: center;
  padding: 8px 12px;
  background: var(--vp-c-bg-soft);
  border-bottom: 1px solid var(--vp-c-divider);
}
button {
  padding: 4px 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-size: 12.5px;
  color: var(--vp-c-text-1);
  white-space: nowrap;
  cursor: pointer;
}
button:disabled {
  opacity: 0.5;
  cursor: default;
}
.seg {
  display: inline-flex;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 6px;
  overflow: hidden;
}
.seg button {
  padding: 5px 13px;
  border: 0;
  border-radius: 0;
  border-right: 1px solid var(--vp-c-brand-1);
  font-size: 13px;
  color: var(--vp-c-text-2);
}
.seg button:last-child {
  border-right: 0;
}
.seg button.on {
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
  font-weight: 600;
}
.clock {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}
.clock b {
  font: 700 22px/1 var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  letter-spacing: -0.02em;
}
.clock small {
  margin-top: 3px;
  font-size: 11px;
  color: var(--vp-c-text-3);
}
.clock small.live::before {
  content: "";
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-right: 4px;
  border-radius: 50%;
  background: var(--vp-c-danger-1, #e11d48);
}
.tctl {
  display: flex;
  gap: 6px;
}
.time {
  flex: 1 1 200px;
  min-width: 150px;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.time input {
  width: 100%;
  margin: 0;
  accent-color: var(--vp-c-brand-1);
}
.hrs {
  display: flex;
  justify-content: space-between;
  padding: 0 2px;
  font: 500 10px/1 var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  color: var(--vp-c-text-3);
}
.jump {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}
.jump input {
  width: 88px;
  padding: 4px 8px;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font: 700 14px/1.3 var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
}
.jump input::placeholder {
  font-weight: 500;
  color: var(--vp-c-text-3);
}
.fullbtn {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-weight: 600;
}
button:focus-visible,
input:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
</style>
