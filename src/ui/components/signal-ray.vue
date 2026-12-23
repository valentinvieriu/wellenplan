<script setup lang="ts">
// Only the projection differs. Both pictures mark the same ground contacts,
// failed returns and gradual loss of strength.
import { computed, useId } from "vue";
import { join, type XY } from "../map-geometry.ts";
import type { StationRoute } from "../signal-path.ts";
const props = defineProps<{
  route: StationRoute;
  points: readonly XY[];
  color?: string;
  rival?: boolean;
}>();
const gradient = useId();
const fade = computed(() => props.route.outcome?.fade);
const first = computed(() => props.points[0]);
const tip = computed(() => props.points.at(-1)!);
const angle = computed(() => {
  const before = props.points.at(-2)!;
  return (Math.atan2(tip.value.y - before.y, tip.value.x - before.x) * 180) / Math.PI;
});
</script>
<template>
  <g
    v-if="points.length"
    aria-hidden="true"
    :style="{ color: color ?? route.station.color }"
    :class="{ rival }"
  >
    <defs v-if="fade">
      <linearGradient
        :id="gradient"
        gradientUnits="userSpaceOnUse"
        :x1="first.x"
        :y1="first.y"
        :x2="tip.x"
        :y2="tip.y"
      >
        <stop stop-color="currentColor" />
        <stop offset="1" stop-color="currentColor" stop-opacity=".28" />
      </linearGradient>
    </defs>
    <path
      class="ray"
      :class="route.way"
      :stroke="fade ? 'url(#' + gradient + ')' : 'currentColor'"
      :d="'M' + join(points)"
    />
    <circle
      v-for="i in route.touches"
      :key="i"
      class="touch"
      :cx="points[i].x"
      :cy="points[i].y"
      r="3.5"
    />
    <path
      v-if="route.way === 'escape'"
      class="head"
      d="M7 0L-3 -5V5Z"
      :transform="`translate(${tip.x} ${tip.y}) rotate(${angle})`"
    />
    <path
      v-if="route.way === 'absorbed'"
      class="lost"
      :d="`M${tip.x - 4} ${tip.y - 4}l8 8m0 -8l-8 8`"
    />
  </g>
</template>
<style scoped>
.ray,
.lost {
  fill: none;
  stroke-width: 2.5;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.rival .ray {
  stroke-width: 2;
  stroke-dasharray: 6 5;
}
.touch {
  fill: var(--land, currentColor);
  stroke: currentColor;
  stroke-width: 2;
}
.head {
  fill: currentColor;
}
.lost {
  stroke: currentColor;
}
</style>
