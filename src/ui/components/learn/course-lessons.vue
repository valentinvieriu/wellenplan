<script setup lang="ts">
// The six lessons as a row of drawings on one ground line, like the four doors
// of the home page.
import { withBase } from "vitepress";
import { LESSONS } from "../../lessons.ts";
import LessonDrawing from "./lesson-drawing.vue";
import "../scene/sky.css";
import "./learn.css";
</script>

<template>
  <ol class="learn lessons" role="list">
    <li v-for="(l, i) in LESSONS" :key="l.id">
      <a :href="withBase(l.link)">
        <span class="stage"><LessonDrawing :id="l.id" /></span>
        <span class="name">{{ i + 1 }}. {{ l.title }}</span>
        <strong>{{ l.question }}</strong>
        <span class="text">{{ l.text }}</span>
      </a>
    </li>
  </ol>
</template>

<style scoped>
.lessons {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  row-gap: 32px;
  margin: 32px 0 40px;
  padding: 0;
  list-style: none;
}
.lessons > li {
  margin: 0;
}
a {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding-right: 24px;
  font-weight: inherit;
  text-decoration: none;
  color: var(--vp-c-text-1);
}
.stage {
  display: block;
  margin: 0 -24px 14px 0;
  padding-right: 48px;
  border-bottom: 2px solid var(--vp-c-text-1);
}
.name {
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  color: var(--vp-c-brand-1);
}
strong {
  margin-top: 2px;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.01em;
}
a:hover strong {
  text-decoration: underline;
  text-decoration-color: var(--vp-c-brand-1);
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;
}
.text {
  margin-top: 6px;
  font-size: 15px;
  line-height: 23px;
  color: var(--vp-c-text-2);
}
li:nth-child(3n) a,
li:nth-child(3n) .stage {
  margin-right: 0;
  padding-right: 0;
}
@media (min-width: 640px) {
  li:nth-child(3n) .stage {
    padding-right: 24px;
  }
}
/* On a phone: the drawing beside the text, one row for each lesson. */
@media (max-width: 639px) {
  .lessons {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 24px;
  }
  a {
    display: grid;
    grid-template-columns: 104px minmax(0, 1fr);
    column-gap: 16px;
    align-content: start;
    padding-right: 0;
  }
  .stage {
    grid-row: 1 / span 3;
    align-self: start;
    margin: 4px 0 0;
    padding: 0;
  }
}
</style>
