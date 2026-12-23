<script setup lang="ts">
// One small drawing for each of the site's four sections. They stand on one
// ground line that runs through the row: a wave that reaches a rod, a pocket
// receiver, the Planner's timeline, and a radio on a USB cable.
import RadioSet from "../scene/radio-set.vue";

defineProps<{ id: string }>();

/** The timeline: row, start, length, level. */
const BARS = [
  [0, 0, 62, "likely"],
  [0, 66, 30, "possible"],
  [1, 22, 96, "likely"],
  [2, 0, 38, "possible"],
  [2, 42, 54, "likely"],
  [3, 58, 74, "likely"],
  [4, 0, 26, "likely"],
  [4, 88, 44, "possible"],
] as const;
/** The receiver's dial: every fifth mark is long. */
const MARKS = Array.from({ length: 13 }, (_, i) => ({ x: 57 + i * 6, long: i % 5 === 1 }));
</script>

<template>
  <svg class="drawn" viewBox="0 0 220 96" aria-hidden="true">
    <template v-if="id === 'learn'">
      <path
        class="wave"
        d="M0 46C6 24 14 24 20 46S34 68 40 46S54 24 60 46S74 68 80 46S94 24 100 46S114 68 120 46S134 24 140 46"
      />
      <RadioSet :x="172" :y="96" :scale="1.75" />
    </template>

    <template v-else-if="id === 'receiver'">
      <path class="line" d="M42 34L16 6" />
      <circle class="ink" cx="16" cy="6" r="2.5" />
      <rect class="body" x="36" y="34" width="142" height="61" rx="8" />
      <rect class="screen" x="46" y="43" width="92" height="43" rx="3" />
      <path class="digits" d="M58 53H80M86 53H108" />
      <path class="signal" d="M118 57V53M123 57V50.5M128 57V48" />
      <path v-for="m in MARKS" :key="m.x" class="mark" :d="`M${m.x} 82V${m.long ? 71 : 76}`" />
      <path class="needle" d="M93 83V67" />
      <circle class="knob" cx="158" cy="64.5" r="12" />
      <path class="line" d="M158 57V53.5" />
    </template>

    <template v-else-if="id === 'planner'">
      <g transform="translate(30 14)">
        <path v-for="r in 5" :key="r" class="track" :d="`M0 ${r * 15 - 8}H136`" />
        <rect
          v-for="([r, x, w, level], i) in BARS"
          :key="i"
          :class="level"
          :x="x"
          :y="r * 15 + 2"
          :width="w"
          height="10"
          rx="2"
        />
        <path class="needle" d="M50 -4V82" />
        <rect class="pill" x="34" y="-13" width="32" height="12" rx="3" />
      </g>
    </template>

    <template v-else>
      <rect class="body" x="14" y="30" width="96" height="58" rx="6" />
      <path class="line" d="M4 95H120L112 88H12Z" />
      <g transform="translate(26 42)">
        <path class="track" d="M0 4H38M0 18H30M0 32H42" />
        <rect class="on" x="54" y="-1" width="18" height="10" rx="5" />
        <rect class="on" x="54" y="13" width="18" height="10" rx="5" />
        <rect class="off" x="54" y="27" width="18" height="10" rx="5" />
        <circle class="dot" cx="67" cy="4" r="3" />
        <circle class="dot" cx="67" cy="18" r="3" />
        <circle class="dot" cx="59" cy="32" r="3" />
      </g>
      <path class="cable" d="M118 91C140 91 132 78 150 80" />
      <RadioSet :x="172" :y="96" :scale="1.55" />
    </template>
  </svg>
</template>

<style scoped>
.drawn {
  display: block;
  width: 100%;
  max-width: 230px;
  height: auto;
}
.line,
.cable,
.track,
.mark,
.needle,
.wave,
.digits,
.signal {
  fill: none;
  stroke: var(--vp-c-text-1);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.wave {
  stroke: var(--ex-likely);
  stroke-width: 3;
}
.cable {
  stroke: var(--vp-c-brand-1);
  stroke-width: 3;
}
.track {
  stroke: var(--vp-c-text-3);
  stroke-opacity: 0.45;
}
.ink {
  fill: var(--vp-c-text-1);
}
.body {
  fill: var(--vp-c-bg-soft);
  stroke: var(--vp-c-text-1);
  stroke-width: 2;
}
.knob {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-text-1);
  stroke-width: 2;
}
.screen {
  fill: #10141c;
}
.digits {
  stroke: #fff;
  stroke-width: 5;
  stroke-linecap: butt;
}
.signal {
  stroke: #4ade80;
}
.mark {
  stroke: #cbd5e1;
  stroke-width: 1;
}
.needle {
  stroke: var(--ex-cursor);
}
.screen ~ .needle {
  stroke: #f87171;
}
.pill {
  fill: var(--ex-cursor);
}
.likely {
  fill: var(--ex-likely);
}
.possible {
  fill: var(--ex-possible);
}
.on {
  fill: var(--vp-c-brand-1);
}
.off {
  fill: var(--vp-c-text-3);
}
.dot {
  fill: var(--vp-c-bg);
}
</style>
