<script setup lang="ts">
// The hours across the top of the list and the timeline: labels, the night,
// and the selected time as a flag. The whole strip is a slider for the time.
import { computed } from "vue";
import type { Place, Window } from "../../domain/types.ts";
import { fmtDay, fmtLocal, nightSpans } from "../helpers.ts";

const props = defineProps<{
  window: Window;
  at: Date;
  place: Place;
  /** Hours between labels. */
  every: number;
  /** Room the flag needs on each side of the selected time, in % of the width. */
  room: number;
}>();
const emit = defineEmits<{ "update:at": [Date] }>();

const MIN = 60_000;
const w0 = computed(() => props.window.from.getTime());
const minutes = computed(() => Math.round((props.window.to.getTime() - w0.value) / MIN));
const offset = computed(() => (props.at.getTime() - w0.value) / MIN);
const cur = computed(() => Math.min(100, Math.max(0, (offset.value / minutes.value) * 100)));
const nights = computed(() => nightSpans(props.place.lat, props.place.lon, props.window));
const labels = computed(() => {
  const out: { x: number; text: string }[] = [];
  for (let h = 0; h * 60 <= minutes.value; h += props.every) {
    const d = new Date(w0.value + h * 60 * MIN);
    const x = ((h * 60) / minutes.value) * 100;
    if (Math.abs(x - cur.value) >= props.room)
      out.push({ x, text: String(d.getHours()).padStart(2, "0") });
  }
  return out;
});
function slide(e: Event) {
  const m = Number((e.target as HTMLInputElement).value);
  emit("update:at", new Date(w0.value + m * MIN));
}
</script>

<template>
  <div class="ax">
    <div class="night" aria-hidden="true">
      <i
        v-for="(n, i) in nights"
        :key="i"
        :style="{ left: n.a * 100 + '%', width: (n.b - n.a) * 100 + '%' }"
      />
    </div>
    <span
      v-for="l in labels"
      :key="l.x"
      class="h"
      :class="{ first: l.x === 0, last: l.x === 100 }"
      :style="{ left: l.x + '%' }"
      aria-hidden="true"
      >{{ l.text }}</span
    >
    <span class="flag" :style="{ left: cur + '%' }" aria-hidden="true">{{ fmtLocal(at) }}</span>
    <input
      type="range"
      min="0"
      :max="minutes - 5"
      step="5"
      :value="Math.round(offset / 5) * 5"
      aria-label="Selected time"
      :aria-valuetext="`${fmtDay(at)}, ${fmtLocal(at)}`"
      title="Drag to change the time"
      @input="slide"
    />
  </div>
</template>

<style scoped>
.ax {
  position: relative;
  height: 24px;
  font-size: 12px;
  font-weight: 400;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-2);
}
.night {
  position: absolute;
  inset: auto 0 0;
  height: 4px;
  border-radius: 2px;
  background: color-mix(in srgb, var(--ex-possible) 30%, transparent);
  overflow: hidden;
}
.night i {
  position: absolute;
  top: 0;
  bottom: 0;
  background: var(--vp-c-text-3);
}
.h {
  position: absolute;
  top: 1px;
  transform: translateX(-50%);
}
.h.first {
  transform: none;
}
.h.last {
  transform: translateX(-100%);
}
.flag {
  position: absolute;
  z-index: 1;
  top: 0;
  padding: 0 5px;
  border-radius: 3px;
  background: var(--ex-cursor);
  color: var(--vp-c-bg);
  font-weight: 600;
  line-height: 18px;
  transform: translateX(-50%);
}
input {
  position: absolute;
  z-index: 2;
  inset: 0;
  width: 100%;
  margin: 0;
  opacity: 0;
  cursor: ew-resize;
}
.ax:has(input:focus-visible) {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
  border-radius: 3px;
}
</style>
