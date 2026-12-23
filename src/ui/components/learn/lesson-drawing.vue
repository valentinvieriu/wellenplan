<script setup lang="ts">
// One small drawing for each lesson, in the hand of the home page's four doors
// (../home/door-drawing.vue): they stand on one ground line. A dial, a station
// between the edges of a filter, a path under sun and moon, a lamp that
// disturbs the radio, a rod held two ways, and a schedule with a clock.
import type { LessonId } from "../../lessons.ts";
import RadioSet from "../scene/radio-set.vue";
import TxMast from "../scene/tx-mast.vue";

defineProps<{ id: LessonId }>();

/** The dial's marks: every fifth one is long. */
const MARKS = Array.from({ length: 21 }, (_, i) => ({ x: 34 + i * 7.6, long: i % 5 === 0 }));
/** The schedule's lines: start, length and level. */
const ROWS = [
  [22, 74, ""],
  [22, 92, "on"],
  [22, 60, ""],
  [22, 82, ""],
] as const;
</script>

<template>
  <svg class="drawn" viewBox="0 0 220 96" aria-hidden="true">
    <template v-if="id === 'frequency'">
      <rect class="screen" x="26" y="14" width="168" height="81" rx="8" />
      <text class="digits" x="110" y="53" text-anchor="middle">17490</text>
      <path v-for="m in MARKS" :key="m.x" class="mark" :d="`M${m.x} 88V${m.long ? 70 : 78}`" />
      <path class="needle" d="M118 89V62" />
    </template>

    <template v-else-if="id === 'modes'">
      <path class="hump" d="M106 95V52C96 54 74 66 66 95Z" />
      <path class="hump" d="M114 95V52C124 54 146 66 154 95Z" />
      <path class="hump other" d="M190 95V66C200 68 214 78 220 95Z" />
      <path class="line heavy" d="M110 95V18" />
      <path class="filter" d="M52 94V36Q52 28 60 28H160Q168 28 168 36V94" />
    </template>

    <template v-else-if="id === 'sun'">
      <path class="layer" d="M6 34Q110 0 214 34" />
      <path class="ray" d="M31 60L88 28Q110 16 132 28L183 66" />
      <circle class="sun" cx="101" cy="66" r="10" />
      <path
        class="sun-rays"
        d="M101 50V46M101 86V82M85 66H81M89.7 54.7L86.9 51.9M89.7 77.3L86.9 80.1"
      />
      <path class="moon" d="M126 55A12 12 0 1 0 136 74A13.5 13.5 0 0 1 126 55Z" />
      <TxMast :x="31" :y="95" :scale="1.45" />
      <RadioSet :x="194" :y="96" :scale="1.2" />
    </template>

    <template v-else-if="id === 'noise'">
      <RadioSet :x="70" :y="96" :scale="1.9" />
      <path class="buzz" d="M108 76A22 22 0 0 1 108 44M118 84A36 36 0 0 1 118 36" />
      <path class="line" d="M158 95H194M178 95L188 52L156 20" />
      <path class="lamp" d="M148 11L164 25L146 56L116 28Z" />
    </template>

    <template v-else-if="id === 'antenna'">
      <path class="line ghost" d="M84 56H26" />
      <path class="line ghost" d="M34 44A52 52 0 0 1 70 12" />
      <path class="line ghost" d="M62 11L71 12L68 20" />
      <path class="line rod" d="M88 56V5" />
      <circle class="tip" cx="88" cy="5" r="3" />
      <rect class="body" x="78" y="56" width="104" height="39" rx="6" />
      <rect class="screen" x="86" y="62" width="62" height="27" rx="2" />
      <path class="bar" d="M93 82V78M99 82V75M105 82V72M111 82V69" />
      <path class="bar second" d="M123 82V80M129 82V77M135 82V74M141 82V70" />
      <circle class="knob" cx="165" cy="75.5" r="8.5" />
    </template>

    <template v-else>
      <g v-for="([x, w, on], i) in ROWS" :key="i">
        <path class="row" :class="on" :d="`M${x} ${30 + i * 19}h${w}`" />
      </g>
      <circle class="body" cx="170" cy="58" r="30" />
      <path class="line" d="M170 58V38M170 58L184 66" />
      <path class="line thin" d="M170 32V34M170 82V84M144 58H146M194 58H196" />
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
.line {
  fill: none;
  stroke: var(--vp-c-text-1);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.heavy {
  stroke-width: 3;
}
.rod {
  stroke: var(--vp-c-brand-1);
  stroke-width: 4;
}
.tip {
  fill: var(--vp-c-brand-1);
}
.ghost {
  stroke: var(--vp-c-text-3);
  stroke-dasharray: 1 6;
}
.ghost:nth-child(3) {
  stroke-dasharray: none;
}
.screen {
  fill: #10141c;
}
.digits {
  font: 700 27px/1 var(--vp-font-family-mono);
  letter-spacing: 1px;
  fill: #fff;
}
.mark {
  stroke: #cbd5e1;
  stroke-width: 1.5;
}
.needle {
  stroke: #f87171;
  stroke-width: 3;
  stroke-linecap: round;
}
.hump {
  fill: var(--vp-c-brand-1);
}
.hump.other {
  fill: var(--vp-c-text-3);
  opacity: 0.5;
}
.filter {
  fill: none;
  stroke: var(--vp-c-text-1);
  stroke-width: 2;
  stroke-dasharray: 5 5;
}
.layer {
  fill: none;
  stroke: #6fa6d6;
  stroke-width: 10;
  stroke-linecap: round;
  opacity: 0.55;
}
.ray {
  fill: none;
  stroke: var(--ex-likely);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.sun {
  fill: #eab308;
}
.sun-rays {
  fill: none;
  stroke: #eab308;
  stroke-width: 2;
  stroke-linecap: round;
}
.moon {
  fill: var(--vp-c-text-2);
}
.buzz {
  fill: none;
  stroke: var(--dw-bad);
  stroke-width: 2.5;
  stroke-linecap: round;
}
.lamp,
.body {
  fill: var(--vp-c-bg-soft);
  stroke: var(--vp-c-text-1);
  stroke-width: 2;
  stroke-linejoin: round;
}
.knob {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-text-1);
  stroke-width: 2;
}
.bar {
  fill: none;
  stroke: #4ade80;
  stroke-width: 3.5;
}
.bar.second {
  stroke: #facc15;
}
.row {
  fill: none;
  stroke: var(--vp-c-text-3);
  stroke-width: 7;
  stroke-opacity: 0.5;
}
.row.on {
  stroke: var(--ex-likely);
  stroke-opacity: 1;
}
/* The mast of the scene kit takes its colour from the sky; here there is none. */
:deep(.mast) {
  --sky-ink: var(--vp-c-text-1);
}
</style>
