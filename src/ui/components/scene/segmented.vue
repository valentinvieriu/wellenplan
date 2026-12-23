<script setup lang="ts" generic="T extends string | number">
// The Planner's switch: a few choices side by side, one of them on. A value
// that is not among the options leaves all of them off.
defineProps<{ options: readonly { value: T; label: string }[]; label: string }>();
const model = defineModel<T>();
</script>

<template>
  <div class="segmented" role="group" :aria-label="label">
    <button
      v-for="o in options"
      :key="o.value"
      type="button"
      :aria-pressed="o.value === model"
      @click="model = o.value"
    >
      {{ o.label }}
    </button>
  </div>
</template>

<style scoped>
.segmented {
  display: inline-flex;
  min-height: 34px;
}
button {
  padding: 0 14px;
  border: 1px solid var(--vp-c-brand-1);
  font-size: 14px;
  font-weight: 500;
  line-height: 32px;
  white-space: nowrap;
  color: var(--vp-c-text-1);
}
button + button {
  border-left-width: 0;
}
button:first-child {
  border-radius: 6px 0 0 6px;
}
button:last-child {
  border-radius: 0 6px 6px 0;
}
button:hover {
  background: var(--vp-c-brand-soft);
}
button[aria-pressed="true"] {
  background: var(--vp-c-brand-1);
  font-weight: 650;
  color: var(--vp-c-bg);
}
button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
@media (max-width: 479px) {
  button {
    padding: 0 10px;
  }
}
</style>
