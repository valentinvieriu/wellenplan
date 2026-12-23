<script setup lang="ts">
// Both projections draw the same point on the same frame.
import { computed } from "vue";
import { pointAt, type XY } from "../map-geometry.ts";
import { useSignalMap } from "../composables/use-signal-map.ts";
const props = defineProps<{ points: readonly XY[] }>();
const { progress, reduced, signal } = useSignalMap();
// A faint arrival is illustrative. The forecast has no measured field strength.
const opacity = (fraction: number) => (signal.value?.outcome?.fade ? 1 - fraction * 0.72 : 1);
const dots = computed(() => {
  if (progress.value === undefined || !props.points.length) return [];
  const dot = (t: number) => ({ ...pointAt(props.points, t), opacity: opacity(t) });
  if (!reduced.value) return [dot(progress.value)];
  const steps = (signal.value?.hops ?? 1) * 2;
  return Array.from({ length: steps + 1 }, (_, i) => dot(i / steps));
});
</script>
<template>
  <g v-if="dots.length" class="trace" aria-hidden="true">
    <g v-for="(p, i) in dots" :key="i" :opacity="p.opacity" :transform="`translate(${p.x} ${p.y})`">
      <circle r="10" fill="#51e7cd" opacity=".4" />
      <circle r="5" fill="#fff" stroke="#092438" stroke-width="2" />
    </g>
  </g>
</template>
<style scoped>
.trace {
  pointer-events: none;
}
</style>
