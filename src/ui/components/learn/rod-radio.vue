<script setup lang="ts">
// The pocket receiver of the antenna lesson, seen from the front, with its rod
// up or flat (to the left). It stands on (x, y), is 84 units wide and 40 high.
// `rod` is the rod's length in the same units; past `solid` it is drawn dotted.
import { computed } from "vue";

const props = defineProps<{
  x: number;
  y: number;
  rod: number;
  flat?: boolean;
  solid?: number;
  scale?: number;
}>();
/** The rod's sections, each thinner than the one below. */
const sections = computed(() => {
  const end = Math.min(props.rod, props.solid ?? props.rod);
  return [5, 4, 3].map((width, i) => ({
    width,
    d: `M0 ${(-end * i) / 3}V${(-end * (i + 1)) / 3}`,
  }));
});
const over = computed(() => props.solid !== undefined && props.rod > props.solid);
</script>

<template>
  <g class="rod-radio" :transform="`translate(${x} ${y}) scale(${scale ?? 1})`">
    <g transform="translate(-33 -46)">
      <path class="foot" d="M0 6V0" />
      <g class="arm" :class="{ flat }">
        <path v-for="s in sections" :key="s.width" class="rod" :stroke-width="s.width" :d="s.d" />
        <path v-if="over" class="rod over" stroke-width="3" :d="`M0 ${-solid! - 6}V${-rod}`" />
        <circle class="tip" :class="{ over }" cx="0" :cy="-rod" r="3.5" />
      </g>
    </g>
    <rect class="body" x="-42" y="-40" width="84" height="40" rx="6" />
    <rect class="screen" x="-35" y="-34" width="50" height="28" rx="2" />
    <path class="bar" d="M-28 -12V-16M-22.500 -12V-18.500M-17 -12V-21M-11.500 -12V-24" />
    <path class="bar second" d="M-3 -12V-14M2.500 -12V-16.500M8 -12V-19" />
    <circle class="knob" cx="28.500" cy="-20" r="8" />
  </g>
</template>

<style scoped>
.foot,
.rod {
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-linecap: round;
}
.foot {
  stroke-width: 6;
}
.arm {
  transition: transform 0.45s;
}
.arm.flat {
  transform: rotate(-90deg);
}
.rod.over {
  stroke-dasharray: 0.1 7;
}
.tip {
  fill: var(--vp-c-brand-1);
  stroke: var(--vp-c-brand-1);
  stroke-width: 1.5;
}
.tip.over {
  fill: var(--vp-c-bg);
}
.body,
.knob {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-text-1);
  stroke-width: 1.75;
}
.screen {
  fill: #10141c;
}
.bar {
  fill: none;
  stroke: #4ade80;
  stroke-width: 3.5;
}
.bar.second {
  stroke: #facc15;
}
@media (prefers-reduced-motion: reduce) {
  .arm {
    transition: none;
  }
}
</style>
