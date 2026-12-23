<script setup lang="ts">
// The two layers that decide: one low and one high band, each by day beside
// the same band at night. The D layer takes the low one by day, the F2 layer
// lets the high one go at night.
import LayerPanel, { type LayerHalf } from "../scene/layer-panel.vue";
import LearnFigure from "./learn-figure.vue";

const PANELS: { layer: string; text: string; alt: string; halves: LayerHalf[] }[] = [
  {
    layer: "The D layer absorbs.",
    text: "It lies 60 to 90 km up and exists only in daylight. It takes most from the low bands, and more the higher the sun stands.",
    alt: "49 metres in two side views. By day the signal fades out in the D layer. At night the D layer is gone, and the signal bounces off the F2 layer to the radio.",
    halves: [
      { phase: "day", fate: "absorbed", says: "49 m at noon" },
      { phase: "night", fate: "likely", says: "49 m at night" },
    ],
  },
  {
    layer: "The F2 layer sends back.",
    text: "It lies 250 to 400 km up. Sunlight makes it denser, and a denser layer returns higher frequencies. After dark it thins out.",
    alt: "16 metres in two side views. By day the signal bounces off the dense F2 layer to the radio. At night it passes through the thin layer and escapes.",
    halves: [
      { phase: "day", fate: "likely", says: "16 m at noon" },
      { phase: "night", fate: "escapes", says: "16 m at night" },
    ],
  },
];
</script>

<template>
  <LearnFigure caption="Drawn for the clear case, not to scale.">
    <div class="pair">
      <div v-for="p in PANELS" :key="p.layer">
        <LayerPanel :halves="p.halves" :alt="p.alt" />
        <p><strong>{{ p.layer }}</strong> {{ p.text }}</p>
      </div>
    </div>
  </LearnFigure>
</template>

<style scoped>
.pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}
.pair p {
  margin: 12px 0 0;
  font-size: 15px;
  line-height: 24px;
}
@media (max-width: 639px) {
  .pair {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
