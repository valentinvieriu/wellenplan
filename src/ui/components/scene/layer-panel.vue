<script setup lang="ts">
// One band by day beside the same band at night: the signal bounces off the F2
// layer to the radio, fades out in the D layer, or escapes into space. Used by
// the home page and the Learn lesson on day and night; the text is theirs.
import { useId } from "vue";
import RadioSet from "./radio-set.vue";
import TxMast from "./tx-mast.vue";

export interface LayerHalf {
  readonly phase: "day" | "night";
  readonly fate: "likely" | "absorbed" | "escapes";
  /** On the ground: "49 m at noon". */
  readonly says: string;
}
defineProps<{ halves: readonly LayerHalf[]; alt: string }>();

const id = useId();
const RAYS = {
  likely: "M24 113L68.5 50Q82 31 95.5 50L133 107",
  absorbed: "M24 113L74 79",
  escapes: "M24 113L82 8",
};
</script>

<template>
  <div class="panel" role="img" :aria-label="alt">
    <div v-for="h in halves" :key="h.phase" class="half sky" :class="h.phase">
      <svg viewBox="0 0 168 168" aria-hidden="true">
        <defs>
          <linearGradient :id="id" gradientUnits="userSpaceOnUse" x1="24" y1="113" x2="74" y2="79">
            <stop offset="0.45" stop-color="var(--lost)" />
            <stop offset="1" stop-color="var(--lost)" stop-opacity="0" />
          </linearGradient>
        </defs>
        <g v-if="h.phase === 'night'">
          <circle class="star" cx="22" cy="16" r="1" />
          <circle class="star" cx="118" cy="12" r="0.8" />
          <circle class="star" cx="150" cy="70" r="0.8" />
          <circle class="star" cx="44" cy="66" r="0.7" />
        </g>
        <path class="layer-f2" :class="h.phase" d="M-2 38Q84 20 170 38V56Q84 38 -2 56Z" />
        <path class="layer-d" :class="h.phase" d="M-2 91Q84 73 170 91V103Q84 85 -2 103Z" />
        <path
          class="ray"
          :class="h.fate"
          :d="RAYS[h.fate]"
          :style="h.fate === 'absorbed' ? { stroke: `url(#${id})` } : undefined"
        />
        <path v-if="h.fate === 'escapes'" class="ray escapes" d="M74.5 14L82 8L82.5 17.5" />
        <path class="earth" d="M-4 141Q84 131 172 141V172H-4Z" />
        <TxMast :x="24" :y="138" :scale="1" />
        <RadioSet :x="142" :y="138.5" :scale="1.12" />
        <text class="layer" x="162" y="52" text-anchor="end">F2</text>
        <text v-if="h.phase === 'day'" class="layer" x="162" y="99" text-anchor="end">D</text>
        <text class="when" x="84" y="160" text-anchor="middle">{{ h.says }}</text>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.panel {
  display: flex;
  overflow: hidden;
  border-radius: 10px;
}
.half {
  flex: 1 1 0;
}
.layer-f2.day {
  opacity: 0.6;
}
.layer-f2.night {
  opacity: 0.22;
}
.layer-d.day {
  opacity: 0.5;
}
.layer-d.night {
  opacity: 0;
}
.when {
  font-size: 13.5px;
  font-weight: 600;
  fill: var(--sky-ink);
}
.layer {
  font-size: 14px;
  fill: var(--sky-ink);
}
</style>
