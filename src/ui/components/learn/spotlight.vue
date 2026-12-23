<script setup lang="ts">
// The course's one example, a real screen of the reference radio, with a light
// on the part this lesson explains. The text beside it is the slot.
import { computed } from "vue";
import RadioPicture from "../docs/radio-picture.vue";
import "./learn.css";

/** Parts of the display, in its own pixels (320 x 170): x, y, width, height. */
const PARTS = {
  band: [128, 3, 60, 26],
  frequency: [97, 32, 143, 55],
  scale: [1, 126, 318, 43],
  mode: [240, 19, 78, 26],
  utc: [240, 91, 78, 27],
  site: [148, 26, 24, 11],
  signal: [240, 46, 78, 45],
  plot: [5, 51, 68, 62],
  schedule: [1, 112, 318, 13],
  knob: [1, 1, 73, 47],
} as const;
type Part = keyof typeof PARTS;

const props = withDefaults(defineProps<{ on: readonly Part[]; src?: string; alt?: string }>(), {
  src: "/receivers/ats-mini-berndt/screens/learn-17490.png",
  alt: "Shortwave screen on 17490 kHz in AM. Top left TUNE FREQ and VOL 15, below it a green plot. SIGNAL:39/07 with a green dot, 08:24 UTC, 23.12.2026. An orange line reads 0700-0900 CHN China Radio Int. E Eu. A scale runs along the bottom.",
});
/** The dark veil with a hole for every part: one path, filled even-odd. */
const veil = computed(
  () =>
    "M0 0H320V170H0Z" +
    props.on
      .map((p) => `M${PARTS[p][0]} ${PARTS[p][1]}h${PARTS[p][2]}v${PARTS[p][3]}h-${PARTS[p][2]}Z`)
      .join(""),
);
</script>

<template>
  <div class="learn spotlight">
    <div class="picture">
      <RadioPicture :src="src" :alt="alt" />
      <svg viewBox="0 0 320 170" aria-hidden="true">
        <path class="veil" fill-rule="evenodd" :d="veil" />
        <rect
          v-for="p in on"
          :key="p"
          class="ring"
          :x="PARTS[p][0]"
          :y="PARTS[p][1]"
          :width="PARTS[p][2]"
          :height="PARTS[p][3]"
          rx="3"
        />
      </svg>
    </div>
    <div class="words"><slot /></div>
  </div>
</template>

<style scoped>
.spotlight {
  display: grid;
  grid-template-columns: minmax(0, 322px) minmax(0, 1fr);
  gap: 8px 28px;
  align-items: center;
  margin: 24px 0 32px;
}
@media (max-width: 639px) {
  .spotlight {
    grid-template-columns: minmax(0, 1fr);
  }
  .picture {
    max-width: 322px;
  }
}
.picture {
  position: relative;
}
.picture svg {
  position: absolute;
  inset: 1px;
  width: calc(100% - 2px);
  height: calc(100% - 2px);
  border-radius: 7px;
}
.veil {
  fill: #000;
  fill-opacity: 0.62;
}
.ring {
  fill: none;
  stroke: #2dd4bf;
  stroke-width: 2;
}
.words {
  font-size: 16px;
  line-height: 26px;
}
.words :deep(p) {
  margin: 0;
  line-height: inherit;
}
.words :deep(p + p) {
  margin-top: 10px;
}
</style>
