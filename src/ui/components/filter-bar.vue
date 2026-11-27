<script setup lang="ts">
// The filter controls of the schedule's query row. Root is display: contents,
// so every child is a flex item of ViewBar's row.
import { computed } from "vue";
import type { Filters } from "../helpers.ts";
import PopButton from "./pop-button.vue";

const filters = defineModel<Filters>({ required: true });
const props = defineProps<{
  total: number;
  likely: number;
  possible: number;
  /** Label of the configured region, for the "Beamed to ..." filter. */
  regionLabel: string;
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
const MODES = ["AM", "FM", "SSB"] as const;

const levels = computed(
  () =>
    [
      { id: "all", label: "All", n: props.total },
      { id: "possible", label: "Possible+", n: props.likely + props.possible },
      { id: "likely", label: "Likely", n: props.likely },
    ] as const,
);

const langs = computed(() => new Set(filters.value.langs));
const allModes = computed(() => MODES.every((m) => filters.value.modes[m]));
const badge = computed(
  () => filters.value.langs.length + (filters.value.beamed ? 1 : 0) + (allModes.value ? 0 : 1),
);
const langLabel = (code: string) => QUICK.find((q) => q.code === code)?.label ?? code;
const modesLabel = computed(() => {
  const on = MODES.filter((m) => filters.value.modes[m]);
  return on.length ? `${on.join(" + ")} only` : "No modes";
});

function toggleLang(code: string) {
  const s = new Set(filters.value.langs);
  if (s.has(code)) s.delete(code);
  else s.add(code);
  filters.value = { ...filters.value, langs: [...s] };
}
function patch(p: Partial<Filters>) {
  filters.value = { ...filters.value, ...p };
}
function toggleMode(m: (typeof MODES)[number]) {
  filters.value = {
    ...filters.value,
    modes: { ...filters.value.modes, [m]: !filters.value.modes[m] },
  };
}
const allOn = () => ({ AM: true, FM: true, SSB: true });
function clearFilters() {
  patch({ langs: [], beamed: false, modes: allOn() });
}
</script>

<template>
  <div class="filters">
    <input
      class="search"
      type="search"
      placeholder="Search station, language, country"
      :value="filters.text"
      aria-label="Search"
      @input="patch({ text: ($event.target as HTMLInputElement).value })"
    />
    <div class="seg level" role="group" aria-label="Minimum audibility">
      <button
        v-for="l in levels"
        :key="l.id"
        :class="{ on: filters.level === l.id }"
        :aria-pressed="filters.level === l.id"
        :aria-label="`${l.label}, ${l.n}`"
        @click="patch({ level: l.id })"
      >
        {{ l.label }} <small :class="{ lk: l.id === 'likely' }" aria-hidden="true">{{ l.n }}</small>
      </button>
    </div>

    <PopButton label="Filters" btn-class="fbtn">
      <template #trigger>
        Filters<b v-if="badge" class="badge" :aria-label="`${badge} active`">{{ badge }}</b>
      </template>
      <div class="panel">
        <div class="grp">
          <span class="lbl">Modes</span>
          <div class="seg" role="group" aria-label="Modes">
            <button
              v-for="m in MODES"
              :key="m"
              :class="{ on: filters.modes[m] }"
              :aria-pressed="filters.modes[m]"
              @click="toggleMode(m)"
            >
              {{ m }}
            </button>
          </div>
        </div>
        <label class="check" title="Broadcasts whose target area includes your region">
          <input
            type="checkbox"
            :checked="filters.beamed"
            @change="patch({ beamed: ($event.target as HTMLInputElement).checked })"
          />
          Beamed to {{ regionLabel }}
        </label>
        <div class="grp">
          <span class="lbl">Language</span>
          <div class="chips">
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
          </div>
        </div>
        <button v-if="badge" class="chip clear" @click="clearFilters">Clear filters</button>
      </div>
    </PopButton>

    <div v-if="badge" class="tokens">
      <button
        v-for="c in filters.langs"
        :key="c"
        class="tok"
        :aria-label="`Remove filter: ${langLabel(c)}`"
        @click="toggleLang(c)"
      >
        {{ langLabel(c) }} <span aria-hidden="true">&times;</span>
      </button>
      <button
        v-if="filters.beamed"
        class="tok"
        :aria-label="`Remove filter: Beamed to ${regionLabel}`"
        @click="patch({ beamed: false })"
      >
        Beamed to {{ regionLabel }} <span aria-hidden="true">&times;</span>
      </button>
      <button
        v-if="!allModes"
        class="tok"
        :aria-label="`Remove filter: ${modesLabel}`"
        @click="patch({ modes: allOn() })"
      >
        {{ modesLabel }} <span aria-hidden="true">&times;</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.filters,
.tokens {
  display: contents;
}
.search {
  flex: 1 1 220px;
  min-width: 120px;
  max-width: 360px;
  height: 30px;
  box-sizing: border-box;
  padding: 0 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
}
.seg {
  display: inline-flex;
  height: 30px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  overflow: hidden;
}
.seg button {
  padding: 0 10px;
  font-size: 12.5px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  border-right: 1px solid var(--vp-c-divider);
  white-space: nowrap;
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
.seg small {
  margin-left: 3px;
  font: 500 11px var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  opacity: 0.85;
}
.seg small.lk {
  color: var(--ex-likely);
  opacity: 1;
}
:deep(.fbtn) {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  height: 30px;
  padding: 0 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-size: 12.5px;
  color: var(--vp-c-text-1);
  white-space: nowrap;
  cursor: pointer;
}
.badge {
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  box-sizing: border-box;
  border-radius: 8px;
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
  font: 700 11px/16px var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  text-align: center;
}
.panel {
  display: grid;
  gap: 12px;
  min-width: 240px;
}
.grp {
  display: grid;
  gap: 6px;
  justify-items: start;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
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
  justify-self: start;
  border-style: dashed;
}
.tok {
  display: inline-flex;
  gap: 4px;
  align-items: center;
  height: 24px;
  padding: 0 8px;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  font-size: 12px;
  color: var(--vp-c-brand-1);
  white-space: nowrap;
  cursor: pointer;
}
button:focus-visible,
input:focus-visible,
:deep(.fbtn:focus-visible) {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}

@media (max-width: 720px) {
  .level {
    order: 2;
  }
  .search {
    order: 4;
    flex: 1 1 80px;
    min-width: 0;
    max-width: none;
    height: 36px;
  }
  .seg {
    height: 36px;
  }
  .level small {
    display: none;
  }
  .seg button {
    padding: 0 12px;
  }
  /* the Filters PopButton is the only other item; keep it after the search */
  .filters :deep(.pop) {
    order: 5;
  }
  :deep(.fbtn) {
    height: 36px;
  }
  .tokens {
    order: 6;
    flex: 1 1 100%;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
}
</style>
