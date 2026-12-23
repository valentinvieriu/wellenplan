<script setup lang="ts">
// The picture inside the filter lab (filter-lab.vue): a stretch of the dial
// with your station, a neighbour 5 kHz up and the noise, seen through a filter.
// What the filter lets through is in colour, the rest is grey. The wide form is
// for the text column, the narrow one for phones.
import { computed, useId } from "vue";
import { AM_SIDEBAND, sidebandPath } from "../../modulation.ts";

const props = defineProps<{
  narrow?: boolean;
  /** The filter's number in kHz: how far it reaches on each side. */
  width: number;
  /** The station's height, 0 to 1. */
  station: number;
  neighbour: boolean;
}>();

const id = useId();
const W = props.narrow ? 342 : 640;
const [FROM, TO] = props.narrow ? [-6.4, 7] : [-7.6, 10];
const H = 250;
const BASE = 192;
const TOP = 40;
const px = W / (TO - FROM);
const x = (khz: number) => (khz - FROM) * px;

const hump = (carrier: number, side: 1 | -1, height: number) =>
  sidebandPath({ carrier, side, reach: AM_SIDEBAND, x, base: BASE, height });
const station = computed(() => ({
  humps: hump(0, -1, 104 * props.station) + hump(0, 1, 104 * props.station),
  top: BASE - 134 * props.station,
}));
const next = { humps: hump(5, -1, 84) + hump(5, 1, 84), top: BASE - 108 };

/** The noise: an uneven edge, the same for every visitor. */
let seed = 7;
const noise = `M0 ${BASE}${Array.from({ length: Math.ceil(W / 4) + 1 }, (_, i) => {
  seed = (seed * 73 + 41) % 1009;
  return `L${i * 4} ${BASE - 12 - (seed % 15)}`;
}).join("")}L${W} ${BASE}Z`;

const left = computed(() => x(-props.width));
const right = computed(() => x(props.width));
const ticks = Array.from({ length: Math.floor(TO) - Math.ceil(FROM) + 1 }, (_, i) => ({
  khz: Math.ceil(FROM) + i,
}));
</script>

<template>
  <svg :class="{ narrow }" :viewBox="`0 0 ${W} ${H}`" aria-hidden="true">
    <defs>
      <clipPath :id="id">
        <rect :x="left" y="0" :width="right - left" :height="BASE" />
      </clipPath>
    </defs>

    <rect class="window" :x="left" :y="TOP" :width="right - left" :height="BASE - TOP" />

    <!-- everything on the air, then the part that passes -->
    <g
      v-for="part in ['blocked', 'passes']"
      :key="part"
      :class="part"
      :clip-path="part === 'passes' ? `url(#${id})` : undefined"
    >
      <path class="station" :d="station.humps" />
      <path class="carrier" :d="`M${x(0)} ${BASE}V${station.top}`" />
      <template v-if="neighbour">
        <path class="next" :d="next.humps" />
        <path class="next-carrier" :d="`M${x(5)} ${BASE}V${next.top}`" />
      </template>
      <path class="noise" :d="noise" />
    </g>

    <path class="line" :d="`M0 ${BASE}H${W}`" />
    <path
      v-for="t in ticks"
      :key="t.khz"
      class="line tick"
      :d="`M${x(t.khz)} ${BASE}v${t.khz % 5 ? 5 : 9}`"
    />
    <text
      v-for="khz in [-5, 0, 5]"
      :key="khz"
      class="label"
      :x="x(khz)"
      :y="BASE + 27"
      text-anchor="middle"
    >
      {{ 17490 + khz }}{{ khz ? "" : " kHz" }}
    </text>

    <text class="label strong" :x="x(0)" :y="BASE + 46" text-anchor="middle">your station</text>
    <text v-if="neighbour" class="label strong" :x="x(5)" :y="BASE + 46" text-anchor="middle">
      neighbour
    </text>

    <!-- the filter: its edges, and above them its number, once for each side -->
    <path
      class="line reach"
      :d="`M${left} ${TOP - 10}H${right}M${left} ${TOP - 14}v8M${right} ${TOP - 14}v8M${x(0)} ${TOP - 14}v8`"
    />
    <path
      class="filter"
      :d="`M${left} ${BASE - 1}V${TOP + 8}q0 -8 8 -8H${right - 8}q8 0 8 8V${BASE - 1}`"
    />
    <text class="label filter-width" :x="x(0)" :y="TOP - 22" text-anchor="middle">
      {{ width.toFixed(1) }} kHz to each side
    </text>

    <text v-if="!narrow" class="label strong" x="10" :y="BASE - 36">noise</text>
  </svg>
</template>

<style scoped>
.window {
  fill: var(--vp-c-bg);
}
.blocked :is(.station, .next, .noise) {
  fill: var(--vp-c-text-3);
  opacity: 0.28;
}
.carrier,
.next-carrier {
  fill: none;
  stroke-width: 3;
  stroke-linecap: round;
}
.blocked :is(.carrier, .next-carrier) {
  stroke: var(--vp-c-text-3);
  opacity: 0.5;
}
.passes .station {
  fill: var(--ex-likely);
}
.passes .carrier {
  stroke: var(--vp-c-text-1);
}
.passes :is(.noise, .next) {
  fill: var(--dw-bad);
}
.passes .next {
  opacity: 0.88;
}
.passes .next-carrier {
  stroke: var(--dw-bad);
}
.filter {
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-width: 2.5;
}
.tick {
  stroke-width: 1.25;
}
.reach {
  stroke: var(--vp-c-brand-1);
}
.label.filter-width {
  font-size: 15px !important;
  font-weight: 650;
  fill: var(--vp-c-brand-1) !important;
}
</style>
