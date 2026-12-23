<script setup lang="ts">
// The path from the reference transmitter to the listener at one hour: which
// bands the model lets through, which the D layer takes, which escape. The
// geometry is to scale (src/ui/hop.ts). The wide form names the bands beside
// their rays; the narrow one, for phones, leaves that to the list below it.
import { computed, useId } from "vue";
import { D_LAYER, F2_LAYER, hopGeometry } from "../../hop.ts";
import { OUTLOOK_KM, type Fate } from "../../outlook.ts";
import RadioSet from "./radio-set.vue";
import TxMast from "./tx-mast.vue";

const props = defineProps<{
  narrow?: boolean;
  /** The bands of each fate, as text; empty when there is none. */
  bands: Record<Fate, string>;
  /** 0 (night) to 1 (day) at the listener. */
  daylight: number;
  placeName: string;
}>();

const id = useId();
const width = props.narrow ? 360 : 1072;
const size = props.narrow ? 0.8 : 1.3;
const g = hopGeometry({
  width,
  inset: props.narrow ? 34 : 112,
  top: props.narrow ? 22 : 34,
  foot: props.narrow ? 20 : 34,
  mast: 24 * size,
  rod: 26 * size,
});
const km = OUTLOOK_KM.toLocaleString("en-US");
const mid = width / 2;
/** Stars, as fractions of the picture: above the layers and between them. */
const STARS = [
  [0.04, 0.06, 1.1],
  [0.13, 0.12, 0.8],
  [0.21, 0.03, 1],
  [0.92, 0.17, 0.7],
  [0.3, 0.025, 1.2],
  [0.69, 0.12, 0.8],
  [0.72, 0.03, 1],
  [0.83, 0.1, 1.2],
  [0.94, 0.05, 0.8],
  [0.06, 0.62, 0.7],
  [0.16, 0.46, 0.8],
  [0.79, 0.52, 0.6],
  [0.95, 0.58, 0.9],
].map(([x, y, r]) => ({ x: x * width, y: y * g.height, r }));

const rays = computed(() =>
  (["escapes", "absorbed", "possible", "likely"] as const).filter((f) => props.bands[f]),
);
const dGone = computed(() => props.daylight < 0.1);
const dState = computed(() =>
  dGone.value
    ? "gone until sunrise"
    : props.daylight < 0.85
      ? "weak at twilight"
      : "absorbs low bands",
);
</script>

<template>
  <svg :class="{ narrow }" :viewBox="`0 0 ${width} ${g.height}`" aria-hidden="true">
    <defs>
      <linearGradient
        :id="`${id}-fade`"
        gradientUnits="userSpaceOnUse"
        :x1="g.from.x"
        :y1="g.from.y"
        :x2="g.absorbed.x"
        :y2="g.absorbed.y"
      >
        <stop offset="0.55" stop-color="var(--lost)" />
        <stop offset="1" stop-color="var(--lost)" stop-opacity="0" />
      </linearGradient>
      <linearGradient :id="`${id}-f2`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="var(--layer-f2)" stop-opacity="0.15" />
        <stop offset="0.55" stop-color="var(--layer-f2)" />
        <stop offset="1" stop-color="var(--layer-f2)" stop-opacity="0.25" />
      </linearGradient>
    </defs>

    <g class="stars" :style="{ opacity: 1 - Math.min(1, daylight * 2) }">
      <circle v-for="(s, i) in STARS" :key="i" class="star" :cx="s.x" :cy="s.y" :r="s.r" />
    </g>

    <path
      class="f2"
      :d="g.f2"
      :fill="`url(#${id}-f2)`"
      :style="{ opacity: 0.22 + 0.4 * daylight }"
    />
    <path class="layer-d" :d="g.d" :style="{ opacity: 0.5 * daylight }" />
    <path class="d-gone" :d="g.d" :style="{ opacity: dGone ? 0.45 : 0 }" />

    <path
      v-for="f in rays"
      :key="f"
      class="ray"
      :class="f"
      :d="g.rays[f]"
      pathLength="1"
      :style="f === 'absorbed' ? { stroke: `url(#${id}-fade)` } : undefined"
    />

    <path class="earth" :d="g.ground" />
    <TxMast :x="g.tx.x" :y="g.tx.y" :scale="size" />
    <RadioSet :x="g.rx.x + 8.5 * size" :y="g.rx.y + 1" :scale="size" />

    <template v-if="narrow">
      <text class="name" x="8" :y="g.yAt(8, F2_LAYER[1]) + 12">F2 layer</text>
      <text class="name" :x="mid" :y="g.yAt(mid, D_LAYER[1]) - 4" text-anchor="middle">
        {{ dGone ? "D layer: gone" : "D layer" }}
      </text>
    </template>
    <template v-else>
      <text class="name" x="20" :y="g.yAt(20, F2_LAYER[1]) + 24">
        F2 layer, {{ F2_LAYER[0] }} to {{ F2_LAYER[1] }} km up
      </text>
      <text class="name" x="20" :y="g.yAt(20, F2_LAYER[1]) + 42">
        {{ dGone ? "thin at night" : "sends signals back" }}
      </text>
      <text class="name" :x="mid + 40" :y="g.yAt(mid + 40, D_LAYER[1]) - 8" text-anchor="middle">
        D layer, {{ D_LAYER[0] }} to {{ D_LAYER[1] }} km up:
        {{ dState }}
      </text>
      <text class="name" :x="g.tx.x" :y="g.tx.y + 24" text-anchor="middle">
        transmitter, {{ km }} km away
      </text>
      <text class="name" :x="g.rx.x" :y="g.rx.y + 24" text-anchor="middle">
        you, {{ placeName }}
      </text>

      <text v-if="bands.likely" class="says likely" :x="mid + 232" :y="g.at(1130, 190).y">
        Likely: {{ bands.likely }}
      </text>
      <text
        v-if="bands.possible"
        class="says"
        :x="mid - 8"
        :y="g.at(750, 165).y"
        text-anchor="middle"
      >
        Possible: {{ bands.possible }}
      </text>
      <text v-if="bands.absorbed" class="says" :x="g.at(150, 0).x" :y="g.at(330, 28).y">
        Absorbed: {{ bands.absorbed }}
      </text>
      <text v-if="bands.escapes" class="says" :x="g.escaped.x + 14" y="22">
        Escapes to space: {{ bands.escapes }}
      </text>
    </template>
  </svg>
</template>

<style scoped>
.stars,
.f2,
.layer-d,
.d-gone {
  transition: opacity 0.5s;
}
.d-gone {
  fill: none;
  stroke: var(--layer-d);
  stroke-dasharray: 3 5;
}
/* A ray that appears is drawn from the transmitter on. */
.ray {
  stroke-dasharray: 1;
  animation: draw 0.9s cubic-bezier(0.3, 0.6, 0.3, 1) both;
}
@keyframes draw {
  from {
    stroke-dashoffset: 1;
  }
}
.name {
  font-size: 13px;
  fill: var(--sky-ink);
}
.says {
  font-size: 14px;
  font-weight: 600;
  fill: var(--sky-ink);
}
/* On a tablet the narrow form is drawn at twice its size: finer lines, smaller type. */
@media (min-width: 640px) {
  .narrow .name {
    font-size: 7.5px;
  }
  .narrow .ray {
    stroke-width: 1.2;
  }
  .narrow .ray.likely {
    stroke-width: 1.8;
  }
}
@media (prefers-reduced-motion: reduce) {
  .ray {
    animation: none;
  }
}
</style>
