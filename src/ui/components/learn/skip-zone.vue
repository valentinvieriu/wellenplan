<script setup lang="ts">
// Why a near station is silent and a far one loud: a steep ray passes through
// the F2 layer, so around every transmitter there is a ring where nothing comes
// down. The switch shows that the ring grows with the frequency.
import { computed, ref } from "vue";
import { GROUND_WAVE_KM, nightSkipKm } from "../../skip.ts";
import Segmented from "../scene/segmented.vue";
import LearnFigure from "./learn-figure.vue";
import SkipScene from "./skip-scene.vue";

const BANDS = [
  { value: 3950, label: "75 m" },
  { value: 6050, label: "49 m" },
  { value: 9650, label: "31 m" },
];
const RADIOS = [400, 1200];

const khz = ref(6050);
const skip = computed(() => nightSkipKm(khz.value));
const km = (v: number) => `${v.toLocaleString("en-US")}\u00A0km`;
</script>

<template>
  <LearnFigure stage="sky night">
    <template #answer>
      <p class="answer">
        At night:
        <template v-for="(r, i) in RADIOS" :key="r">
          <strong>{{ r > skip ? "loud" : "silent" }}</strong> at {{ km(r) }}{{ i ? "." : ", " }}
        </template>
      </p>
    </template>
    <template #switch>
      <Segmented v-model="khz" :options="BANDS" label="Band" />
    </template>

    <SkipScene class="wide" :skip="skip" :radios="RADIOS" />
    <SkipScene class="small" narrow :skip="skip" :radios="RADIOS" />

    <template #caption>
      The ground wave ends after about {{ km(GROUND_WAVE_KM) }}, and the sky wave first comes down
      {{ km(Math.round(skip / 10) * 10) }} away. Calculated with the Planner's model for a December
      evening in Munich, solar flux 100. Distances and heights are to scale.
    </template>
  </LearnFigure>
</template>

<style scoped>
.wide {
  display: none !important;
}
@media (min-width: 640px) {
  .wide {
    display: block !important;
  }
  .small {
    display: none !important;
  }
}
</style>
