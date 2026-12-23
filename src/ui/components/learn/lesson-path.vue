<script setup lang="ts">
// The path at the top of every lesson: from the transmitter's mast past the
// six lessons, with your radio standing at the one you are reading.
import { withBase } from "vitepress";
import { LESSONS, type LessonId } from "../../lessons.ts";
import RadioSet from "../scene/radio-set.vue";
import TxMast from "../scene/tx-mast.vue";
import "../scene/sky.css";
import "./learn.css";

const props = defineProps<{ lesson: LessonId }>();
const at = LESSONS.findIndex((l) => l.id === props.lesson);
</script>

<template>
  <nav class="learn path" aria-label="The six lessons" :style="{ '--at': at }">
    <svg class="mast-end" viewBox="0 0 24 34" aria-hidden="true">
      <TxMast :x="12" :y="34" :scale="0.95" />
    </svg>
    <ol>
      <li v-for="(l, i) in LESSONS" :key="l.id" :class="{ past: i < at, here: i === at }">
        <svg v-if="i === at" class="you" viewBox="0 0 32 30" aria-hidden="true">
          <RadioSet :x="16" :y="30" />
        </svg>
        <a :href="withBase(l.link)" :aria-current="i === at ? 'page' : undefined">
          <span class="stop">{{ i + 1 }}</span>
          <span class="word">{{ l.short }}</span>
          <span class="full">: {{ l.title }}</span>
        </a>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.path {
  --sky-ink: var(--vp-c-text-1);
  position: relative;
  margin: 0 0 28px;
  padding: 34px 0 0 30px;
}
.mast-end {
  position: absolute;
  top: 0;
  left: 0;
  width: 24px;
  height: 34px;
}
.path ol {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
}
/* The ground line: green as far as you have come. */
.path::before,
.path::after {
  content: "";
  position: absolute;
  top: 33px;
  left: 0;
  height: 2px;
  border-radius: 1px;
}
.path::before {
  right: 0;
  background: var(--vp-c-divider);
}
.path::after {
  width: calc(30px + (100% - 30px) * (var(--at) + 0.5) / 6);
  background: var(--vp-c-brand-1);
}
.path ol > li {
  position: relative;
  margin: 0;
  text-align: center;
}
.you {
  position: absolute;
  bottom: calc(100% + 1px);
  left: 50%;
  width: 32px;
  height: 30px;
  margin-left: -16px;
}
a {
  display: block;
  padding-top: 8px;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  text-decoration: none;
  color: var(--vp-c-text-2);
}
a:hover .word {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.stop {
  margin-right: 5px;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-2);
}
.past .stop,
.here .stop {
  color: var(--vp-c-brand-1);
}
.here a {
  font-weight: 650;
  color: var(--vp-c-text-1);
}
/* The title in full, for screen readers. */
.full {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@media (max-width: 519px) {
  .stop {
    display: block;
    margin: 0;
  }
  a {
    font-size: 11.5px;
    line-height: 16px;
  }
}
</style>
