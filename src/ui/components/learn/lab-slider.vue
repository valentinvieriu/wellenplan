<script setup lang="ts">
// A labelled slider for a lesson's figure: what it changes, its value in
// words, and marks worth stopping at.
import { computed, useId } from "vue";

const props = defineProps<{
  label: string;
  min: number;
  max: number;
  step?: number;
  /** The value as the reader should see it, e.g. "3.0 kHz". */
  text: string;
  marks?: readonly { at: number; label: string }[];
}>();
const model = defineModel<number>({ required: true });
const id = useId();
const share = (v: number) => (v - props.min) / (props.max - props.min);
const fill = computed(() => `${share(model.value) * 100}%`);
</script>

<template>
  <div class="slider">
    <div class="head">
      <label :for="id">{{ label }}</label>
      <output :for="id">{{ text }}</output>
    </div>
    <input
      :id="id"
      v-model.number="model"
      type="range"
      :min="min"
      :max="max"
      :step="step ?? 1"
      :aria-valuetext="text"
      :style="{ '--fill': fill }"
    />
    <div v-if="marks?.length" class="marks" aria-hidden="true">
      <span
        v-for="m in marks"
        :key="m.at"
        :class="{ first: share(m.at) < 0.04, last: share(m.at) > 0.96 }"
        :style="{ '--at': share(m.at) }"
        >{{ m.label }}</span
      >
    </div>
  </div>
</template>

<style scoped>
.slider {
  --thumb: 20px;
}
.head {
  display: flex;
  gap: 16px;
  align-items: baseline;
  justify-content: space-between;
  font-size: 15px;
  line-height: 24px;
}
label {
  font-weight: 500;
}
output {
  font-weight: 650;
  font-variant-numeric: tabular-nums;
}
input {
  display: block;
  width: 100%;
  height: 28px;
  margin: 0;
  appearance: none;
  background: linear-gradient(
      to right,
      var(--vp-c-brand-1) var(--fill),
      var(--vp-c-divider) var(--fill)
    )
    center / 100% 4px no-repeat;
  cursor: pointer;
}
input::-webkit-slider-thumb {
  width: var(--thumb);
  height: var(--thumb);
  appearance: none;
  border: 3px solid var(--vp-c-bg);
  border-radius: 50%;
  background: var(--vp-c-brand-1);
  box-shadow: 0 0 0 1px var(--vp-c-brand-1);
}
input::-moz-range-thumb {
  box-sizing: border-box;
  width: var(--thumb);
  height: var(--thumb);
  border: 3px solid var(--vp-c-bg);
  border-radius: 50%;
  background: var(--vp-c-brand-1);
  box-shadow: 0 0 0 1px var(--vp-c-brand-1);
}
input:focus-visible {
  outline-offset: 4px;
  border-radius: 4px;
}
.marks {
  position: relative;
  height: 18px;
  font-size: 12px;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-2);
}
/* A mark stands under the middle of the thumb, which stops half its width from the ends. */
.marks span {
  position: absolute;
  left: calc(var(--thumb) / 2 + var(--at) * (100% - var(--thumb)));
  transform: translateX(-50%);
  white-space: nowrap;
}
.marks .first {
  left: 0;
  transform: none;
}
.marks .last {
  right: 0;
  left: auto;
  transform: none;
}
</style>
