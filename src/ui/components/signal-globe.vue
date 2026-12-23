<script setup lang="ts">
import { computed, onMounted, shallowRef, useId } from "vue";
import { globe } from "../globe.ts";
import type { PackedLine, XY } from "../map-geometry.ts";
import type { SignalPath } from "../signal-path.ts";
import SignalRay from "./signal-ray.vue";
import SignalTrace from "./signal-trace.vue";

const props = defineProps<{ signal: SignalPath }>();
const W = 320;
const uid = useId();
const level = computed(() => props.signal.station.sample?.prediction.level);
/** Coastlines and borders: loaded with the first station, the rest works without them. */
const world = shallowRef<{ land: PackedLine[]; borders: PackedLine[] }>();
onMounted(async () => {
  world.value = await import("../world.json").then(
    (m) => m.default,
    () => undefined,
  );
});

const view = computed(() => {
  const s = props.signal;
  const g = globe(s, s.sun, W);
  const points = s.ground.map(g.ground);
  /** Names stand under the two ends, turned away from each other when these are close. */
  const close = Math.abs(g.tx.x - g.you.x) < 110;
  const label = (p: XY, other: XY) => {
    const left = p.x < other.x;
    if (close) return { x: p.x + (left ? -10 : 10), y: p.y + 5, anchor: left ? "end" : "start" };
    return { x: p.x, y: p.y + 21, anchor: p.x < 84 ? "start" : p.x > W - 84 ? "end" : "middle" };
  };
  const shift = (l: { x: number; y: number; anchor: string }) =>
    close || l.anchor === "middle" ? l : { ...l, x: l.anchor === "start" ? 10 : W - 10 };
  return {
    ...g,
    ground: points.slice(1).map((to, i) => ({ from: points[i], to, sky: s.sky[i] })),
    youLabel: close ? label(g.you, g.tx) : { x: g.you.x, y: g.you.y + 21, anchor: "middle" },
    txLabel: shift(label(g.tx, g.you)),
  };
});
const land = computed(() => (world.value ? view.value.land(world.value.land) : ""));
const borders = computed(() => (world.value ? view.value.borders(world.value.borders) : ""));
</script>
<template>
  <svg :viewBox="`0 0 ${W} ${view.height}`" role="img" :aria-label="signal.summary">
    <defs>
      <clipPath :id="`${uid}-planet`">
        <circle :cx="view.planet.x" :cy="view.planet.y" :r="view.planet.r" />
      </clipPath>
    </defs>
    <circle class="air" :cx="view.planet.x" :cy="view.planet.y" :r="view.planet.r + 3" />
    <g :clip-path="`url(#${uid}-planet)`">
      <circle class="sea" :cx="view.planet.x" :cy="view.planet.y" :r="view.planet.r" />
      <path class="land" :d="land" />
      <path class="border" :d="borders" />
      <path class="night" :d="view.night" />
      <path
        v-if="view.beam && signal.aim"
        class="beam"
        :class="[signal.aim.hits, { all: signal.aim.beam === 'all' }]"
        :d="view.beam"
      />
    </g>
    <path v-if="view.points.length" class="layer" :d="view.layer" />
    <line
      v-for="(s, i) in view.ground"
      :key="i"
      class="way"
      :class="signal.way === 'off' ? 'off' : s.sky"
      :x1="s.from.x"
      :y1="s.from.y"
      :x2="s.to.x"
      :y2="s.to.y"
    />
    <SignalRay :class="level" :route="signal" :points="view.points" color="var(--ray)" />
    <path class="mast" :d="`M${view.tx.x} ${view.tx.y - 9}l6 13h-12z`" />
    <circle class="you" :cx="view.you.x" :cy="view.you.y" r="5" />
    <text :x="view.txLabel.x" :y="view.txLabel.y" :text-anchor="view.txLabel.anchor">
      {{ signal.station.shortSite }}
    </text>
    <text class="me" :x="view.youLabel.x" :y="view.youLabel.y" :text-anchor="view.youLabel.anchor">
      You
    </text>
    <g class="north" :transform="`translate(${W - 16} 18)`">
      <path :transform="`rotate(${view.northDeg})`" d="M0 -9l4 9h-8z" />
      <text y="13" text-anchor="middle">N</text>
    </g>
    <text class="note" :x="view.layerName.x" :y="view.layerName.y">
      {{ view.points.length ? "ionosphere" : "Off air" }}
    </text>
    <SignalTrace :points="view.points" />
  </svg>
</template>
<style scoped>
/* The same night sky in both themes: the planet carries the light. */
svg {
  display: block;
  width: 100%;
  border-radius: 6px;
  background: #0d1626;
}
text {
  fill: #f1f5f9;
  font-size: 12px;
  paint-order: stroke;
  stroke: #0d1626;
  stroke-width: 3px;
  stroke-linejoin: round;
}
.me {
  font-weight: 600;
}
.note {
  fill: #a9b8cf;
  font-size: 11px;
}
.air {
  fill: #7fb2e8;
  opacity: 0.35;
}
.sea {
  fill: #2a5d8c;
}
.land {
  fill: #6f9468;
}
.border {
  fill: none;
  stroke: #e8f0e4;
  stroke-opacity: 0.45;
  stroke-width: 0.7;
}
.night {
  fill: #060c18;
  opacity: 0.58;
}
.beam {
  fill: #5eead4;
  fill-opacity: 0.28;
}
.beam.away,
.beam.beside {
  fill: #cbd5e1;
}
.beam.all {
  fill: none;
  stroke: #5eead4;
  stroke-opacity: 0.7;
}
.layer {
  fill: none;
  stroke: #a9b8cf;
  stroke-width: 1.5;
  stroke-dasharray: 1 5;
  stroke-linecap: round;
}
.way {
  stroke-width: 2.5;
}
.way.day {
  stroke: #f6cf6b;
}
.way.twilight {
  stroke: #c79a72;
}
.way.dark {
  stroke: #8595ad;
}
.way.off {
  stroke: #a9b8cf;
  stroke-dasharray: 2 4;
  stroke-width: 1;
}
.likely {
  --ray: #4ade80;
}
.possible {
  --ray: #fbbf24;
}
.unlikely {
  --ray: #d3deef;
}
.mast {
  fill: #f1f5f9;
  stroke: #0d1626;
}
.you {
  fill: #5eead4;
  stroke: #0d1626;
  stroke-width: 2;
}
.north path {
  fill: #a9b8cf;
}
.north text {
  fill: #a9b8cf;
  font-size: 10px;
}
</style>
