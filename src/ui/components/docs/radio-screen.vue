<script setup lang="ts">
// <RadioScreen> in the Markdown pages: one real screenshot of a receiver at
// twice its size, with an optional caption and numbered parts explained below.
import RadioPicture from "./radio-picture.vue";

defineProps<{
  src: string;
  alt: string;
  caption?: string;
  /** Numbered parts; x and y are fractions of the picture's width and height. */
  marks?: { x: number; y: number; label: string; text?: string }[];
}>();
</script>

<template>
  <figure class="radio-screen">
    <RadioPicture :src="src" :alt="alt" :pins="marks" />
    <figcaption v-if="caption">{{ caption }}</figcaption>
    <ol v-if="marks?.length" class="legend" :class="{ long: marks.length > 4 }" role="list">
      <li v-for="(mark, i) in marks" :key="i">
        <span class="number">{{ i + 1 }}</span>
        <span
          ><strong>{{ mark.label }}</strong
          ><template v-if="mark.text">: {{ mark.text }}</template></span
        >
      </li>
    </ol>
  </figure>
</template>

<style scoped>
/* 320 px screenshots at exactly 2x, plus the frame's border. */
.radio-screen {
  max-width: 642px;
  margin: 24px 0;
}
/* The text column can be 624 px here: the picture keeps 2x and uses the page's padding. */
@media (min-width: 960px) {
  .radio-screen {
    width: calc(100% + 18px);
  }
}
figcaption {
  margin-top: 10px;
  font-size: 14px;
  line-height: 22px;
  color: var(--vp-c-text-2);
}
.legend {
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
  font-size: 15px;
  line-height: 24px;
}
.legend li {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr);
  gap: 10px;
  margin: 0;
  padding-block: 4px;
  break-inside: avoid;
}
/* A long list runs in two columns, down the left one first. */
@media (min-width: 640px) {
  .legend.long {
    columns: 2;
    column-gap: 28px;
  }
}
.number {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  margin-top: 1px;
  border: 2px solid #fff;
  border-radius: 50%;
  background: #111827;
  font: 700 12px/1 var(--vp-font-family-mono);
  color: #fff;
}
</style>
