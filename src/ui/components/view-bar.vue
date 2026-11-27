<script setup lang="ts">
// The schedule's query row: which view, which frequency, and (slotted) the filters.
import { ref, watch } from "vue";

export type ScheduleView = "freq" | "now";

const props = defineProps<{
  view: ScheduleView;
  /** The tuned frequency in kHz (FM included), shown in the box. */
  tunedKhz?: number;
}>();
const emit = defineEmits<{
  "update:view": [ScheduleView];
  /** A frequency in kHz (FM included), or undefined to clear. */
  tune: [number | undefined];
}>();

const VIEWS: { id: ScheduleView; label: string; short: string }[] = [
  { id: "freq", label: "By frequency", short: "Frequency" },
  { id: "now", label: "On air now", short: "On air" },
];
// "Tune to": kHz, or MHz for FM (87.5 to 108).
const text = ref("");
const fmtTuned = (khz: number) => (khz >= 87500 ? (khz / 1000).toFixed(1) : String(khz));
watch(
  () => props.tunedKhz,
  (k) => {
    if (k === undefined) text.value = "";
    else if (parse(text.value) !== k) text.value = fmtTuned(k);
  },
  { immediate: true },
);
function parse(v: string): number | undefined {
  const n = Number.parseFloat(v.replace(",", "."));
  if (!Number.isFinite(n) || n <= 0) return undefined;
  return n >= 87.5 && n <= 108 ? Math.round(n * 1000) : n;
}
let timer: ReturnType<typeof setTimeout> | undefined;
function onInput() {
  clearTimeout(timer);
  timer = setTimeout(() => emit("tune", parse(text.value)), 500);
}
function onEnter() {
  clearTimeout(timer);
  emit("tune", parse(text.value));
}
</script>

<template>
  <div class="vbar">
    <div class="seg view" role="group" aria-label="View">
      <button
        v-for="v in VIEWS"
        :key="v.id"
        :class="{ on: view === v.id }"
        :aria-pressed="view === v.id"
        :aria-label="v.label"
        @click="emit('update:view', v.id)"
      >
        <span class="long" aria-hidden="true">{{ v.label }}</span>
        <span class="short" aria-hidden="true">{{ v.short }}</span>
      </button>
    </div>

    <label class="jump" title="The number on your radio's display. FM in MHz.">
      <span class="tl">Tune to</span>
      <input
        v-model="text"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        placeholder="6160"
        aria-label="Tune to, kHz"
        @input="onInput"
        @keydown.enter="onEnter"
      />
      <span>kHz</span>
    </label>

    <slot />
  </div>
</template>

<style scoped>
.vbar {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  padding: 6px 12px;
  background: var(--vp-c-bg-soft);
  border-bottom: 1px solid var(--vp-c-divider);
}
.seg {
  display: inline-flex;
  height: 30px;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 6px;
  overflow: hidden;
}
.seg button {
  padding: 0 13px;
  border: 0;
  border-right: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-bg);
  font-size: 13px;
  color: var(--vp-c-text-2);
  white-space: nowrap;
  cursor: pointer;
}
.seg button:last-child {
  border-right: 0;
}
.seg button.on {
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
  font-weight: 600;
}
.short {
  display: none;
}
.jump {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
  white-space: nowrap;
}
.jump input {
  width: 80px;
  height: 30px;
  box-sizing: border-box;
  padding: 0 8px;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font: 700 14px/1.3 var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
}
.jump input::placeholder {
  font-weight: 500;
  color: var(--vp-c-text-3);
}
button:focus-visible,
input:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}

@media (max-width: 720px) {
  /* line 1: view toggle + level control; line 2: Tune box + search + Filters */
  .seg {
    height: 36px;
  }
  .long {
    display: none;
  }
  .short {
    display: inline;
  }
  .seg button {
    padding: 0 12px;
  }
  .view {
    order: 1;
  }
  /* forced line break after the level control (order 2) */
  .vbar::after {
    content: "";
    order: 2;
    flex: 1 1 100%;
    height: 0;
    margin-top: -8px;
  }
  .jump {
    order: 3;
  }
  .tl {
    display: none;
  }
  .jump input {
    height: 36px;
    width: 72px;
  }
}
</style>
