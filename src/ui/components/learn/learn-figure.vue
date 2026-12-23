<script setup lang="ts">
// The frame of every figure in a lesson: the answer and a switch on top, the
// picture on a rounded stage, more controls below it, and a caption in the
// type of the pages' drawings. `stage` is the stage's class: "room" (a soft
// panel), "display" (the receiver's black) or "sky day" / "sky dusk" /
// "sky night"; empty for a picture that brings its own.
import { onBeforeUnmount, onUpdated, ref } from "vue";
import "../scene/sky.css";
import "./learn.css";

defineProps<{
  stage?: string;
  caption?: string;
  /** The switch above the answer, for answers too long to stand beside it. */
  stacked?: boolean;
}>();

// A slider changes the answer with every key: a screen reader gets it once,
// when the reader has stopped, and never on loading.
const answer = ref<HTMLElement>();
const spoken = ref("");
let timer: ReturnType<typeof setTimeout> | undefined;
onUpdated(() => {
  clearTimeout(timer);
  timer = setTimeout(() => (spoken.value = answer.value?.textContent?.trim() ?? ""), 700);
});
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <figure class="learn learn-figure">
    <div v-if="$slots.answer || $slots.switch" class="top" :class="{ stacked }">
      <div ref="answer"><slot name="answer" /></div>
      <slot name="switch" />
    </div>
    <p class="visually-hidden" aria-live="polite">{{ spoken }}</p>
    <div class="stage" :class="stage"><slot /></div>
    <div v-if="$slots.controls" class="controls"><slot name="controls" /></div>
    <figcaption v-if="caption || $slots.caption">
      <slot name="caption">{{ caption }}</slot>
    </figcaption>
  </figure>
</template>

<style scoped>
.learn-figure {
  margin: 28px 0 32px;
}
.top {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 24px;
  align-items: center;
  justify-content: space-between;
  min-height: 36px;
  margin-bottom: 14px;
}
/* The switch asks, the answer under it stands next to the picture. */
.top.stacked {
  flex-direction: column-reverse;
  align-items: flex-start;
}
@media (max-width: 639px) {
  .top {
    flex-direction: column-reverse;
    align-items: flex-start;
  }
}
.stage {
  overflow: hidden;
  border-radius: 12px;
}
.stage :deep(> svg) {
  display: block;
  width: 100%;
  height: auto;
}
.controls {
  margin-top: 14px;
}
</style>
