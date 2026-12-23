<script setup lang="ts">
// The picture that opens the course: one signal from a far transmitter, off
// the layer above, into a room with a lamp and a radio. The six numbers are
// the six lessons, each where its subject happens; each one is a link.
import { useId } from "vue";
import { withBase } from "vitepress";
import { LESSONS, type LessonId } from "../../lessons.ts";
import RadioSet from "../scene/radio-set.vue";
import TxMast from "../scene/tx-mast.vue";
import LearnFigure from "./learn-figure.vue";

const id = useId();
const W = 752;
const H = 346;

/** Where each lesson happens, in the picture's units, and which side its word stands on. */
const PINS: Record<LessonId, { x: number; y: number; word: string; side: "left" | "right" }> = {
  frequency: { x: 118, y: 292, word: "a frequency", side: "right" },
  modes: { x: 166, y: 138, word: "a mode", side: "left" },
  sun: { x: 352, y: 46, word: "sun and night", side: "left" },
  noise: { x: 700, y: 226, word: "noise", side: "left" },
  antenna: { x: 566, y: 212, word: "antenna", side: "left" },
  stations: { x: 634, y: 312, word: "a station", side: "right" },
};
const pins = LESSONS.map((l, i) => ({ ...l, ...PINS[l.id], n: i + 1 }));

/** The signal: a wave whose strength follows a sound, along the way up and down. */
const wave = (() => {
  const [a, b, c, d] = [
    [76, 246],
    [250, 40],
    [420, 40],
    [566, 208],
  ];
  const at = (t: number, i: 0 | 1) =>
    (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * d[i];
  const points: string[] = [];
  const N = 1100;
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    const [x, y] = [at(t, 0), at(t, 1)];
    const [dx, dy] = [at(t + 0.001, 0) - x, at(t + 0.001, 1) - y];
    const len = Math.hypot(dx, dy);
    const loud = 1 + 0.75 * Math.sin(t * 42) * Math.sin(t * 9 + 0.6);
    const swing = 6.5 * loud * Math.min(1, t * 14, (1 - t) * 14) * (1 - 0.45 * t);
    const s = swing * Math.sin(t * Math.PI * 2 * 64);
    points.push(`${(x - (dy / len) * s).toFixed(1)} ${(y + (dx / len) * s).toFixed(1)}`);
  }
  return `M${points.join("L")}`;
})();

const STARS = [
  [452, 30, 1.1],
  [508, 74, 0.8],
  [560, 24, 1.3],
  [604, 96, 0.9],
  [648, 48, 1.1],
  [706, 88, 1],
  [728, 28, 0.8],
  [476, 128, 0.7],
];
</script>

<template>
  <LearnFigure>
    <div class="map">
      <svg :viewBox="`0 0 ${W} ${H}`" aria-hidden="true">
        <defs>
          <linearGradient :id="`${id}-sky`" x1="0" x2="1">
            <stop offset="0.12" stop-color="var(--day-top)" />
            <stop offset="0.46" stop-color="var(--dusk-top)" />
            <stop offset="0.7" stop-color="var(--night-low)" />
            <stop offset="1" stop-color="var(--night-top)" />
          </linearGradient>
          <radialGradient
            :id="`${id}-dusk`"
            gradientUnits="userSpaceOnUse"
            cx="292"
            cy="312"
            r="230"
          >
            <stop offset="0" stop-color="var(--dusk-low)" />
            <stop offset="1" stop-color="var(--dusk-low)" stop-opacity="0" />
          </radialGradient>
          <linearGradient :id="`${id}-earth`" x1="0" x2="1">
            <stop offset="0.15" stop-color="var(--ground-day)" />
            <stop offset="0.5" stop-color="var(--ground-dusk)" />
            <stop offset="0.75" stop-color="#0a1122" />
          </linearGradient>
          <linearGradient :id="`${id}-ray`" x1="0" x2="1">
            <stop offset="0.3" stop-color="var(--ray-day)" />
            <stop offset="0.62" stop-color="#4ade80" />
          </linearGradient>
        </defs>
        <rect :width="W" :height="H" :fill="`url(#${id}-sky)`" />
        <rect :width="W" :height="H" :fill="`url(#${id}-dusk)`" />
        <g class="sky day">
          <circle class="sun" cx="62" cy="62" r="21" />
        </g>
        <circle v-for="([x, y, r], i) in STARS" :key="i" class="star" :cx="x" :cy="y" :r="r" />
        <path class="layer" d="M-4 112Q376 14 756 112V142Q376 44 -4 142Z" />
        <path :fill="`url(#${id}-earth)`" d="M-4 322Q376 268 756 322V350H-4Z" />
        <path class="wave" :d="wave" :stroke="`url(#${id}-ray)`" />
        <g class="sky day"><TxMast :x="76" :y="311" :scale="2.7" /></g>
        <!-- the room at home -->
        <g class="sky night">
          <path class="wall" d="M598 322V226L666 176L734 226V322Z" />
          <path class="house" d="M586 235L666 176L746 235M598 227V322M734 227V322M612 292H724" />
          <path class="house" d="M694 292H716M705 292L711 262L692 244" />
          <path class="lamp" d="M688 238L699 248L686 266L667 250Z" />
          <path class="buzz" d="M664 262A14 14 0 0 1 656 249M658 270A24 24 0 0 1 646 250" />
          <path class="rod" d="M626 270L566 208" />
          <RadioSet :x="634" :y="292" :scale="1.5" />
        </g>
      </svg>
      <a
        v-for="p in pins"
        :key="p.id"
        class="pin"
        :class="p.side"
        :href="withBase(p.link)"
        :style="{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }"
      >
        <span class="number">{{ p.n }}</span>
        <span class="word" :class="{ light: p.x < 380 }">{{ p.word }}</span>
        <span class="full">, lesson {{ p.n }}: {{ p.title }}</span>
      </a>
    </div>
    <template #caption>
      One signal on its way to you, and the lesson for each part. Not to scale.
    </template>
  </LearnFigure>
</template>

<style scoped>
.map {
  --ground-day: #9fb8a6;
  --ground-dusk: #4c5a72;
  --ray-day: #15803d;
  position: relative;
}
.dark .map {
  --ground-day: #1d3f45;
  --ground-dusk: #2a2a44;
  --ray-day: #4ade80;
}
.map > svg {
  display: block;
  width: 100%;
  height: auto;
}
.sun {
  fill: #facc15;
}
.layer {
  fill: #7f9ad6;
  opacity: 0.38;
}
.wave {
  fill: none;
  stroke-width: 1.7;
  stroke-linejoin: round;
}
.wall {
  fill: #1b2747;
}
.house {
  fill: none;
  stroke: var(--sky-ink);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.lamp {
  fill: #facc15;
  stroke: var(--sky-ink);
  stroke-width: 1.5;
  stroke-linejoin: round;
}
.buzz {
  fill: none;
  stroke: #ff9a92;
  stroke-width: 2;
  stroke-linecap: round;
}
.rod {
  fill: none;
  stroke: #2dd4bf;
  stroke-width: 3;
  stroke-linecap: round;
}
/* The disc stands on the spot; the word beside it, on a phone left out. */
.pin {
  position: absolute;
  display: inline-flex;
  gap: 6px;
  align-items: center;
  height: 24px;
  margin: -12px 0 0 -12px;
  font-size: 13px;
  font-weight: 600;
  line-height: 24px;
  white-space: nowrap;
  text-decoration: none;
  color: #eef2f9;
}
.pin.left {
  flex-direction: row-reverse;
  transform: translateX(calc(24px - 100%));
}
.number {
  display: grid;
  flex: none;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 2px solid #fff;
  border-radius: 50%;
  background: #111827;
  font: 700 13px/1 var(--vp-font-family-mono);
  color: #fff;
}
.pin:hover .number {
  background: #0f766e;
}
.pin:hover .word {
  text-decoration: underline;
  text-underline-offset: 3px;
}
/* Light and dark, so that it shows on the day and on the night. */
.pin:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 1px;
  border-radius: 12px;
  box-shadow: 0 0 0 5px #111827;
}
.word.light {
  color: #1f2937;
}
.dark .word.light {
  color: #eef2f9;
}
.full {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
@media (max-width: 599px) {
  .word {
    display: none;
  }
}
</style>
