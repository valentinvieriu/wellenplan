<script setup lang="ts">
// A window over the planner: the browser's own dialog, which keeps the focus
// inside, closes on Escape and gives the focus back.
import { onMounted, ref } from "vue";

defineProps<{ title: string }>();
const emit = defineEmits<{ close: [] }>();
const el = ref<HTMLDialogElement>();
onMounted(() => el.value?.showModal());

/** A click on the backdrop lands on the dialog element itself. */
function onClick(e: MouseEvent) {
  if (e.target !== el.value) return;
  const box = el.value!.getBoundingClientRect();
  const inside =
    e.clientX >= box.left &&
    e.clientX <= box.right &&
    e.clientY >= box.top &&
    e.clientY <= box.bottom;
  if (!inside) el.value!.close();
}
</script>

<template>
  <dialog ref="el" class="pl-dialog" :aria-label="title" @close="emit('close')" @click="onClick">
    <header>
      <h2>{{ title }}</h2>
      <button type="button" class="pl-btn quiet square" aria-label="Close" @click="el?.close()">
        <span aria-hidden="true">&times;</span>
      </button>
    </header>
    <div class="body"><slot /></div>
    <footer>
      <slot name="footer"><span /></slot>
      <button type="button" class="pl-btn primary" @click="el?.close()">Done</button>
    </footer>
  </dialog>
</template>
