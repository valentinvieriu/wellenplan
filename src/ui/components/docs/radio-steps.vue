<script setup lang="ts">
// <RadioSteps> in the Markdown pages: what to do, and what the receiver's
// display shows then, as numbered steps with real screenshots. With `gallery`
// the pictures are a set without an order: no numbers, `do` is the title.
import RadioPicture from "./radio-picture.vue";

defineProps<{
  steps: { src: string; alt: string; do: string; text?: string }[];
  gallery?: boolean;
}>();
</script>

<template>
  <component :is="gallery ? 'ul' : 'ol'" class="radio-steps" role="list">
    <li v-for="(step, i) in steps" :key="i">
      <p class="do" :class="{ numbered: !gallery }">
        <span v-if="!gallery" class="number">{{ i + 1 }}</span>
        <strong>{{ step.do }}</strong>
      </p>
      <RadioPicture :src="step.src" :alt="step.alt" />
      <p class="text">{{ step.text }}</p>
    </li>
  </component>
</template>

<style scoped>
/* Two 320 px screenshots side by side at exactly 1x, plus the frame's border; a
   little smaller where the text column is narrow (624 px), one below the other
   on a phone. Each step spans three rows of the grid (action, picture, text),
   so the pictures in a row line up. */
.radio-steps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr));
  column-gap: 24px;
  max-width: 668px;
  margin: 24px 0;
  padding: 0;
  list-style: none;
}
li {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
  row-gap: 8px;
  max-width: 322px;
  margin: 0;
}
.do,
.text {
  margin: 0;
  font-size: 15px;
  line-height: 24px;
}
.do {
  align-self: end;
}
.numbered {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr);
  gap: 10px;
}
.text {
  padding-bottom: 20px;
}
.number {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  margin-top: 1px;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
  font: 700 12px/1 var(--vp-font-family-mono);
  color: var(--vp-c-bg);
}
</style>
