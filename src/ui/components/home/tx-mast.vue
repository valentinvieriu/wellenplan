<script setup lang="ts">
// A transmitter mast that stands on (x, y); its tip is 24 units up, times the scale.
defineProps<{ x: number; y: number; scale?: number }>();
</script>

<template>
  <g class="mast" :transform="`translate(${x} ${y}) scale(${scale ?? 1})`">
    <path d="M0 -24L-5 0M0 -24L5 0M-3.2 -9H3.2M-1.9 -15.5H1.9" />
    <path d="M-6.5 -30A9 9 0 0 0 -6.5 -18M6.5 -30A9 9 0 0 1 6.5 -18" />
    <circle class="dot" cy="-24" r="2.6" />
  </g>
</template>
