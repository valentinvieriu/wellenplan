<script setup lang="ts">
import { computed } from "vue";
import type { Filters } from "../helpers.ts";

const filters = defineModel<Filters>({ required: true });
defineProps<{
  total: number;
  likely: number;
  possible: number;
  /** Label of the configured region, for the "Beamed to ..." filter. */
  regionLabel: string;
  /** One row only: the language chips and the counts are left out (full view). */
  compact?: boolean;
}>();

// Language quick chips: EiBi-style language codes; edit this list for another audience.
const QUICK: { code: string; label: string }[] = [
  { code: "E", label: "English" },
  { code: "G", label: "German" },
  { code: "F", label: "French" },
  { code: "S", label: "Spanish" },
  { code: "RO", label: "Romanian" },
  { code: "M", label: "Chinese" },
  { code: "R", label: "Russian" },
  { code: "A", label: "Arabic" },
];
const LEVELS = [
  { id: "all", label: "All" },
  { id: "possible", label: "Possible+" },
  { id: "likely", label: "Likely only" },
] as const;

const langs = computed(() => new Set(filters.value.langs));
function toggleLang(code: string) {
  const s = new Set(filters.value.langs);
  if (s.has(code)) s.delete(code);
  else s.add(code);
  filters.value = { ...filters.value, langs: [...s] };
}
function patch(p: Partial<Filters>) {
  filters.value = { ...filters.value, ...p };
}
function toggleMode(m: "AM" | "FM" | "SSB") {
  filters.value = {
    ...filters.value,
    modes: { ...filters.value.modes, [m]: !filters.value.modes[m] },
  };
}
</script>

<template>
  <section class="filters" aria-label="Filters">
    <div class="row">
      <input
        class="search"
        type="search"
        placeholder="Search station, language, country"
        :value="filters.text"
        aria-label="Search"
        @input="patch({ text: ($event.target as HTMLInputElement).value })"
      />
      <div class="seg" role="group" aria-label="Minimum audibility">
        <button
          v-for="l in LEVELS"
          :key="l.id"
          :class="{ on: filters.level === l.id }"
          :aria-pressed="filters.level === l.id"
          @click="patch({ level: l.id })"
        >
          {{ l.label }}
        </button>
      </div>
      <div class="seg" role="group" aria-label="Modes">
        <button
          v-for="m in ['AM', 'FM', 'SSB'] as const"
          :key="m"
          :class="{ on: filters.modes[m] }"
          :aria-pressed="filters.modes[m]"
          @click="toggleMode(m)"
        >
          {{ m }}
        </button>
      </div>
      <label class="check" title="Broadcasts whose target area includes your region">
        <input
          type="checkbox"
          :checked="filters.beamed"
          @change="patch({ beamed: ($event.target as HTMLInputElement).checked })"
        />
        Beamed to {{ regionLabel }}
      </label>
    </div>
    <div v-if="!compact" class="row">
      <span class="lbl">Language</span>
      <button
        v-for="q in QUICK"
        :key="q.code"
        class="chip"
        :class="{ on: langs.has(q.code) }"
        :aria-pressed="langs.has(q.code)"
        @click="toggleLang(q.code)"
      >
        {{ q.label }}
      </button>
      <button v-if="filters.langs.length" class="chip clear" @click="patch({ langs: [] })">
        Clear
      </button>
      <span class="counts" aria-live="polite">
        <strong>{{ total }}</strong> broadcasts on air,
        <span class="likely"><strong>{{ likely }}</strong> likely</span>,
        <span class="possible"><strong>{{ possible }}</strong> possible</span>
      </span>
    </div>
  </section>
</template>

<style scoped>
.filters {
  display: grid;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.search {
  flex: 1 1 220px;
  min-width: 0;
  max-width: 340px;
  padding: 5px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
}
.seg {
  display: inline-flex;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  overflow: hidden;
}
.seg button {
  padding: 4px 10px;
  font-size: 12.5px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  border-right: 1px solid var(--vp-c-divider);
  cursor: pointer;
}
.seg button:last-child {
  border-right: 0;
}
.seg button.on {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-weight: 600;
}
.check {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
  cursor: pointer;
}
.lbl {
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.chip {
  padding: 2px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  font-size: 12px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  cursor: pointer;
}
.chip.on {
  background: var(--vp-c-brand-soft);
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.chip.clear {
  border-style: dashed;
}
.counts {
  margin-left: auto;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}
.counts .likely strong {
  color: var(--ex-likely);
}
.counts .possible strong {
  color: var(--ex-possible);
}
button:focus-visible,
input:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
</style>
