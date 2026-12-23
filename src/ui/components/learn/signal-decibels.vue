<script setup lang="ts">
// Decibels as dots: how many times the power 3, 6, 10 and 20 dB are. The dots
// are all the same size, so equal steps in decibels visibly multiply.
import LearnFigure from "./learn-figure.vue";

const STEPS = [
  { db: 3, times: 2, across: 1 },
  { db: 6, times: 4, across: 2 },
  { db: 10, times: 10, across: 2 },
  { db: 20, times: 100, across: 10 },
];
const PITCH = 8;
const SIZE = 10 * PITCH;
const steps = STEPS.map((s) => ({
  ...s,
  dots: Array.from({ length: s.times }, (_, i) => ({
    x: ((i % s.across) + 0.5) * PITCH,
    y: SIZE - (Math.floor(i / s.across) + 0.5) * PITCH,
  })),
}));
</script>

<template>
  <LearnFigure>
    <ul class="steps" role="list">
      <li v-for="s in steps" :key="s.db">
        <span class="ground">
          <svg :viewBox="`0 0 ${SIZE} ${SIZE}`" aria-hidden="true">
            <circle
              v-for="(d, i) in s.dots"
              :key="i"
              :class="{ first: i === 0 }"
              :cx="d.x"
              :cy="d.y"
              r="3.1"
            />
          </svg>
        </span>
        <strong>{{ s.db }} dB</strong>
        <span class="times">{{ s.times }} times the power</span>
      </li>
    </ul>
  </LearnFigure>
</template>

<style scoped>
.steps {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
}
.steps > li {
  display: flex;
  flex-direction: column;
  margin: 0;
  font-size: 14px;
  line-height: 20px;
}
.ground {
  margin-bottom: 8px;
  border-bottom: 2px solid var(--vp-c-text-1);
}
svg {
  display: block;
  width: 80px;
  max-width: calc(100% - 4px);
  height: auto;
  margin-bottom: 3px;
}
circle {
  fill: var(--vp-c-text-3);
}
.first {
  fill: var(--vp-c-brand-1);
}
strong {
  font-size: 17px;
  font-weight: 650;
  line-height: 24px;
}
.times {
  padding-right: 12px;
  color: var(--vp-c-text-2);
}
@media (max-width: 479px) {
  .steps > li {
    font-size: 13px;
    line-height: 18px;
  }
}
</style>
