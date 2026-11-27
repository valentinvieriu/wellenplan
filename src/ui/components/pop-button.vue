<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";

const open = defineModel<boolean>("open", { default: false });
withDefaults(
  defineProps<{
    /** Accessible name of the panel. */
    label: string;
    /** Edge of the trigger the panel lines up with. */
    align?: "left" | "right";
    /** Extra class(es) for the trigger button. */
    btnClass?: string;
  }>(),
  { align: "left", btnClass: undefined },
);

const root = ref<HTMLElement>();
const trigger = ref<HTMLButtonElement>();

function onPointerDown(e: PointerEvent) {
  if (root.value && !root.value.contains(e.target as Node)) open.value = false;
}
function onKeyDown(e: KeyboardEvent) {
  if (e.key !== "Escape") return;
  e.stopPropagation();
  open.value = false;
  trigger.value?.focus();
}
function detach() {
  document.removeEventListener("pointerdown", onPointerDown);
  document.removeEventListener("keydown", onKeyDown, true);
}
watch(
  open,
  (o) => {
    detach();
    if (!o) return;
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown, true);
  },
  { immediate: true, flush: "post" },
);
onBeforeUnmount(detach);

function close() {
  open.value = false;
}
</script>

<template>
  <span ref="root" class="pop">
    <button
      ref="trigger"
      type="button"
      class="pop-btn"
      :class="btnClass"
      :aria-expanded="open"
      aria-haspopup="dialog"
      @click="open = !open"
    >
      <slot name="trigger" />
    </button>
    <div
      v-if="open"
      class="pop-panel"
      :class="align === 'right' ? 'right' : 'left'"
      role="dialog"
      :aria-label="label"
    >
      <slot :close="close" />
    </div>
  </span>
</template>

<style scoped>
.pop {
  position: relative;
  display: inline-flex;
  min-width: 0;
}
.pop-btn {
  font: inherit;
  color: inherit;
  cursor: pointer;
  min-width: 0;
}
.pop-btn:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
.pop-panel {
  position: absolute;
  top: calc(100% + 6px);
  z-index: 45;
  display: grid;
  gap: 8px;
  padding: 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
  min-width: 220px;
  max-width: min(420px, calc(100vw - 24px));
  font-size: 12.5px;
}
.pop-panel.left {
  left: 0;
}
.pop-panel.right {
  right: 0;
}
@media (max-width: 720px) {
  .pop-panel {
    position: fixed;
    left: 8px;
    right: 8px;
    top: auto;
    bottom: calc(8px + env(safe-area-inset-bottom, 0px));
    max-width: none;
    max-height: 70vh;
    overflow: auto;
    z-index: 120;
  }
}
</style>
