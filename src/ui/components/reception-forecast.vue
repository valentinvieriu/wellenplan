<script setup lang="ts">
// One airing at the planner's clock. The band list has a strip per frequency,
// this one follows just the selected station for as long as it is on air.
import { computed } from "vue";
import type { PredictionSample, Slot } from "../../domain/types.ts";
import { fmtLocal, LEVEL_LABEL, LEVEL_RANK, levelColor } from "../helpers.ts";

const props = defineProps<{
  sample: PredictionSample;
  at: Date;
  slot?: Slot;
}>();
const emit = defineEmits<{ at: [Date] }>();
const p = computed(() => props.sample.prediction);
const atMinute = computed(() => Math.floor(props.at.getTime() / 60000));
const trend = computed(() => {
  const s = props.slot;
  if (!s || s.samples.length < 2) return;
  const from = s.from.getTime();
  const to = s.to.getTime();
  const pct = (t: number) => ((t - from) * 100) / (to - from);
  const changes = s.samples.some((x) => x.prediction.level !== p.value.level);
  if (!changes && (to - from < 3600000 || s.samples.every((x) => x.prediction.score === s.best)))
    return;
  const sections = s.samples.map((x, i) => {
    const start = x.at.getTime();
    const end = s.samples[i + 1]?.at.getTime() ?? to;
    return {
      start: pct(start),
      width: pct(end) - pct(start),
      score: x.prediction.score,
      color: levelColor(x.prediction.level),
    };
  });
  const better = s.samples.find(
    (x) => x.at > props.at && LEVEL_RANK[x.prediction.level] > LEVEL_RANK[p.value.level],
  );
  return { sections, from: from / 60000, to: to / 60000, cursor: pct(props.at.getTime()), better };
});
function scrub(event: Event) {
  const input = event.target as HTMLInputElement;
  emit("at", new Date(input.valueAsNumber * 60000));
}
</script>

<template>
  <section class="forecast" :class="p.level" aria-label="Reception forecast">
    <div class="verdict">
      <svg viewBox="0 0 20 18" width="20" height="18" aria-hidden="true" fill="currentColor">
        <rect x="1" y="12" width="4" height="5" rx="1" />
        <rect
          x="8"
          y="7"
          width="4"
          height="10"
          rx="1"
          :opacity="p.level === 'unlikely' ? 0.25 : 1"
        />
        <rect
          x="15"
          y="1"
          width="4"
          height="16"
          rx="1"
          :opacity="p.level === 'likely' ? 1 : 0.25"
        />
      </svg>
      <h3>{{ LEVEL_LABEL[p.level] }} <span>at {{ fmtLocal(at) }}</span></h3>
      <p class="score"><b>{{ Math.round(p.score) }}</b> / 100</p>
    </div>
    <div v-if="trend && slot" class="trend">
      <div class="plot">
        <div
          v-for="s in trend.sections"
          :key="s.start"
          class="step"
          :style="{
            left: s.start + '%',
            width: s.width + '%',
            height: s.score + '%',
            color: s.color,
          }"
        />
        <div class="cursor" :style="{ left: trend.cursor + '%' }" />
        <input
          type="range"
          :min="trend.from"
          :max="trend.to - 1"
          :value="atMinute"
          step="1"
          aria-label="Time during this broadcast"
          :aria-valuetext="fmtLocal(at) + ', ' + p.level + ', ' + Math.round(p.score) + ' of 100'"
          @input="scrub"
        />
      </div>
      <div class="times">
        <span>{{ fmtLocal(slot.from) }}</span>
        <button
          type="button"
          v-if="trend.better"
          class="pl-link"
          @click="emit('at', trend.better.at)"
        >
          {{ LEVEL_LABEL[trend.better.prediction.level] }} at {{ fmtLocal(trend.better.at) }} →
        </button>
        <span v-else>Drag to change time</span>
        <span>{{ fmtLocal(slot.to) }}</span>
      </div>
    </div>
    <slot />
  </section>
</template>

<style scoped>
.forecast {
  --ink: var(--vp-c-text-1);
  --wash: var(--ex-unlikely-fill);
  padding: 10px 12px;
  border-radius: 9px;
  background: color-mix(in srgb, var(--wash) 65%, var(--vp-c-bg));
  font-variant-numeric: tabular-nums;
}
.forecast.likely {
  --ink: var(--ex-likely-text);
  --wash: var(--ex-likely-fill);
}
.forecast.possible {
  --ink: var(--ex-possible-text);
  --wash: var(--ex-possible-fill);
}
.verdict,
.times {
  display: flex;
  align-items: center;
  gap: 8px;
}
.verdict {
  color: var(--ink);
  line-height: 1.2;
}
h3 {
  font-size: 16px;
  font-weight: 650;
}
h3 span,
.score {
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-text-2);
}
.score {
  margin-left: auto;
  white-space: nowrap;
}
.score b {
  font-size: 21px;
  color: var(--ink);
  font-weight: 650;
}
.plot {
  position: relative;
  height: 32px;
  margin: 8px 2px 6px;
  background: linear-gradient(
    to bottom,
    transparent 49%,
    var(--line) 49%,
    var(--line) 52%,
    transparent 52%
  );
  border-bottom: 1px solid var(--line);
}
.step {
  position: absolute;
  bottom: 0;
  background: color-mix(in srgb, currentColor 22%, transparent);
  border-top: 2px solid currentColor;
  min-height: 2px;
}
.cursor {
  position: absolute;
  inset-block: -2px;
  border-left: 2px solid var(--vp-c-text-1);
  transform: translateX(-1px);
}
.cursor::before {
  content: "";
  position: absolute;
  top: -2px;
  left: -4px;
  width: 6px;
  height: 6px;
  background: var(--vp-c-text-1);
  border-radius: 50%;
}
input {
  position: absolute;
  inset: 0;
  margin: 0;
  width: 100%;
  height: 100%;
  cursor: ew-resize;
  opacity: 0;
}
.plot:focus-within {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}
.times {
  justify-content: space-between;
  color: var(--vp-c-text-2);
  font-size: 11.5px;
}
</style>
