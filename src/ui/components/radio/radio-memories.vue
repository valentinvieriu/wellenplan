<script setup lang="ts">
// The Memories tab: the radio's numbered memory slots. The radio stores only a
// frequency and a mode per slot; each row adds what our own data knows about
// that frequency, so it reads like a station. The listener adds favourites,
// moves, removes, then syncs the draft back.
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import type { ListItem, Mode } from "../../../domain/types.ts";
import type { MemoryEntry } from "../../../ports/index.ts";
import type { StationInfo } from "../../../app/station-info.ts";
import {
  compactMemories,
  firstFreeSlot,
  moveMemory,
  placeMemory,
  removeMemory,
  slotOf,
} from "../../../app/radio-edit.ts";
import { downloadText } from "../../helpers.ts";
import type { RadioDocs } from "../../composables/use-radio-docs.ts";
import type { RadioSession } from "../../composables/use-radio.ts";
import RadioFavourites from "./radio-favourites.vue";
import RadioSyncBar from "./radio-sync-bar.vue";
import { FAVOURITE_DRAG, ROW_DRAG } from "./drag.ts";

const props = defineProps<{
  radio: RadioSession;
  docs: RadioDocs;
  favourites: readonly ListItem[];
  info: (at: { khz: number; mode: Mode }, now: Date) => StationInfo;
  now: Date;
}>();

const bank = computed(() => props.radio.link!.memories!);
const list = computed(() => props.docs.memories);
const read = computed(() => !!list.value.readAt);
const draft = computed(() => list.value.draft);
const slots = computed(() => bank.value.slots);
const pending = computed(() => bank.value.write(draft.value, list.value.base ?? []));
const blocked = computed(() => pending.value.problems[0]);

const pad = (n: number) => String(n).padStart(2, "0");
const frequency = (at: { khz: number; mode: Mode }) =>
  at.mode === "FM"
    ? { value: (at.khz / 1000).toFixed(2), unit: "MHz" }
    : { value: String(Math.round(at.khz)), unit: "kHz" };
const spoken = (at: { khz: number; mode: Mode }) => {
  const f = frequency(at);
  return `${f.value} ${f.unit} ${at.mode}`;
};
const rawText = (raw?: Readonly<Record<string, number>>) =>
  Object.entries(raw ?? {})
    .map(([key, value]) => `${key} ${value}`)
    .join(", ");

/** "1–10, 14 and 20", shortened when there are many runs. */
function slotRanges(numbers: readonly number[]): string {
  const sorted = [...new Set(numbers)].toSorted((a, b) => a - b);
  const runs: string[] = [];
  for (let i = 0; i < sorted.length;) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    runs.push(i === j ? `${sorted[i]}` : `${sorted[i]}–${sorted[j]}`);
    i = j + 1;
  }
  if (runs.length > 6) return `${runs.slice(0, 5).join(", ")} and ${runs.length - 5} more`;
  return runs.length > 1 ? `${runs.slice(0, -1).join(", ")} and ${runs.at(-1)}` : (runs[0] ?? "");
}

// ---- the start file

const startSlots = computed(() => (props.docs.startMemories ?? []).map((e) => e.slot));
const startSet = computed(() => new Set(startSlots.value));
const confirming = ref(false);
function removeStart() {
  if (!confirming.value) {
    confirming.value = true;
    return;
  }
  confirming.value = false;
  void props.docs.removeStartFile();
}

// ---- rows

type Change = "added" | "changed" | "removed";
interface EntryRow {
  kind: "entry";
  slot: number;
  entry: MemoryEntry;
  info: StationInfo;
  name?: string;
  tags: string[];
  onAir: boolean;
  change?: Change;
  /** What the radio holds in this slot now, for a changed entry. */
  was?: MemoryEntry;
  problem?: string;
}
interface GhostRow {
  kind: "ghost";
  slot: number;
  was: MemoryEntry;
  name?: string;
}
interface FreeRow {
  kind: "free";
  slot: number;
}
type Row = EntryRow | GhostRow | FreeRow;

const infoOf = (at: MemoryEntry) => props.info({ khz: at.khz, mode: at.mode }, props.now);
const nameOf = (at: MemoryEntry, info: StationInfo) =>
  props.docs.names.nameOf(at) ?? info.name ?? undefined;

const rows = computed<Row[]>(() => {
  const bySlot = new Map(draft.value.map((e) => [e.slot, e]));
  const before = new Map((list.value.base ?? []).map((e) => [e.slot, e]));
  const changes = list.value.changes;
  const out: Row[] = [];
  for (let slot = 1; slot <= slots.value; slot++) {
    const entry = bySlot.get(slot);
    const was = before.get(slot);
    if (entry) {
      const info = infoOf(entry);
      const change = changes.get(slot);
      out.push({
        kind: "entry",
        slot,
        entry,
        info,
        name: nameOf(entry, info),
        tags: [...new Set([entry.mode, info.band, info.preset].filter((t) => !!t))] as string[],
        onAir: info.broadcasts.some((b) => b.onAir),
        change,
        was: change === "changed" ? was : undefined,
        problem: bank.value.problem?.(entry),
      });
    } else if (was) out.push({ kind: "ghost", slot, was, name: nameOf(was, infoOf(was)) });
    else out.push({ kind: "free", slot });
  }
  return out;
});
const showFree = ref(true);
const shown = computed(() =>
  showFree.value ? rows.value : rows.value.filter((r) => r.kind !== "free"),
);
const used = computed(() => draft.value.length);
const freeSlot = computed(() => firstFreeSlot(draft.value, slots.value));
const occupied = (slot: number) => draft.value.some((e) => e.slot === slot);
const compact = computed(() => draft.value.every((e, i) => e.slot === i + 1));
const ascending = computed(() =>
  draft.value.every((e, i, all) => i === 0 || all[i - 1].khz <= e.khz),
);

// ---- editing

const message = ref("");
const open = ref<number>();
const moveTarget = ref<number>();
const slotList = ref<HTMLElement>();
const fresh = ref<number>();
let freshTimer: ReturnType<typeof setTimeout> | undefined;

function edit(entries: readonly MemoryEntry[]) {
  message.value = "";
  list.value.edit(entries);
}
function toggle(slot: number) {
  open.value = open.value === slot ? undefined : slot;
  moveTarget.value = slot;
}
/** Focuses a control in a row after the list has changed (keyboard use). */
function focusRow(slot: number, selector: string) {
  void nextTick(() => {
    const row = slotList.value?.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
    const target =
      row?.querySelector<HTMLElement>(`${selector}:not(:disabled)`) ??
      row?.querySelector<HTMLElement>("button:not(:disabled)");
    target?.focus();
  });
}
/** Shows where an entry landed: scrolls it into view and lights it up for a moment. */
function reveal(slot: number) {
  fresh.value = slot;
  clearTimeout(freshTimer);
  freshTimer = setTimeout(() => (fresh.value = undefined), 1600);
  void nextTick(() =>
    slotList.value
      ?.querySelector(`[data-slot="${slot}"]`)
      ?.scrollIntoView({ block: "nearest", behavior: "auto" }),
  );
}

/**
 * Moves the entry in `from` to `to`. Onto an occupied slot it moves like a
 * dragged row: what lies between shifts by one. Onto a free slot it just goes
 * there, and the others stay.
 */
function moveTo(from: number, to: number, focus?: string) {
  if (!read.value || from === to || to < 1 || to > slots.value || !occupied(from)) return;
  const shifting = occupied(to);
  edit(
    shifting
      ? moveMemory(draft.value, from, to)
      : draft.value.map((e) => (e.slot === from ? { ...e, slot: to } : e)),
  );
  // The open row follows its entry.
  const o = open.value;
  if (o === from) open.value = to;
  else if (o !== undefined && shifting) {
    if (from < to && o > from && o <= to) open.value = o - 1;
    else if (from > to && o >= to && o < from) open.value = o + 1;
  }
  if (open.value === to) moveTarget.value = to;
  if (focus) focusRow(to, focus);
  else reveal(to);
}
function remove(slot: number) {
  if (!read.value) return;
  edit(removeMemory(draft.value, slot));
  if (open.value === slot) open.value = undefined;
  focusRow(slot, "button.undo");
}
function undo(row: GhostRow) {
  if (!read.value || occupied(row.slot)) return;
  edit(placeMemory(draft.value, row.was, row.slot));
  focusRow(row.slot, "button.remove");
}
function closeGaps() {
  open.value = undefined;
  edit(compactMemories(draft.value));
}
function sortByFrequency() {
  const numbers = draft.value.map((e) => e.slot).toSorted((a, b) => a - b);
  const byKhz = draft.value.toSorted((a, b) => a.khz - b.khz || a.mode.localeCompare(b.mode));
  open.value = undefined;
  edit(byKhz.map((e, i) => ({ ...e, slot: numbers[i] })));
}

/** The free slot an insert at `at` takes: the first one after it, else the nearest one before. */
function insertFrom(at: number): number | undefined {
  const after = firstFreeSlot(draft.value, slots.value, at);
  if (after !== undefined) return after;
  for (let slot = at - 1; slot >= 1; slot--) if (!occupied(slot)) return slot;
  return undefined;
}

/** Puts a frequency into a slot: the first free one, or `at` (inserted there when it is taken). */
function place(at: { khz: number; mode: Mode }, target?: number): number | undefined {
  const fields = { khz: Math.round(at.khz), mode: at.mode };
  const problem = bank.value.problem?.(fields);
  if (problem) {
    message.value = problem;
    return undefined;
  }
  if (target === undefined || !occupied(target)) {
    const slot = target ?? freeSlot.value;
    if (slot === undefined) {
      message.value = "All slots are taken.";
      return undefined;
    }
    edit(placeMemory(draft.value, fields, slot));
    return slot;
  }
  const free = insertFrom(target);
  if (free === undefined) {
    message.value = "All slots are taken.";
    return undefined;
  }
  edit(moveMemory(placeMemory(draft.value, fields, free), free, target));
  return target;
}

function addFavourite(item: ListItem, target?: number) {
  if (!read.value) return;
  const existing = slotOf(draft.value, item);
  if (existing !== undefined) {
    if (target !== undefined) moveTo(existing, target);
    return;
  }
  const slot = place(item, target);
  if (slot === undefined) return;
  if (item.label && !props.docs.names.nameOf(item)) props.docs.names.setName(item, item.label);
  reveal(slot);
}
function favouriteState(item: ListItem): { done?: string; blocked?: string } {
  if (!read.value) return { blocked: "Read the memories from the radio first." };
  const at = slotOf(draft.value, item);
  if (at !== undefined) return { done: `Slot ${pad(at)}` };
  const problem = bank.value.problem?.(item);
  if (problem) return { blocked: problem };
  if (freeSlot.value === undefined) return { blocked: "All slots are taken." };
  return {};
}

// ---- the form

const modes = computed(() => [
  ...new Set(props.radio.receiver.capabilities.ranges.flatMap((r) => r.modes)),
]);
const addValue = ref("");
const addMode = ref<Mode>(modes.value.includes("AM") ? "AM" : (modes.value[0] ?? "AM"));
const addName = ref("");
const addKhz = computed(() => {
  const value = Number(addValue.value.trim().replace(",", "."));
  if (!addValue.value.trim() || !Number.isFinite(value) || value <= 0) return undefined;
  return Math.round(addMode.value === "FM" ? value * 1000 : value);
});
const addProblem = computed(() => {
  if (addKhz.value === undefined) return undefined;
  const problem = bank.value.problem?.({ khz: addKhz.value, mode: addMode.value });
  if (problem) return problem;
  if (freeSlot.value === undefined) return "All slots are taken.";
  return undefined;
});
function submitAdd() {
  if (!read.value || addKhz.value === undefined || addProblem.value) return;
  const at = { khz: addKhz.value, mode: addMode.value };
  const slot = place(at);
  if (slot === undefined) return;
  if (addName.value.trim()) props.docs.names.setName(at, addName.value);
  addValue.value = "";
  addName.value = "";
  reveal(slot);
}

// ---- drag and drop

const dragFrom = ref<number>();
/** The favourite being dragged from the panel, read when the drag starts. */
const dragKey = ref<string>();
const over = ref<{ slot: number; kind: "row" | "favourite" }>();

function startRow(event: DragEvent, slot: number) {
  if (!read.value || !event.dataTransfer) return;
  dragFrom.value = slot;
  event.dataTransfer.setData(ROW_DRAG, String(slot));
  event.dataTransfer.setData("text/plain", `Slot ${pad(slot)}`);
  event.dataTransfer.effectAllowed = "move";
  const row = (event.target as HTMLElement).closest("li");
  if (row) event.dataTransfer.setDragImage(row, 24, 20);
}
function endDrag() {
  dragFrom.value = undefined;
  dragKey.value = undefined;
  over.value = undefined;
}
const watchStart = (event: DragEvent) => {
  const key = event.dataTransfer?.getData(FAVOURITE_DRAG);
  if (key) dragKey.value = key;
};
onMounted(() => {
  document.addEventListener("dragstart", watchStart);
  document.addEventListener("dragend", endDrag);
  document.addEventListener("drop", endDrag);
});
onBeforeUnmount(() => {
  document.removeEventListener("dragstart", watchStart);
  document.removeEventListener("dragend", endDrag);
  document.removeEventListener("drop", endDrag);
  clearTimeout(freshTimer);
});

function dragKind(event: DragEvent): "row" | "favourite" | undefined {
  const types = event.dataTransfer?.types ?? [];
  if (types.includes(ROW_DRAG) && dragFrom.value !== undefined) return "row";
  if (types.includes(FAVOURITE_DRAG)) return "favourite";
  return undefined;
}
function onOver(event: DragEvent, slot: number) {
  const kind = read.value ? dragKind(event) : undefined;
  if (!kind || !event.dataTransfer) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = kind === "row" ? "move" : "copy";
  if (over.value?.slot !== slot || over.value.kind !== kind) over.value = { slot, kind };
}
function onLeave(event: DragEvent, slot: number) {
  const into = event.relatedTarget as Node | null;
  if ((event.currentTarget as HTMLElement).contains(into)) return;
  if (over.value?.slot === slot) over.value = undefined;
}
function onDrop(event: DragEvent, slot: number) {
  const kind = dragKind(event);
  if (!kind || !read.value) return;
  event.preventDefault();
  if (kind === "row") {
    const from = Number(event.dataTransfer?.getData(ROW_DRAG) || dragFrom.value);
    if (Number.isInteger(from)) moveTo(from, slot);
  } else {
    const key = event.dataTransfer?.getData(FAVOURITE_DRAG) || dragKey.value;
    const item = props.favourites.find((f) => f.key === key);
    if (item) addFavourite(item, slot);
  }
  endDrag();
}

/** The drop indicator on a row: where the dragged entry would land. */
function dropHint(row: Row): { place: string; text: string } | undefined {
  const target = over.value;
  if (!target || target.slot !== row.slot) return undefined;
  const taken = row.kind === "entry";
  let from: number | undefined;
  if (target.kind === "row") from = dragFrom.value;
  else {
    const item = props.favourites.find((f) => f.key === dragKey.value);
    from = item ? slotOf(draft.value, item) : undefined;
    if (from === undefined) {
      if (!taken) return { place: "on", text: `Put in slot ${pad(row.slot)}` };
      from = insertFrom(row.slot);
      if (from === undefined) return { place: "no", text: "All slots are taken" };
      return { place: from < row.slot ? "after" : "before", text: `Insert at ${pad(row.slot)}` };
    }
  }
  if (from === undefined || from === row.slot) return undefined;
  if (!taken) return { place: "on", text: `Move to slot ${pad(row.slot)}` };
  return { place: from < row.slot ? "after" : "before", text: `Move to ${pad(row.slot)}` };
}

// ---- the sync bar

function download() {
  const file = bank.value.write(draft.value, []);
  downloadText(file.filename, file.text);
}
</script>

<template>
  <div class="memories">
    <RadioSyncBar
      what="memories"
      :read-at="list.readAt"
      :changes="list.changes.size"
      :connected="radio.connected"
      :locked="radio.locked"
      :blocked="blocked"
      :previous="!!list.previous"
      :filename="pending.filename"
      @read="docs.readMemories()"
      @sync="docs.syncMemories()"
      @discard="docs.memories.discard()"
      @download="download"
      @restore="list.restorePrevious"
    />
    <p v-if="read && list.dirty && !blocked && pending.warnings.length" class="hint plan">
      {{ pending.warnings.join(" ") }}
    </p>

    <div v-if="startSlots.length && bank.startFile" class="warn start" role="note">
      <p>
        The file <code>{{ bank.startFile.name }}</code> on the radio's drive writes
        {{
          startSlots.length === 1
            ? `slot ${slotRanges(startSlots)}`
            : `${startSlots.length} slots (${slotRanges(startSlots)})`
        }}
        again every time the radio starts. A sync into
        {{ startSlots.length === 1 ? "that slot" : "those slots" }} is undone at the next start.
        Your changes there are marked "undone at start".
      </p>
      <div class="confirm">
        <template v-if="!confirming">
          <button :disabled="radio.locked" @click="removeStart">
            Remove {{ bank.startFile.name }} from the radio
          </button>
        </template>
        <template v-else>
          <span>Delete {{ bank.startFile.name }}? The memories stay as they are.</span>
          <button class="primary" :disabled="radio.locked" @click="removeStart">
            Yes, remove it
          </button>
          <button @click="confirming = false">Cancel</button>
        </template>
      </div>
    </div>

    <div class="layout">
      <section class="bank" aria-labelledby="radio-memories-title">
        <div class="head">
          <h2 id="radio-memories-title">Memories</h2>
          <span v-if="read" class="count"><b>{{ used }}</b> of {{ slots }} slots used</span>
          <span v-else class="count">{{ slots }} slots</span>
          <div class="tools">
            <button :disabled="!read || compact" @click="closeGaps">Close gaps</button>
            <button :disabled="!read || ascending || used < 2" @click="sortByFrequency">
              Sort by frequency
            </button>
            <label class="toggle">
              <input v-model="showFree" type="checkbox" :disabled="!read" />
              Show free slots
            </label>
          </div>
        </div>
        <p v-if="message" class="warn" role="status">{{ message }}</p>

        <div v-if="!read" class="box empty">
          <p>
            Read the memories from the radio first. A sync sends only the slots that differ from
            what the radio holds, so the page needs to know that before you edit.
          </p>
        </div>
        <template v-else>
          <p class="hint lead">
            Drag a row by its handle, or a favourite from your list, onto a slot. On a taken slot
            the rows in between shift by one.
          </p>
          <ol ref="slotList" class="slots" aria-label="Memory slots">
            <template v-for="row in shown" :key="row.slot">
              <li
                v-if="row.kind === 'entry'"
                class="slot entry"
                :class="[
                  row.change,
                  dropHint(row) && `drop-${dropHint(row)!.place}`,
                  {
                    open: open === row.slot,
                    fresh: fresh === row.slot,
                    lifted: dragFrom === row.slot,
                  },
                ]"
                :data-slot="row.slot"
                :data-drop="dropHint(row)?.text"
                @dragover="onOver($event, row.slot)"
                @dragleave="onLeave($event, row.slot)"
                @drop="onDrop($event, row.slot)"
              >
                <span
                  class="grip"
                  draggable="true"
                  title="Drag to another slot"
                  aria-hidden="true"
                  @dragstart="startRow($event, row.slot)"
                  @dragend="endDrag"
                >
                  <svg viewBox="0 0 10 16" width="10" height="16">
                    <circle cx="2.5" cy="3" r="1.3" />
                    <circle cx="7.5" cy="3" r="1.3" />
                    <circle cx="2.5" cy="8" r="1.3" />
                    <circle cx="7.5" cy="8" r="1.3" />
                    <circle cx="2.5" cy="13" r="1.3" />
                    <circle cx="7.5" cy="13" r="1.3" />
                  </svg>
                </span>
                <span class="num">{{ pad(row.slot) }}</span>
                <span class="freq">
                  <b>{{ frequency(row.entry).value }}</b>
                  <small>{{ frequency(row.entry).unit }}</small>
                </span>
                <div class="what" @click="toggle(row.slot)">
                  <div class="title">
                    <b v-if="row.name" class="name">{{ row.name }}</b>
                    <span v-else class="name none">No name</span>
                    <span v-for="t in row.tags" :key="t" class="mini">{{ t }}</span>
                    <span v-if="row.onAir" class="air"
                      ><i class="dot" aria-hidden="true"></i>on air now</span
                    >
                  </div>
                  <div v-if="row.info.summary" class="summary">{{ row.info.summary }}</div>
                </div>
                <span class="marks">
                  <span v-if="row.change === 'added'" class="flag new">new</span>
                  <span v-else-if="row.change === 'changed'" class="flag changed">changed</span>
                  <span
                    v-if="row.change && startSet.has(row.slot)"
                    class="flag undone"
                    :title="`${bank.startFile?.name} writes this slot again at every start.`"
                    >undone at start</span
                  >
                </span>
                <span class="acts">
                  <button
                    class="act up"
                    :disabled="row.slot <= 1"
                    :aria-label="`Move slot ${row.slot} up`"
                    title="Up one slot"
                    @click="moveTo(row.slot, row.slot - 1, 'button.up')"
                  >
                    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 10l4-4 4 4" /></svg>
                  </button>
                  <button
                    class="act down"
                    :disabled="row.slot >= slots"
                    :aria-label="`Move slot ${row.slot} down`"
                    title="Down one slot"
                    @click="moveTo(row.slot, row.slot + 1, 'button.down')"
                  >
                    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
                  </button>
                  <button
                    class="act remove"
                    :aria-label="`Remove slot ${row.slot}`"
                    title="Remove"
                    @click="remove(row.slot)"
                  >
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
                    </svg>
                  </button>
                  <button
                    class="act more"
                    :aria-expanded="open === row.slot"
                    :aria-controls="`radio-memory-${row.slot}`"
                    :aria-label="`Details of slot ${row.slot}`"
                    title="Details"
                    @click="toggle(row.slot)"
                  >
                    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4" /></svg>
                  </button>
                </span>
                <p v-if="row.problem" class="warn full">{{ row.problem }}</p>

                <div v-if="open === row.slot" :id="`radio-memory-${row.slot}`" class="details full">
                  <label class="field own">
                    Your name for {{ spoken(row.entry) }}
                    <input
                      type="text"
                      :value="docs.names.nameOf(row.entry) ?? ''"
                      :placeholder="row.info.name ?? 'No name'"
                      @change="
                        docs.names.setName(row.entry, ($event.target as HTMLInputElement).value)
                      "
                    />
                  </label>
                  <ul v-if="row.info.broadcasts.length" class="casts">
                    <li v-for="(b, i) in row.info.broadcasts" :key="i" :class="{ live: b.onAir }">
                      <span class="who">
                        <i v-if="b.onAir" class="dot" aria-hidden="true"></i>
                        <b>{{ b.station }}</b>
                        <span class="dim">{{ b.language }} to {{ b.target }}</span>
                      </span>
                      <span class="when">
                        {{ b.when }}<template v-if="b.site">, {{ b.site }}</template
                        ><template v-if="b.onAir">, on air now</template>
                      </span>
                    </li>
                  </ul>
                  <p v-else-if="row.info.fm" class="facts">
                    <b>{{ row.info.fm.name }}</b>
                    <span v-if="row.info.fm.site">{{ row.info.fm.site }}</span>
                    <span v-if="row.info.fm.distanceKm !== undefined"
                      >{{ Math.round(row.info.fm.distanceKm) }} km away</span
                    >
                    <span v-if="row.info.fm.erpKw !== undefined"
                      >{{ row.info.fm.erpKw }} kW ERP</span
                    >
                  </p>
                  <p v-else class="dim facts">Our data knows nothing on this frequency.</p>
                  <p v-if="row.was" class="facts held">
                    The radio holds {{ spoken(row.was) }} in this slot now.
                  </p>
                  <p v-if="rawText(row.entry.raw)" class="dim facts">
                    The radio's own fields: {{ rawText(row.entry.raw) }}
                  </p>
                  <form class="moveto" @submit.prevent="moveTo(row.slot, moveTarget ?? row.slot)">
                    <label :for="`radio-moveto-${row.slot}`">Move to slot</label>
                    <input
                      :id="`radio-moveto-${row.slot}`"
                      v-model.number="moveTarget"
                      type="number"
                      min="1"
                      :max="slots"
                      inputmode="numeric"
                    />
                    <button
                      type="submit"
                      :disabled="
                        !moveTarget ||
                        moveTarget === row.slot ||
                        moveTarget < 1 ||
                        moveTarget > slots
                      "
                    >
                      Move
                    </button>
                  </form>
                </div>
              </li>

              <li
                v-else-if="row.kind === 'ghost'"
                class="slot ghost"
                :class="dropHint(row) && `drop-${dropHint(row)!.place}`"
                :data-slot="row.slot"
                :data-drop="dropHint(row)?.text"
                @dragover="onOver($event, row.slot)"
                @dragleave="onLeave($event, row.slot)"
                @drop="onDrop($event, row.slot)"
              >
                <span class="grip"></span>
                <span class="num">{{ pad(row.slot) }}</span>
                <span class="freq">
                  <s>{{ frequency(row.was).value }}</s>
                  <small>{{ frequency(row.was).unit }}</small>
                </span>
                <div class="what">
                  <div class="title">
                    <s class="name">{{ row.name ?? spoken(row.was) }}</s>
                  </div>
                  <div class="summary">The radio still holds this. The sync frees the slot.</div>
                </div>
                <span class="marks">
                  <span class="flag gone">removed</span>
                </span>
                <span class="acts">
                  <button
                    class="undo"
                    :aria-label="`Undo removing slot ${row.slot}`"
                    @click="undo(row)"
                  >
                    Undo
                  </button>
                </span>
              </li>

              <li
                v-else
                class="slot free"
                :class="dropHint(row) && `drop-${dropHint(row)!.place}`"
                :data-slot="row.slot"
                :data-drop="dropHint(row)?.text"
                @dragover="onOver($event, row.slot)"
                @dragleave="onLeave($event, row.slot)"
                @drop="onDrop($event, row.slot)"
              >
                <span class="num">{{ pad(row.slot) }}</span>
                <span class="label">free</span>
              </li>
            </template>
          </ol>
          <p v-if="!showFree && used < slots" class="hint">
            {{ slots - used }} free {{ slots - used === 1 ? "slot is" : "slots are" }} hidden.
          </p>
        </template>
      </section>

      <div class="side">
        <RadioFavourites
          :favourites="favourites"
          :info="info"
          :now="now"
          action="Add"
          :state="favouriteState"
          @add="addFavourite"
        />
        <section class="add" aria-labelledby="radio-memories-add">
          <h2 id="radio-memories-add">Add a frequency</h2>
          <form @submit.prevent="submitAdd">
            <div class="pair">
              <label class="field">
                {{ addMode === "FM" ? "MHz" : "kHz" }}
                <input
                  v-model="addValue"
                  type="text"
                  inputmode="decimal"
                  autocomplete="off"
                  :placeholder="addMode === 'FM' ? '95.50' : '6070'"
                  :disabled="!read"
                />
              </label>
              <label class="field">
                Mode
                <select v-model="addMode" :disabled="!read">
                  <option v-for="m in modes" :key="m" :value="m">{{ m }}</option>
                </select>
              </label>
            </div>
            <label class="field">
              Name (optional, kept in this browser)
              <input v-model="addName" type="text" autocomplete="off" :disabled="!read" />
            </label>
            <p v-if="addProblem" class="warn">{{ addProblem }}</p>
            <div class="row">
              <button
                class="primary"
                type="submit"
                :disabled="!read || addKhz === undefined || !!addProblem"
              >
                Add to {{ freeSlot ? `slot ${pad(freeSlot)}` : "a free slot" }}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.memories {
  display: grid;
  gap: 12px;
  container-type: inline-size;
}
.plan {
  margin: -4px 4px 0;
}
.start {
  margin: 0;
  display: grid;
  gap: 6px;
}
.start p {
  margin: 0;
}
.confirm {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 8px;
}

/* Two columns on a wide panel; stacked on a narrow one. */
.layout {
  display: grid;
  gap: 12px;
  align-items: start;
}
@container (min-width: 820px) {
  .layout {
    grid-template-columns: minmax(0, 1fr) 320px;
  }
  .side {
    position: sticky;
    top: calc(var(--vp-nav-height, 64px) + 60px);
  }
}
.side {
  display: grid;
  gap: 12px;
  min-width: 0;
}

.bank {
  container: bank / inline-size;
}
.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  margin-bottom: 4px;
}
.head h2 {
  margin: 0;
}
.count {
  color: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
}
.count b {
  color: var(--vp-c-text-1);
  font-weight: 600;
}
.tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-left: auto;
}
.toggle {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  cursor: pointer;
  user-select: none;
}
.toggle input {
  margin: 0;
  accent-color: var(--vp-c-brand-1);
}
.lead {
  margin: 2px 0 8px;
}
.empty {
  margin-top: 8px;
}
.empty p {
  margin: 0;
  color: var(--vp-c-text-2);
}

/* The slots. */
.slots {
  display: grid;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.slot {
  position: relative;
  display: grid;
  grid-template-columns: 14px 22px 82px minmax(0, 1fr) auto auto;
  grid-template-areas: "grip num freq what marks acts";
  align-items: center;
  column-gap: 8px;
  min-height: 40px;
  padding: 3px 6px 3px 4px;
  border-radius: 7px;
  background: var(--vp-c-bg-soft);
  --bar: transparent;
  box-shadow: inset 3px 0 0 var(--bar);
}
.slot.added {
  --bar: var(--ex-likely);
}
.slot.changed {
  --bar: var(--ex-possible);
}
.slot.fresh {
  background: var(--vp-c-brand-soft);
}
.slot.lifted {
  opacity: 0.45;
}
.grip {
  grid-area: grip;
  display: grid;
  place-items: center;
  height: 28px;
  color: var(--vp-c-text-3);
  cursor: grab;
}
.grip svg {
  fill: currentColor;
}
.entry:hover .grip {
  color: var(--vp-c-text-2);
}
.num {
  grid-area: num;
  color: var(--vp-c-text-3);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  text-align: right;
}
.freq {
  grid-area: freq;
  display: flex;
  align-items: baseline;
  gap: 3px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.freq b,
.freq s {
  font-size: 14px;
  font-weight: 500;
}
.freq small {
  color: var(--vp-c-text-3);
  font-size: 11px;
}
.what {
  grid-area: what;
  min-width: 0;
  cursor: pointer;
}
.title {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}
.name {
  overflow: hidden;
  font-size: 14px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
  flex: 0 1 auto;
}
.name.none {
  color: var(--vp-c-text-3);
  font-weight: 400;
  font-style: italic;
}
.mini {
  flex: none;
  padding: 0 5px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  color: var(--vp-c-text-2);
  font-size: 10.5px;
  line-height: 15px;
  white-space: nowrap;
}
.air {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 4px;
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  white-space: nowrap;
}
.air .dot,
.casts .dot {
  background: var(--ex-likely);
}
.summary {
  overflow: hidden;
  color: var(--vp-c-text-2);
  font-size: 12px;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.marks {
  grid-area: marks;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 4px;
}
.flag {
  padding: 0 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  line-height: 18px;
  white-space: nowrap;
}
.flag.new {
  background: var(--ex-likely-soft);
}
.flag.changed,
.flag.gone {
  background: var(--ex-possible-soft);
}
.flag.undone {
  border: 1px dashed var(--ex-possible);
  font-weight: 500;
}
.acts {
  grid-area: acts;
  display: flex;
  gap: 2px;
}
.act {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border-color: transparent;
  background: transparent;
  color: var(--vp-c-text-2);
}
.act:hover:not(:disabled) {
  border-color: var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
.act.remove:hover:not(:disabled) {
  color: var(--vp-c-text-1);
  background: var(--ex-possible-soft);
}
.act svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.act.more svg {
  transition: transform 0.15s ease;
}
.open .act.more svg {
  transform: rotate(90deg);
}
.full {
  grid-column: 1 / -1;
}
.slot > .warn {
  margin: 2px 0 3px 44px;
}

/* A slot the sync will free: what the radio holds, struck through. */
.ghost {
  background: transparent;
  outline: 1px dashed color-mix(in srgb, var(--ex-possible) 55%, var(--vp-c-divider));
  outline-offset: -1px;
}
.ghost .freq,
.ghost .name {
  color: var(--vp-c-text-3);
  font-weight: 400;
}
.ghost .what {
  cursor: default;
}
.undo {
  padding: 2px 10px;
}

/* A free slot: slim and quiet. */
.free {
  display: flex;
  gap: 8px;
  min-height: 26px;
  padding: 2px 6px 2px 26px;
  background: transparent;
  border: 1px dashed transparent;
}
.free:hover {
  border-color: var(--vp-c-divider);
}
.free .num {
  width: 22px;
}
.free .label {
  color: var(--vp-c-text-3);
  font-size: 12px;
}

/* Where a dragged entry would land. */
.slot[data-drop]::after {
  content: attr(data-drop);
  position: absolute;
  right: 8px;
  z-index: 1;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
  font-size: 11px;
  font-weight: 600;
  line-height: 18px;
  pointer-events: none;
}
.drop-on {
  background: var(--vp-c-brand-soft);
  outline: 1px dashed var(--vp-c-brand-1);
  outline-offset: -1px;
}
.drop-on::after {
  top: 50%;
  transform: translateY(-50%);
}
.drop-before {
  box-shadow:
    inset 0 3px 0 var(--vp-c-brand-1),
    inset 3px 0 0 var(--bar, transparent);
}
.drop-before::after {
  top: -9px;
}
.drop-after {
  box-shadow:
    inset 0 -3px 0 var(--vp-c-brand-1),
    inset 3px 0 0 var(--bar, transparent);
}
.drop-after::after {
  bottom: -9px;
}
.drop-no {
  background: var(--ex-possible-soft);
}
.drop-no::after {
  top: 50%;
  transform: translateY(-50%);
}

/* The open row. */
.slot.open {
  background: var(--vp-c-bg-soft);
  outline: 1px solid var(--vp-c-divider);
  outline-offset: -1px;
}
.details {
  display: grid;
  gap: 6px;
  margin: 4px 0 6px 44px;
  padding: 8px 10px;
  border-radius: 6px;
  background: var(--vp-c-bg);
}
.details p {
  margin: 0;
}
.own {
  margin: 0;
  max-width: 340px;
}
.casts {
  display: grid;
  gap: 3px;
  max-height: 200px;
  margin: 0;
  padding: 0;
  overflow: auto;
  list-style: none;
}
.casts li {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 10px;
  padding: 3px 0;
  border-bottom: 1px solid var(--vp-c-divider);
  font-size: 12.5px;
}
.casts li:last-child {
  border-bottom: 0;
}
.casts .who {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px;
}
.casts .who b {
  font-weight: 600;
}
.casts .dot {
  align-self: center;
}
.casts .when {
  color: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
}
.facts {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 12px;
  font-size: 12.5px;
}
.held {
  color: var(--vp-c-text-2);
}
.moveto {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}
.moveto input {
  width: 64px;
}

/* The form. */
.add form {
  display: grid;
}
.pair {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 88px;
  gap: 8px;
}
.add .field {
  margin: 4px 0;
}
.add .row {
  margin-bottom: 0;
}

/* A narrow list: the name goes onto a second line under the frequency. */
@container bank (max-width: 560px) {
  .slot {
    grid-template-columns: 14px 22px minmax(0, 1fr) auto auto;
    grid-template-areas:
      "grip num freq marks acts"
      "grip . what what what";
    row-gap: 0;
    padding-block: 4px;
  }
  .act {
    width: 30px;
    height: 30px;
  }
  .slot > .warn,
  .details {
    margin-left: 0;
  }
  .what {
    padding-bottom: 2px;
  }
  .ghost .acts {
    align-self: start;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .slot {
    transition:
      background-color 0.25s ease,
      box-shadow 0.12s ease;
  }
}
@media (prefers-reduced-motion: reduce) {
  .act.more svg {
    transition: none;
  }
}
</style>
