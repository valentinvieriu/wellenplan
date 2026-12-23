<script setup lang="ts">
// One screenshot of a receiver's display in its frame, with optional numbered
// pins. Used by RadioScreen and RadioSteps; the parent sets the width.
import { withBase } from "vitepress";

withDefaults(
  defineProps<{
    src: string;
    alt: string;
    /** The screenshot's own size in pixels. */
    width?: number;
    height?: number;
    /** x and y are fractions of the width and the height. */
    pins?: { x: number; y: number }[];
  }>(),
  { width: 320, height: 170, pins: () => [] },
);
</script>

<template>
  <div class="frame">
    <img :src="withBase(src)" :alt="alt" :width="width" :height="height" loading="lazy" />
    <span
      v-for="(pin, i) in pins"
      :key="i"
      class="pin"
      aria-hidden="true"
      :style="{ left: `${pin.x * 100}%`, top: `${pin.y * 100}%` }"
      >{{ i + 1 }}</span
    >
  </div>
</template>

<style scoped>
.frame {
  container-type: inline-size;
  position: relative;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
  background: #000;
}
.frame img {
  display: block;
  width: 100%;
  height: auto;
  margin: 0;
  image-rendering: pixelated;
}
/* Below its own size, hard pixels would drop lines of the small text. */
@container (max-width: 319px) {
  .frame img {
    image-rendering: auto;
  }
}
/* Dark disc, white ring: readable on the screenshot in light and dark mode. */
.pin {
  position: absolute;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  margin: -11px 0 0 -11px;
  border: 2px solid #fff;
  border-radius: 50%;
  background: #111827;
  font: 700 12px/1 var(--vp-font-family-mono);
  color: #fff;
  pointer-events: none;
}
/* On a phone the picture is half as wide: smaller discs keep clear of the text. */
@media (max-width: 639px) {
  .pin {
    width: 17px;
    height: 17px;
    margin: -8.5px 0 0 -8.5px;
    border-width: 1.5px;
    font-size: 10px;
  }
}
</style>
