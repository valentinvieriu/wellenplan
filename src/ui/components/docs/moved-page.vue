<script setup lang="ts">
// An old address that forwards itself: GitHub Pages has no redirects. `anchors`
// sends single sections of the old page to where they are now.
import { computed, onMounted, ref } from "vue";
import { withBase } from "vitepress";

const props = defineProps<{ to: string; title: string; anchors?: Record<string, string> }>();
const hash = ref("");
const target = computed(() => props.anchors?.[hash.value] ?? props.to);
onMounted(() => {
  hash.value = location.hash.slice(1);
  location.replace(withBase(target.value));
});
</script>

<template>
  <p>It is now <a :href="withBase(target)">{{ title }}</a>.</p>
</template>
