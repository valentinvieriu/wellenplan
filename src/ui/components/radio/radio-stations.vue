<script setup lang="ts">
// The Stations tab: the listener's own station directory on the radio, a list
// of "frequency in kHz, short name". The radio stores only those two; what our
// own data knows about each frequency is shown beside it.
import { computed, ref, watch } from "vue";
import type { ListItem, Mode } from "../../../domain/types.ts";
import type { StationEntry } from "../../../ports/index.ts";
import type { StationInfo } from "../../../app/station-info.ts";
import { putStation, removeStation } from "../../../app/radio-edit.ts";
import { downloadText } from "../../helpers.ts";
import type { RadioDocs } from "../../composables/use-radio-docs.ts";
import type { RadioSession } from "../../composables/use-radio.ts";
import RadioFavourites from "./radio-favourites.vue";
import RadioSyncBar from "./radio-sync-bar.vue";
import { FAVOURITE_DRAG } from "./drag.ts";

const props = defineProps<{
  radio: RadioSession;
  docs: RadioDocs;
  favourites: readonly ListItem[];
  info: (at: { khz: number; mode: Mode }, now: Date) => StationInfo;
  now: Date;
}>();

const directory = computed(() => props.radio.link!.stations!);
const list = computed(() => props.docs.stations);
const read = computed(() => !!list.value.readAt);
const draft = computed(() => list.value.draft);
const written = computed(() => directory.value.write(draft.value));

const infoOf = (khz: number) => props.info({ khz, mode: "AM" }, props.now);

// ---- rows

interface Row {
  khz: number;
  label: string;
  /** The radio's label, for a changed entry. */
  was?: string;
  change?: "added" | "changed" | "removed";
}

const filter = ref("");
const limit = ref(200);
const open = ref(new Set<number>());
watch(filter, () => (limit.value = 200));

/** The draft plus the entries a sync would remove (as ghosts), by frequency. */
const rows = computed<Row[]>(() => {
  const changes = list.value.changes;
  const before = new Map((list.value.base ?? []).map((s) => [s.khz, s.label]));
  const out: Row[] = draft.value.map((s) => {
    const change = changes.get(s.khz);
    return {
      khz: s.khz,
      label: s.label,
      change: change === "removed" ? undefined : change,
      was: change === "changed" ? before.get(s.khz) : undefined,
    };
  });
  for (const [khz, change] of changes) {
    if (change === "removed")
      out.push({ khz: Number(khz), label: before.get(Number(khz)) ?? "", change });
  }
  return out.toSorted((a, b) => a.khz - b.khz);
});

const matches = computed(() => {
  const q = filter.value.trim().toLowerCase();
  if (!q) return rows.value;
  return rows.value.filter((r) => String(r.khz).includes(q) || r.label.toLowerCase().includes(q));
});

const shown = computed(() =>
  matches.value.slice(0, limit.value).map((row) => {
    const info = infoOf(row.khz);
    const live = info.broadcasts.some((b) => b.onAir);
    return {
      ...row,
      info,
      live,
      offer:
        row.change !== "removed" && info.name && info.name !== row.label
          ? directory.value.label(info.name)
          : undefined,
    };
  }),
);

const toggle = (khz: number) => {
  const next = new Set(open.value);
  if (next.has(khz)) next.delete(khz);
  else next.add(khz);
  open.value = next;
};

// ---- edits

const put = (khz: number, label: string) =>
  list.value.edit(putStation(draft.value, { khz, label: directory.value.label(label) }));
const remove = (khz: number) => list.value.edit(removeStation(draft.value, khz));
function undo(row: Row) {
  list.value.edit(putStation(draft.value, { khz: row.khz, label: row.label }));
}
function rename(row: Row, event: Event) {
  const input = event.target as HTMLInputElement;
  const label = directory.value.label(input.value);
  input.value = label;
  if (label !== row.label) put(row.khz, label);
}

// ---- favourites

const inRange = (khz: number) => khz >= directory.value.fromKhz && khz <= directory.value.toKhz;

function state(item: ListItem): { done?: string; blocked?: string } {
  if (!read.value) return { blocked: "Read the list from the radio first." };
  if (item.mode === "FM") return { blocked: "FM names come from RDS. Use a memory for FM." };
  const khz = Math.round(item.khz);
  if (!inRange(khz))
    return { blocked: `Outside ${directory.value.fromKhz} to ${directory.value.toKhz} kHz.` };
  const have = draft.value.find((s) => s.khz === khz);
  if (have && have.label === directory.value.label(item.label)) return { done: "Listed" };
  return {};
}
const addFavourite = (item: ListItem) => {
  if (!state(item).blocked) put(Math.round(item.khz), item.label);
};

const over = ref(false);
function dragOver(event: DragEvent) {
  if (!read.value || !event.dataTransfer?.types.includes(FAVOURITE_DRAG)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "copy";
  over.value = true;
}
function drop(event: DragEvent) {
  over.value = false;
  if (!read.value) return;
  const key = event.dataTransfer?.getData(FAVOURITE_DRAG);
  const item = props.favourites.find((f) => f.key === key);
  if (!item) return;
  event.preventDefault();
  addFavourite(item);
}

// ---- add a frequency

const newKhz = ref("");
const newLabel = ref("");
const problem = ref("");
const typedKhz = computed(() => (/^\d+$/.test(newKhz.value.trim()) ? Number(newKhz.value) : NaN));
const suggestion = computed(() => {
  if (!Number.isInteger(typedKhz.value) || !inRange(typedKhz.value)) return undefined;
  const name = infoOf(typedKhz.value).name;
  return name ? directory.value.label(name) : undefined;
});
watch([newKhz, newLabel], () => (problem.value = ""));
function addTyped() {
  const khz = typedKhz.value;
  if (!Number.isInteger(khz) || !inRange(khz)) {
    problem.value = `Enter a whole number of kHz from ${directory.value.fromKhz} to ${directory.value.toKhz}.`;
    return;
  }
  const label = newLabel.value.trim() || suggestion.value || "";
  if (!label) {
    problem.value = "Give it a short name.";
    return;
  }
  put(khz, label);
  newKhz.value = "";
  newLabel.value = "";
}

// ---- clear

const sure = ref(false);
function clear() {
  if (!sure.value) {
    sure.value = true;
    return;
  }
  sure.value = false;
  list.value.edit([]);
}

const startFromRadio = () => props.docs.copyActiveStations();
const download = () => downloadText(written.value.filename, written.value.text);
const countText = computed(
  () =>
    `${filter.value.trim() ? `${matches.value.length} shown, ` : ""}${draft.value.length} of ${directory.value.max} entries`,
);
</script>

<template>
  <div class="stations">
    <RadioSyncBar
      what="station list"
      :read-at="list.readAt"
      :changes="list.changes.size"
      :connected="radio.connected"
      :locked="radio.locked"
      :blocked="written.problems[0]"
      :previous="!!list.previous"
      :filename="written.filename"
      @read="docs.readStations()"
      @sync="docs.syncStations()"
      @discard="list.discard()"
      @download="download"
      @restore="list.restorePrevious"
    />

    <p
      v-if="read && list.dirty && !written.problems.length && written.warnings.length"
      class="hint"
    >
      {{ written.warnings.join(" ") }}
    </p>

    <p class="intro">
      {{ directory.about }} The radio keeps this list in frequency order, so the list sorts itself
      and cannot be reordered by hand.
    </p>

    <p v-if="!read" class="hint">
      The list must be read from the radio first. Press "Read from radio" above.
    </p>

    <div v-if="read && docs.builtIn === true && !draft.length" class="box">
      <p>
        The radio has no list of yours and uses its built-in directory. You can start from that
        directory and change it, or build your own from your favourites and frequencies you add.
      </p>
      <div class="row">
        <button
          v-if="directory.readActive"
          class="primary"
          :disabled="radio.locked"
          @click="startFromRadio"
        >
          Start from the radio's directory
        </button>
        <span class="hint">Or add favourites or frequencies yourself.</span>
      </div>
    </div>
    <p v-else-if="read && !draft.length && list.base?.length" class="hint">
      Syncing an empty list brings the radio's built-in directory back.
    </p>

    <div class="cols">
      <section
        class="main"
        :class="{ over }"
        aria-labelledby="stations-list"
        @dragover="dragOver"
        @dragleave="over = false"
        @drop="drop"
      >
        <div class="head">
          <h2 id="stations-list">Your stations</h2>
          <span class="count">{{ countText }}</span>
        </div>
        <div class="row tools">
          <label class="find">
            <span class="sr">Filter by frequency or name</span>
            <input
              v-model="filter"
              type="search"
              placeholder="Filter by kHz or name"
              :disabled="!read"
            />
          </label>
          <button v-if="sure" class="danger" :disabled="!read" @click="clear">
            Yes, empty the list
          </button>
          <button v-if="sure" @click="sure = false">Keep it</button>
          <button v-else :disabled="!read || !draft.length" @click="clear">Clear the list</button>
        </div>

        <p v-if="read && !shown.length" class="hint empty">
          {{ filter.trim() ? "Nothing matches the filter." : "The list is empty." }}
        </p>
        <ul v-if="read" class="rows">
          <li
            v-for="row in shown"
            :key="`${row.khz}${row.change === 'removed' ? 'x' : ''}`"
            :class="{
              ghost: row.change === 'removed',
              changed: row.change && row.change !== 'removed',
            }"
          >
            <div class="line">
              <span class="khz">{{ row.khz }}<small> kHz</small></span>
              <span v-if="row.change === 'removed'" class="gone">{{ row.label }}</span>
              <input
                v-else
                class="label"
                :value="row.label"
                :maxlength="directory.maxLabel"
                :aria-label="`Name for ${row.khz} kHz`"
                @change="rename(row, $event)"
              />
              <span class="marks">
                <span v-if="row.change === 'added'" class="tag new">new</span>
                <span
                  v-else-if="row.change === 'changed'"
                  class="tag mod"
                  :title="`The radio has: ${row.was}`"
                  >changed</span
                >
                <span v-else-if="row.change === 'removed'" class="tag del">will be removed</span>
                <span v-if="row.info.band" class="tag">{{ row.info.band }}</span>
                <span v-if="row.info.preset" class="tag">{{ row.info.preset }}</span>
                <span v-if="row.live" class="air"><i class="dot"></i>on air now</span>
              </span>
              <span class="acts">
                <button v-if="row.change === 'removed'" @click="undo(row)">Undo</button>
                <template v-else>
                  <button
                    v-if="row.info.broadcasts.length"
                    class="text"
                    :aria-expanded="open.has(row.khz)"
                    @click="toggle(row.khz)"
                  >
                    {{
                      open.has(row.khz)
                        ? "Hide"
                        : row.info.broadcasts.length === 1
                          ? "1 broadcast"
                          : `${row.info.broadcasts.length} broadcasts`
                    }}
                  </button>
                  <button
                    class="x"
                    :aria-label="`Remove ${row.khz} kHz ${row.label}`"
                    title="Remove"
                    @click="remove(row.khz)"
                  >
                    &times;
                  </button>
                </template>
              </span>
            </div>
            <div v-if="row.info.summary || row.offer || row.was" class="sub">
              <span v-if="row.info.summary" class="dim">{{ row.info.summary }}</span>
              <span v-if="row.was" class="dim">The radio has "{{ row.was }}".</span>
              <button v-if="row.offer" class="text" @click="put(row.khz, row.offer)">
                Use {{ row.offer }}
              </button>
            </div>
            <table v-if="open.has(row.khz) && row.change !== 'removed'" class="bc">
              <caption class="sr">
                Broadcasts on
                {{ row.khz }}
                kHz
              </caption>
              <tbody>
                <tr v-for="(b, i) in row.info.broadcasts" :key="i">
                  <td><i v-if="b.onAir" class="dot" aria-label="on air now"></i>{{ b.station }}</td>
                  <td>{{ b.language }}</td>
                  <td>{{ b.target }}</td>
                  <td>{{ b.when }}</td>
                  <td>{{ b.site }}</td>
                </tr>
              </tbody>
            </table>
          </li>
        </ul>
        <div v-if="matches.length > limit" class="row more">
          <button @click="limit += 200">Show more</button>
          <span class="dim">{{ limit }} of {{ matches.length }} shown</span>
        </div>
      </section>

      <div class="side">
        <RadioFavourites
          :favourites="favourites"
          :info="info"
          :now="now"
          action="Add"
          :state="state"
          @add="addFavourite"
        />

        <section aria-labelledby="stations-add">
          <h2 id="stations-add">Add a frequency</h2>
          <form class="form" @submit.prevent="addTyped">
            <label class="field">
              <span>Frequency (kHz)</span>
              <input
                v-model="newKhz"
                inputmode="numeric"
                :placeholder="`${directory.fromKhz} to ${directory.toKhz}`"
                :disabled="!read"
              />
            </label>
            <label class="field">
              <span>Name</span>
              <input
                v-model="newLabel"
                :maxlength="directory.maxLabel"
                :placeholder="suggestion ?? 'Short name'"
                :disabled="!read"
              />
            </label>
            <div class="row">
              <button v-if="suggestion && !newLabel" type="button" @click="newLabel = suggestion">
                Use {{ suggestion }}
              </button>
              <button class="primary" type="submit" :disabled="!read">Add</button>
            </div>
            <p v-if="problem" class="warn" role="alert">{{ problem }}</p>
          </form>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stations {
  display: grid;
  gap: 12px;
}
.intro {
  margin: 0;
  color: var(--vp-c-text-2);
}
.cols {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 14px;
  align-items: start;
}
.side {
  display: grid;
  gap: 14px;
  min-width: 0;
}
@media (max-width: 860px) {
  .cols {
    grid-template-columns: minmax(0, 1fr);
  }
}
.main {
  min-width: 0;
  transition:
    border-color 0.15s,
    background 0.15s;
}
.main.over {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}
.head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 12px;
}
.head h2 {
  margin: 0;
}
.count {
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.tools {
  align-items: center;
  margin: 8px 0;
}
.find {
  flex: 1 1 180px;
}
.find input {
  width: 100%;
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
button.danger {
  border-color: var(--ex-possible);
  background: var(--ex-possible-soft);
}
.rows {
  margin: 0;
  padding: 0;
  list-style: none;
}
.rows li {
  min-height: 38px;
  padding: 4px 2px;
  border-top: 1px solid var(--vp-c-divider);
}
.line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
}
.khz {
  flex: 0 0 74px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  text-align: right;
}
.khz small {
  color: var(--vp-c-text-3);
  font-weight: 400;
}
.label {
  flex: 1 1 140px;
  min-width: 0;
  max-width: 260px;
}
.gone {
  flex: 1 1 140px;
  color: var(--vp-c-text-3);
  text-decoration: line-through;
}
.ghost .khz {
  color: var(--vp-c-text-3);
  text-decoration: line-through;
}
.marks {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  flex: 1 1 120px;
}
.tag.new {
  background: var(--ex-likely-soft);
}
.tag.mod {
  background: var(--ex-possible-soft);
}
.tag.del {
  background: var(--ex-possible-soft);
}
.air {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 4px;
  border-radius: 50%;
  background: var(--ex-likely);
}
.air .dot {
  margin-right: 0;
  background: var(--ex-likely);
}
.acts {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
}
.x {
  width: 28px;
  padding: 0;
  font-size: 18px;
  line-height: 1;
}
.sub {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 10px;
  margin: 2px 0 0 84px;
  font-size: 12px;
}
.bc {
  display: block;
  margin: 4px 0 2px 84px;
  overflow-x: auto;
  font-size: 12px;
  border-collapse: collapse;
}
.bc td {
  padding: 2px 10px 2px 0;
  white-space: nowrap;
  color: var(--vp-c-text-2);
}
.empty {
  margin: 8px 0;
}
.more {
  align-items: center;
  margin-top: 10px;
}
.form {
  display: grid;
  gap: 10px;
}
button:focus-visible,
input:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
@media (max-width: 520px) {
  .khz {
    flex-basis: 64px;
  }
  .sub,
  .bc {
    margin-left: 0;
  }
  .label {
    max-width: none;
  }
}
</style>
