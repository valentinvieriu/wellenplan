<script setup lang="ts">
// The schedule's time row: which moment, and whether to fill the window.
import { computed } from "vue";
import type { Window } from "../../domain/types.ts";
import { fmtLocal, fmtUtc } from "../helpers.ts";

const props = defineProps<{
  window: Window;
  /** The selected time. */
  at: Date;
  /** The selected time follows the clock. */
  live: boolean;
  /** The clock is inside the window, so "Now" can be chosen. */
  canLive: boolean;
  full: boolean;
}>();
const emit = defineEmits<{
  "update:at": [Date];
  "update:full": [boolean];
  live: [];
}>();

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
</script>

<template>
  <div class="tbar">
    <button class="step" aria-label="30 minutes earlier" @click="setOffset(offset - 30)">
      &minus;30
    </button>
    <div class="clock" :title="live ? 'Following the clock' : 'A fixed time'">
      <b>{{ fmtLocal(at) }}</b>
      <small :class="{ live }"
        >{{ fmtUtc(at) }} UTC<template v-if="live"><span class="lv"> · live</span></template></small
      >
    </div>
    <button
      class="now"
      :disabled="!canLive || live"
      :title="canLive ? 'Follow the clock' : 'The clock is outside this window'"
      @click="emit('live')"
    >
      Now
    </button>
    <button class="step plus" aria-label="30 minutes later" @click="setOffset(offset + 30)">
      +30
    </button>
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
.clock {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 0 4px;
  white-space: nowrap;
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
  .clock {
    padding: 0 2px;
  }
  .time {
    order: 10;
    flex: 1 1 100%;
  }
}
</style>
