<script setup lang="ts">
// A receiver's band-menu preset as a small outlined tag, e.g. "SW2".
defineProps<{ label: string }>();
</script>

<template>
  <span class="ptag" :title="`Radio band ${label}`" :aria-label="`Radio band ${label}`">{{
    label
  }}</span>
</template>

<style scoped>
.ptag {
  display: inline-block;
  padding: 0 5px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  font: 600 11px/16px var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  color: var(--vp-c-text-2);
  white-space: nowrap;
  vertical-align: baseline;
}
</style>
