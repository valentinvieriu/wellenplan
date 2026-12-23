<script setup lang="ts">
// One bar per three-hour interval. Leave gaps where a reading is missing.
import { computed } from "vue";
import type { SpaceWeather } from "../../domain/types.ts";
import { magneticField } from "../../app/conditions.ts";
import { fmtDay, fmtLocal } from "../helpers.ts";

const props = defineProps<{ history: NonNullable<SpaceWeather["kpHistory"]> }>();
const bars = computed(() => {
  const values = new Map(props.history.map((s) => [Date.parse(s.time), s.kp]));
  const last = Date.parse(props.history.at(-1)!.time);
  return Array.from({ length: 8 }, (_, i) => {
    const ms = last - (7 - i) * 3 * 3_600_000;
    const at = new Date(ms);
    const kp = values.get(ms);
    const field = kp === undefined ? undefined : magneticField(kp);
    const label = kp === undefined ? "No reading" : `Kp ${kp.toFixed(1)}, ${field}`;
    return { time: fmtLocal(at), kp, field, label: `${fmtDay(at)} ${fmtLocal(at)}, ${label}` };
  });
});
</script>

<template>
  <div class="history" role="group" aria-label="Recent Kp every three hours, local time">
    <span class="threshold">Kp 5</span>
    <div v-for="bar in bars" :key="bar.label" class="sample" :title="bar.label">
      <span class="sr">{{ bar.label }}</span>
      <span v-if="bar.kp === undefined" aria-hidden="true">–</span>
      <i v-else :class="bar.field" :style="{ height: `${(bar.kp / 9) * 100}%` }" />
      <time aria-hidden="true">{{ bar.time }}</time>
    </div>
  </div>
</template>

<style scoped>
.history {
  display: grid;
  position: relative;
  grid-template-columns: repeat(8, 1fr);
  height: 56px;
  margin: 0 0 22px 52px;
  color: var(--vp-c-text-2);
  background: linear-gradient(to top, var(--line) 1px, transparent 1px);
  font-size: 11px;
}
.threshold {
  position: absolute;
  bottom: calc(100% * 5 / 9);
  inset-inline: 0;
  height: 0;
  border-top: 1px dashed var(--ex-error-text);
  text-indent: -52px;
  line-height: 0;
  color: var(--ex-error-text);
}
.sample {
  display: flex;
  justify-content: center;
  align-items: end;
  position: relative;
}
i {
  width: 65%;
  min-height: 2px;
  border-radius: 3px 3px 0 0;
  background: var(--ex-possible);
}
i.Quiet {
  background: var(--ex-likely);
}
i.Storm {
  background: var(--ex-cursor);
}
time {
  position: absolute;
  top: calc(100% + 3px);
}
@media (max-width: 380px) {
  .sample:nth-child(even) time {
    display: none;
  }
}
</style>
