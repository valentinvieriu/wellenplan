<script setup lang="ts">
// Why the place beats the size: the noise of the house fades within metres,
// while a station from far away stays. A house cut open, the radio at the desk,
// at the window and outside, with the two levels below each. Drawn, not data.
import { useId } from "vue";
import RadioSet from "../scene/radio-set.vue";
import LearnFigure from "./learn-figure.vue";

const id = useId();
const PLACES = [
  { name: "At the desk", station: 62, noise: 52, says: "station just above the noise" },
  { name: "At the window", station: 70, noise: 30, says: "station well above the noise" },
  { name: "Outside", station: 78, noise: 12, says: "station far above the noise" },
];
/** The noise around the lamp and the charger, weaker with every ring. */
const RINGS = [26, 44, 68, 98, 134, 176, 226].map((r, i) => {
  const [dx, dy] = [r * Math.cos(0.5), r * Math.sin(0.5)].map((v) => Number(v.toFixed(1)));
  return {
    d: `M${64 + dx!} ${140 - dy!}A${r} ${r} 0 0 1 ${64 + dx!} ${140 + dy!}`,
    opacity: [1, 0.9, 0.72, 0.54, 0.38, 0.24, 0.13][i],
  };
});
</script>

<template>
  <LearnFigure>
    <div class="sky day house">
      <svg viewBox="0 0 640 208" aria-hidden="true">
        <rect class="earth" x="-4" y="184" width="648" height="30" />
        <path class="room" d="M-4 26H392V184H-4Z" />
        <clipPath :id="id"><rect x="0" y="28" width="390" height="154" /></clipPath>
        <g :clip-path="`url(#${id})`">
          <path v-for="r in RINGS" :key="r.d" class="noise-arc" :d="r.d" :opacity="r.opacity" />
        </g>
        <!-- the house, cut open: roof, wall with the window, floor -->
        <path class="wall" d="M-4 26H410M392 26V74M392 132V184M-4 184H392" />
        <path class="glass" d="M392 76V130" />
        <!-- desk, lamp, charger -->
        <path class="line" d="M14 150H176M26 150V183M164 150V183" />
        <path class="line" d="M16 149H40M27 149L33 112L58 88" />
        <path class="thing lit" d="M50 78L68 94L60 116L34 90Z" />
        <rect class="thing" x="62" y="135" width="18" height="14" rx="3" />
        <path class="line" d="M80 143C92 143 92 138 104 138" />
        <!-- a table at the window, one in the garden -->
        <path class="line" d="M288 150H372M298 150V183M362 150V183" />
        <path class="line" d="M494 150H574M504 150V183M564 150V183" />
        <RadioSet :x="126" :y="149" :scale="1.55" />
        <RadioSet :x="330" :y="149" :scale="1.55" />
        <RadioSet :x="534" :y="149" :scale="1.55" />
      </svg>
    </div>
    <template #controls>
      <ul class="places">
        <li v-for="p in PLACES" :key="p.name">
          <b>{{ p.name }}</b>
          <div role="img" :aria-label="p.says">
            <i class="station" :style="{ width: `${p.station}%` }" />
            <i class="noise" :style="{ width: `${p.noise}%` }" />
          </div>
        </li>
      </ul>
    </template>
    <template #caption>
      Green is the station, red the noise. The longer the green stands out, the clearer the voice. A
      drawing, not a measurement.
    </template>
  </LearnFigure>
</template>

<style scoped>
.house {
  overflow: hidden;
  border-radius: 12px;
}
.room {
  fill: var(--vp-c-bg-soft);
}
.wall {
  fill: none;
  stroke: var(--vp-c-text-1);
  stroke-width: 5;
  stroke-linecap: square;
}
.lit {
  fill: #facc15;
}
.dark .lit {
  stroke: #1f2937;
}
.glass {
  fill: none;
  stroke: var(--layer-f2);
  stroke-width: 3;
}
.places {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.places > li {
  margin: 0;
}
b {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}
i {
  display: block;
  height: 8px;
  border-radius: 2px;
}
.station {
  background: var(--ex-likely);
}
.noise {
  margin-top: 3px;
  background: var(--dw-bad);
}
</style>
