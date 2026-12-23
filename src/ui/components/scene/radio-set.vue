<script setup lang="ts">
// "You": the radio of the site's logo (docs/public/icon.svg), as a part of a
// larger picture. It stands on (x, y), and the tip of its rod is 26 units up
// and 8.5 to the left, times the scale.
defineProps<{ x: number; y: number; scale?: number }>();
</script>

<template>
  <g :transform="`translate(${x} ${y}) scale(${scale ?? 1}) translate(-16 -28)`">
    <path class="set-rod" d="M22 9.5L7.5 2" />
    <rect class="set-body" x="3" y="9" width="26" height="19" rx="4" />
    <circle class="set-face" cx="11" cy="18.5" r="5" />
    <path class="set-face" d="M20 15h5M20 19h5M20 23h5" />
  </g>
</template>
