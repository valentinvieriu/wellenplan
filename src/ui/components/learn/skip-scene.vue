<script setup lang="ts">
// The picture of skip-zone.vue: one transmitter at night, the rays that come
// back and those that do not, and the ground in green where a signal arrives.
// Distances and heights are to scale; the mast and the radios are not.
import { computed } from "vue";
import { F2_LAYER } from "../../hop.ts";
import { GROUND_WAVE_KM } from "../../skip.ts";
import RadioSet from "../scene/radio-set.vue";
import TxMast from "../scene/tx-mast.vue";

const props = defineProps<{
  narrow?: boolean;
  /** Where the sky wave first comes down, in km. */
  skip: number;
  /** How far away the radios stand, in km. */
  radios: readonly number[];
}>();

const EARTH_KM = 6371;
/** The picture from edge to edge, in km along the ground from the transmitter. */
const [WEST, EAST] = [-90, 1710];
/** Where the model turns a ray around, and a little sky above the layer. */
const [MIRROR_KM, TOP_KM] = [300, 440];

const width = props.narrow ? 360 : 688;
const size = props.narrow ? 0.8 : 1.15;
const scale = width / (EAST - WEST);
const n = (v: number) => Number(v.toFixed(1));

interface Point {
  readonly x: number;
  readonly y: number;
}
/** A point `km` along the curved ground from the transmitter, `up` km above it. */
function at(km: number, up = 0): Point {
  const a = (km - (EAST + WEST) / 2) / EARTH_KM;
  const r = EARTH_KM + up;
  return {
    x: n(width / 2 + r * Math.sin(a) * scale),
    y: n((TOP_KM + EARTH_KM - r * Math.cos(a)) * scale),
  };
}
/** Along the ground, or a layer, from one distance to another. */
function arc(from: number, to: number, up = 0) {
  const [a, b] = [at(from, up), at(to, up)];
  const r = n((EARTH_KM + up) * scale);
  return `${a.x} ${a.y}A${r} ${r} 0 0 ${to > from ? 1 : 0} ${b.x} ${b.y}`;
}

const height = Math.ceil(at(WEST).y + (props.narrow ? 46 : 56));
const [w, e] = [WEST - 20, EAST + 20];
const GROUND = `M${arc(w, e)}V${height + 4}H${at(w).x}Z`;
const F2 = `M${arc(w, e, F2_LAYER[1])}L${arc(e, w, F2_LAYER[0])}Z`;
const tx = at(0);
const from = { x: tx.x, y: n(tx.y - 24 * size) };
const between = (a: Point, b: Point, t: number) =>
  `${n(a.x + (b.x - a.x) * t)} ${n(a.y + (b.y - a.y) * t)}`;

/** Up to the layer, bent, and down to the ground or to a radio's rod. */
function bounce(km: number, rod: number) {
  const v = at(km / 2, MIRROR_KM + 25);
  const to = { x: at(km).x, y: n(at(km).y - rod) };
  return `M${from.x} ${from.y}L${between(from, v, 0.85)}Q${v.x} ${v.y} ${between(to, v, 0.85)}L${to.x} ${to.y}`;
}
/** Steeper than the first ray that returns: straight through the layer. */
function escape(km: number) {
  const v = at(km / 2, MIRROR_KM);
  const tip = { x: n(from.x + ((v.x - from.x) * (from.y - 8)) / (from.y - v.y)), y: 8 };
  const turn = (Math.atan2(tip.y - from.y, tip.x - from.x) * 180) / Math.PI;
  return {
    line: `M${from.x} ${from.y}L${tip.x} ${tip.y}`,
    head: `translate(${tip.x} ${tip.y}) rotate(${n(turn)})`,
  };
}

const escapes = computed(() => [0.3, 0.62].map((share) => escape(share * props.skip)));
const arrives = computed(() => [
  bounce(props.skip, 0),
  ...props.radios.filter((km) => km > props.skip).map((km) => bounce(km, 26 * size)),
]);
/** The name of the zone: in its middle, or under a radio that stands almost there. */
const name = computed(() => {
  const { x, y } = at((GROUND_WAVE_KM + props.skip) / 2);
  const near = props.radios.map((km) => at(km).x + 8.5 * size).find((r) => Math.abs(r - x) < 50);
  return { x: near ?? x, y };
});
</script>

<template>
  <svg :viewBox="`0 0 ${width} ${height}`" :class="{ narrow }" aria-hidden="true">
    <path class="layer-f2" :d="F2" />
    <text :x="width - 10" :y="at(EAST, 330).y + 6" text-anchor="end">F2 layer</text>
    <g v-for="(r, i) in escapes" :key="i">
      <path class="ray escapes" :d="r.line" />
      <path class="ray escapes" d="M-7 -5L0 0L-7 5" :transform="r.head" />
    </g>
    <path v-for="(d, i) in arrives" :key="i" class="ray likely" :d="d" />

    <path class="earth" :d="GROUND" />
    <path class="zone dead" :d="`M${arc(GROUND_WAVE_KM, skip)}`" />
    <path class="zone reached" :d="`M${arc(0, GROUND_WAVE_KM)}M${arc(skip, e)}`" />
    <text :x="name.x" :y="name.y + (narrow ? 36 : 39)" text-anchor="middle">skip zone</text>
    <TxMast :x="tx.x" :y="tx.y - 2" :scale="size" />
    <g v-for="km in radios" :key="km">
      <RadioSet
        :x="at(km).x + 8.5 * size"
        :y="at(km).y - 2"
        :scale="size"
        :opacity="km > skip ? 1 : 0.4"
      />
      <text class="far" :x="at(km).x + 8.5 * size" :y="at(km).y + 19" text-anchor="middle">
        {{ km.toLocaleString("en-US") }} km
      </text>
    </g>
  </svg>
</template>

<style scoped>
.layer-f2 {
  opacity: 0.22;
}
text {
  font-size: 13px;
}
.far {
  font-weight: 600;
  fill: var(--sky-ink);
}
.zone {
  fill: none;
  stroke-width: 5;
}
.reached {
  stroke: var(--likely);
}
.dead {
  stroke: var(--lost);
  stroke-dasharray: 2 6;
}
</style>
