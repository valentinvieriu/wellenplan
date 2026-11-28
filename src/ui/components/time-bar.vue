<script setup lang="ts">
// The schedule's time row, the one home of the selected time: step, follow
// the clock, slide through the window, or jump (the clock opens Tonight and
// another time). Also: whether to fill the window.
import { computed, ref, watch } from "vue";
import type { Place, Window } from "../../domain/types.ts";
import {
  dateTimeInputValue,
  fmtDay,
  fmtLocal,
  fmtUtc,
  nightSpans,
  tonightStart,
} from "../helpers.ts";
import PopButton from "./pop-button.vue";

const props = defineProps<{
  window: Window;
  /** The selected time. */
  at: Date;
  /** The selected time follows the clock. */
  live: boolean;
  /** The clock, for "in 3 h" when the time is pinned. */
  now: Date;
  place: Place;
  full: boolean;
}>();
const emit = defineEmits<{
  "update:at": [Date];
  "update:full": [boolean];
  live: [];
  /** A jump (Tonight, Other time): the window starts again around it. */
  jump: [Date];
}>();

const MIN = 60_000;
const minutes = computed(() =>
  Math.round((props.window.to.getTime() - props.window.from.getTime()) / MIN),
);
const offset = computed(() => Math.round((props.at.getTime() - props.window.from.getTime()) / MIN));
// The slider stays inside the window; the steps may leave it (the planner moves the window).
const setOffset = (m: number) =>
  emit(
    "update:at",
    new Date(props.window.from.getTime() + Math.max(0, Math.min(minutes.value - 1, m)) * MIN),
  );
const step = (m: number) => emit("update:at", new Date(props.at.getTime() + m * MIN));
const hourMarks = computed(() => {
  const out: string[] = [];
  const step = minutes.value > 14 * 60 ? 3 : minutes.value > 9 * 60 ? 2 : 1;
  for (let h = 0; h * 60 <= minutes.value; h += step) {
    out.push(
      String(new Date(props.window.from.getTime() + h * 3600_000).getHours()).padStart(2, "0"),
    );
  }
  return out;
});
const nights = computed(() => nightSpans(props.place.lat, props.place.lon, props.window));
const midnights = computed(() => {
  const out: number[] = [];
  const t = new Date(props.window.from);
  t.setHours(24, 0, 0, 0);
  const w0 = props.window.from.getTime();
  const span = props.window.to.getTime() - w0;
  for (; t < props.window.to; t.setDate(t.getDate() + 1)) {
    out.push(((t.getTime() - w0) / span) * 100);
  }
  return out;
});
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const dayPrefix = computed(() =>
  sameDay(props.at, props.now) ? "" : props.at.toLocaleDateString(undefined, { weekday: "short" }),
);

// ----------------------------------------------------------------- jump menu
const jumpOpen = ref(false);
const draft = ref("");
watch(jumpOpen, (o) => {
  if (o) draft.value = dateTimeInputValue(props.at);
});
const tonight = computed(() => tonightStart(props.place.lat, props.place.lon, props.now));
/** Once the evening has begun, Now is tonight. */
const tonightBegun = computed(() => tonight.value <= props.now);
const DAY = 86_400_000;
const minPick = computed(() => dateTimeInputValue(new Date(props.now.getTime() - DAY)));
const maxPick = computed(() => dateTimeInputValue(new Date(props.now.getTime() + 6 * DAY)));
function jump(d: Date, close: () => void) {
  emit("jump", d);
  close();
}
function go(close: () => void) {
  const d = new Date(draft.value);
  if (!Number.isNaN(d.getTime())) jump(d, close);
}
const windowText = computed(
  () =>
    `${fmtDay(props.window.from)} ${fmtLocal(props.window.from)} to ${fmtDay(props.window.to)} ${fmtLocal(props.window.to)}`,
);

/** "in 3 h", "40 min ago": how far the pinned time is from the clock. */
const relative = computed(() => {
  const m = Math.round((props.at.getTime() - props.now.getTime()) / MIN);
  if (Math.abs(m) < 1) return "now";
  const a = Math.abs(m);
  const txt = a < 60 ? `${a} min` : `${Math.round(a / 30) / 2} h`.replace(".5", "½");
  return m > 0 ? `in ${txt}` : `${txt} ago`;
});
</script>

<template>
  <div class="tbar">
    <button class="step" aria-label="30 minutes earlier" @click="step(-30)">&minus;30</button>
    <PopButton v-model:open="jumpOpen" label="Jump to a time" btn-class="clock">
      <template #trigger>
        <span class="sr"
          >Selected time {{ dayPrefix }} {{ fmtLocal(at) }}, {{ live ? "live" : relative }}.
          Change:</span
        >
        <b aria-hidden="true"
          ><span v-if="dayPrefix" class="day">{{ dayPrefix }} </span>{{ fmtLocal(at) }}</b
        >
        <small :class="{ live }" aria-hidden="true"
          >{{ fmtUtc(at) }} UTC<span class="lv"> · {{ live ? "live" : relative }}</span></small
        >
        <span class="caret" aria-hidden="true" />
      </template>
      <template #default="{ close }">
        <h4>Jump to</h4>
        <button type="button" class="jump" :disabled="tonightBegun" @click="jump(tonight, close)">
          Tonight <b>{{ fmtLocal(tonight) }}</b>
        </button>
        <p v-if="tonightBegun" class="note">The evening has begun: Now is tonight.</p>
        <form class="other" @submit.prevent="go(close)">
          <label
            >Other time
            <input v-model="draft" type="datetime-local" :min="minPick" :max="maxPick" required
          /></label>
          <button type="submit" class="primary">Go</button>
        </form>
        <p class="note">
          Showing {{ windowText }}. Weather follows the hours shown; solar flux and Kp are today's
          values.
        </p>
      </template>
    </PopButton>
    <button
      class="now"
      :class="{ on: live }"
      :aria-pressed="live"
      :title="live ? 'Following the clock' : 'Back to now, following the clock'"
      @click="emit('live')"
    >
      Now
    </button>
    <button class="step plus" aria-label="30 minutes later" @click="step(30)">+30</button>
    <div class="time">
      <div class="track">
        <div class="shade" aria-hidden="true">
          <i
            v-for="(n, i) in nights"
            :key="i"
            class="night"
            :style="{ left: n.a * 100 + '%', width: (n.b - n.a) * 100 + '%' }"
          />
          <i v-for="m in midnights" :key="m" class="midnight" :style="{ left: m + '%' }" />
        </div>
        <input
          type="range"
          min="0"
          :max="minutes - 1"
          step="5"
          :value="offset"
          aria-label="Time in the next hours"
          @input="setOffset(Number(($event.target as HTMLInputElement).value))"
        />
      </div>
      <div class="hrs" aria-hidden="true">
        <span v-for="(h, i) in hourMarks" :key="i">{{ h }}</span>
      </div>
    </div>
    <button
      class="fullbtn"
      :aria-pressed="full"
      :aria-label="full ? 'Exit full view' : 'Full view'"
      title="Fill the window with the schedule (F)"
      @click="emit('update:full', !full)"
    >
      <span class="ico" aria-hidden="true">&#10530;</span>
      <span class="txt">{{ full ? "Exit full view" : "Full view" }}</span>
    </button>
  </div>
</template>

<style scoped>
.tbar {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 6px 8px;
  align-items: center;
  padding: 6px 12px;
  background: var(--vp-c-bg-soft);
  border-bottom: 1px solid var(--vp-c-divider);
}
button {
  height: 28px;
  padding: 0 10px;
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
.tbar :deep(.clock) {
  display: flex;
  align-items: baseline;
  gap: 8px;
  height: 28px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: none;
  white-space: nowrap;
}
.tbar :deep(.clock:hover),
.tbar :deep(.clock[aria-expanded="true"]) {
  border-color: var(--vp-c-divider);
  background: var(--vp-c-bg);
}
.clock b {
  font: 700 18px/1 var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  letter-spacing: -0.02em;
}
.clock small {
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
.day {
  font-weight: 600;
  color: var(--vp-c-text-2);
}
.caret {
  align-self: center;
  width: 6px;
  height: 6px;
  margin-left: -2px;
  border-right: 1.5px solid var(--vp-c-text-3);
  border-bottom: 1.5px solid var(--vp-c-text-3);
  transform: translateY(-2px) rotate(45deg);
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
h4 {
  margin: 0;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
}
.jump {
  height: auto;
  min-height: 32px;
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
.other {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: flex-end;
}
.other label {
  display: grid;
  gap: 3px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.other input {
  min-width: 0;
  height: 30px;
  padding: 2px 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font: inherit;
}
button.primary {
  height: 30px;
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #fff;
}
.note {
  margin: 0;
  max-width: 300px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--vp-c-text-3);
}
.time {
  flex: 1 1 200px;
  min-width: 150px;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.track {
  position: relative;
}
.shade {
  position: absolute;
  inset: 4px 8px;
  pointer-events: none;
}
.night {
  position: absolute;
  top: 0;
  bottom: 0;
  border-radius: 3px;
  /* twice the schedule's night tint: the strip is small */
  background: linear-gradient(var(--ex-night), var(--ex-night)), var(--ex-night);
}
.midnight {
  position: absolute;
  top: -3px;
  bottom: -3px;
  border-left: 1px dashed var(--vp-c-text-3);
}
.time input {
  position: relative;
  width: 100%;
  margin: 0;
  accent-color: var(--vp-c-brand-1);
}
.now.on {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-weight: 600;
}
.hrs {
  display: flex;
  justify-content: space-between;
  padding: 0 2px;
  font: 500 10px/1 var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  color: var(--vp-c-text-3);
}
.ico {
  display: none;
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

@media (max-width: 720px) {
  button {
    height: 34px;
  }
  /* line 1: -30, clock, Now, +30, Full view pushed right; line 2: the slider */
  .fullbtn {
    margin-left: auto;
    padding: 0 10px;
  }
  .txt,
  .lv {
    display: none;
  }
  .ico {
    display: inline;
    font-size: 16px;
  }
  .tbar :deep(.clock) {
    height: 34px;
    padding: 0 6px;
  }
  /* one line at 390 px: the clock keeps its time and caret; Now shows live */
  .clock small {
    display: none;
  }
  .jump,
  .other input,
  button.primary {
    min-height: 40px;
  }
  .time {
    order: 10;
    flex: 1 1 100%;
  }
}
</style>
