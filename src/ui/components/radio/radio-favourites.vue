<script setup lang="ts">
// "My list" (the Planner's favourites) as a panel beside one of the radio's
// lists: each favourite can be added to that list with a button, or dragged
// onto a row of it.
import { computed } from "vue";
import { withBase } from "vitepress";
import type { ListItem, Mode } from "../../../domain/types.ts";
import type { StationInfo } from "../../../app/station-info.ts";
import { FAVOURITE_DRAG } from "./drag.ts";

const props = defineProps<{
  favourites: readonly ListItem[];
  info: (at: { khz: number; mode: Mode }, now: Date) => StationInfo;
  now: Date;
  /** What the button says, e.g. "Add". */
  action: string;
  /**
   * Where a favourite stands in the list beside the panel: `done` (already in
   * it, e.g. "Slot 12") or `blocked` (cannot go in, with the reason).
   */
  state: (item: ListItem) => { done?: string; blocked?: string };
}>();
const emit = defineEmits<{ add: [ListItem] }>();

const rows = computed(() =>
  props.favourites
    .toSorted((a, b) => a.khz - b.khz)
    .map((item) => ({
      item,
      frequency:
        item.mode === "FM" ? `${(item.khz / 1000).toFixed(2)} MHz` : `${Math.round(item.khz)} kHz`,
      summary: props.info({ khz: item.khz, mode: item.mode }, props.now).summary,
      ...props.state(item),
    })),
);

function drag(event: DragEvent, item: ListItem) {
  event.dataTransfer?.setData(FAVOURITE_DRAG, item.key);
  event.dataTransfer?.setData("text/plain", item.label);
  if (event.dataTransfer) event.dataTransfer.effectAllowed = "copy";
}
</script>

<template>
  <aside class="favourites" aria-labelledby="radio-favourites">
    <h2 id="radio-favourites">My list</h2>
    <p v-if="!favourites.length" class="hint">
      Nothing in it yet. Open a broadcast in the
      <a :href="withBase('/tools/planner')">Planner</a> and press "Add to my list".
    </p>
    <template v-else>
      <p class="hint">
        Your favourites from the <a :href="withBase('/tools/planner')">Planner</a>. Press the
        button, or drag one onto a row.
      </p>
      <ul>
        <li
          v-for="row in rows"
          :key="row.item.key"
          :class="{ done: !!row.done, blocked: !!row.blocked }"
          :draggable="!row.blocked"
          @dragstart="drag($event, row.item)"
        >
          <span class="frequency">{{ row.frequency }}</span>
          <span class="what">
            <b>{{ row.item.label }}</b>
            <small v-if="row.blocked">{{ row.blocked }}</small>
            <small v-else-if="row.summary">{{ row.summary }}</small>
          </span>
          <span v-if="row.done" class="tag">{{ row.done }}</span>
          <button
            v-else
            :disabled="!!row.blocked"
            :title="row.blocked"
            @click="emit('add', row.item)"
          >
            {{ action }}
          </button>
        </li>
      </ul>
    </template>
  </aside>
</template>

<style scoped>
.favourites {
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  min-width: 0;
}
ul {
  display: grid;
  gap: 4px;
  max-height: 520px;
  margin: 8px 0 0;
  padding: 0;
  overflow: auto;
  list-style: none;
}
li {
  display: grid;
  grid-template-columns: 78px 1fr auto;
  align-items: center;
  gap: 8px;
  padding: 5px 8px;
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  cursor: grab;
}
li.blocked {
  cursor: default;
  opacity: 0.6;
}
.frequency {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.what {
  display: grid;
  min-width: 0;
}
.what b {
  overflow: hidden;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.what small {
  overflow: hidden;
  color: var(--vp-c-text-3);
  font-size: 11.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
