<script setup lang="ts">
// Adds a station to My list, or takes it off again.
defineProps<{ on: boolean; name: string }>();
</script>

<template>
  <button
    type="button"
    class="star"
    :aria-pressed="on"
    :aria-label="`${name}: in my list`"
    :title="on ? 'In my list. Click to remove' : 'Add to my list'"
  >
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M8 1.6l1.95 4.1 4.45.6-3.25 3.1.8 4.45L8 11.7l-3.95 2.15.8-4.45L1.6 6.3l4.45-.6z"
        :fill="on ? 'currentColor' : 'none'"
        stroke="currentColor"
        stroke-width="1.3"
        stroke-linejoin="round"
      />
    </svg>
  </button>
</template>

<style scoped>
.star {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 5px;
  color: var(--vp-c-text-3);
  cursor: pointer;
}
.star:hover {
  background: var(--soft);
}
.star[aria-pressed="true"] {
  color: var(--vp-c-brand-1);
}
</style>
