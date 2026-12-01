<script setup lang="ts">
// How to hold a telescopic whip for a transmitter's polarization. Left: the
// radio from the side, whip upright or level. Right (horizontal only): from
// above, the direction to the transmitter and the whip lying across it.
import { computed } from "vue";
import type { FmPolarization } from "../../domain/types.ts";
import { compass } from "../helpers.ts";

const props = defineProps<{
  polarization: FmPolarization;
  /** Compass bearing from the listener to the transmitter. */
  bearingDeg: number;
}>();

const caption = computed(() =>
  props.polarization === "v"
    ? "Whip upright."
    : props.polarization === "h"
      ? `Whip level, side-on to the transmitter (${compass(props.bearingDeg)}).`
      : "Upright or level, whichever sounds better.",
);
</script>

<template>
  <figure class="whip">
    <svg
      :viewBox="polarization === 'h' ? '0 0 150 64' : '0 0 70 64'"
      :width="polarization === 'h' ? 150 : 70"
      height="64"
      role="img"
      :aria-label="caption"
    >
      <!-- side view: ground, radio, whip -->
      <line class="ground" x1="4" y1="56" x2="66" y2="56" />
      <rect class="radio" x="14" y="36" width="22" height="20" rx="2" />
      <line v-if="polarization === 'v'" class="rod" x1="25" y1="36" x2="25" y2="6" />
      <line v-else-if="polarization === 'h'" class="rod" x1="34" y1="38" x2="64" y2="38" />
      <template v-else>
        <line class="rod" x1="25" y1="36" x2="25" y2="8" />
        <line class="rod alt" x1="34" y1="38" x2="62" y2="38" />
      </template>

      <!-- top view: north up, arrow to the transmitter, the whip across it -->
      <g v-if="polarization === 'h'">
        <circle class="rose" cx="114" cy="37" r="22" />
        <text class="n" x="114" y="10" text-anchor="middle">N</text>
        <g :transform="`rotate(${bearingDeg} 114 37)`">
          <line class="to" x1="114" y1="37" x2="114" y2="20" />
          <path class="head" d="M114 13 l4.5 8 h-9 z" />
          <line class="rod" x1="99" y1="37" x2="129" y2="37" />
        </g>
      </g>
    </svg>
    <figcaption>
      {{ caption }}
      <template v-if="polarization === 'h'">
        <span class="key"><i class="k-rod" /> whip <i class="k-to" /> to the transmitter</span>
        Indoors, reflections blur this: try both ways.
      </template>
    </figcaption>
  </figure>
</template>

<style scoped>
.whip {
  margin: 4px 0 0;
}
svg {
  display: block;
}
.ground,
.rose {
  fill: none;
  stroke: var(--vp-c-divider);
  stroke-width: 1.5;
}
.radio {
  fill: var(--vp-c-bg-soft);
  stroke: var(--vp-c-text-3);
  stroke-width: 1.5;
}
.rod {
  stroke: var(--vp-c-brand-1);
  stroke-width: 3;
  stroke-linecap: round;
}
.rod.alt {
  stroke-dasharray: 1 6;
}
.to {
  stroke: var(--vp-c-text-2);
  stroke-width: 1.5;
}
.head {
  fill: var(--vp-c-text-2);
}
.n {
  font-size: 9px;
  fill: var(--vp-c-text-3);
}
figcaption {
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--vp-c-text-3);
}
.key {
  display: block;
}
.key i {
  display: inline-block;
  width: 14px;
  margin: 0 3px 3px 0;
  vertical-align: middle;
  border-top: 3px solid var(--vp-c-brand-1);
  border-radius: 2px;
}
.key .k-to {
  margin-left: 8px;
  border-top: 1.5px solid var(--vp-c-text-2);
}
</style>
