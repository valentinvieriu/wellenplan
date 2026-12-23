<script setup lang="ts">
// The left column: which band, and what to show in it.
import { computed, nextTick, ref } from "vue";
import { rangeText, type GroupBy, type Lane, type Lanes } from "../lanes.ts";
import { filtersChanged, fmtLocal, plural, type Filters } from "../helpers.ts";
import type { ShowKind } from "../rows.ts";
import PopButton from "./pop-button.vue";

/** What a band holds at the selected time. */
export interface BandStats {
  readonly likely: number;
  readonly possible: number;
  /** FM: stations close by; every other band has 0. */
  readonly near: number;
}

const props = defineProps<{
  lanes: Lanes;
  stats: ReadonlyMap<string, BandStats>;
  /** The band in view; undefined while a search looks through all of them. */
  lane?: Lane;
  at: Date;
  /** The receiver's short name, when it has bands of its own to switch to. */
  receiverName?: string;
  /** Frequencies on air at the selected time in the band in view, per kind of station. */
  counts: Readonly<Record<ShowKind, number>>;
  /** Languages in the plan, the most frequent first. */
  languages: readonly { code: string; label: string; count: number }[];
  regionLabel: string;
}>();
const filters = defineModel<Filters>("filters", { required: true });
const by = defineModel<GroupBy>("by", { required: true });
const emit = defineEmits<{ pick: [Lane]; reset: [] }>();

const list = computed(() =>
  props.lanes.groups.filter((l) => !l.ham || filters.value.show.amateur || l === props.lane),
);
const most = computed(() =>
  Math.max(
    1,
    ...props.lanes.groups
      .filter((l) => !l.catchAll && !l.fm)
      .map((l) => props.stats.get(l.id)?.likely ?? 0),
  ),
);
const rows = computed(() =>
  list.value.map((l) => {
    const s = props.stats.get(l.id) ?? { likely: 0, possible: 0, near: 0 };
    const n = l.fm ? s.near : s.likely;
    // Amateurs keep no schedule, so there is nothing to count.
    if (l.ham)
      return { lane: l, n: 1, text: "", label: `${l.label}, amateurs`, title: rangeText(l) };
    return {
      lane: l,
      n,
      bar: l.fm || l.catchAll ? undefined : `${(s.likely / most.value) * 100}%`,
      text: l.fm ? `${n} near` : String(n),
      label: `${l.label}${l.other ? `, ${l.other}` : ""}: ${
        l.fm ? `${n} near` : `${n} likely, ${s.possible} possible`
      }`,
      title: l.catchAll ? "Every band but FM" : rangeText(l),
    };
  }),
);

const root = ref<HTMLElement>();
/** Up and Down walk the band list, as on the radio. */
async function walk(e: KeyboardEvent, i: number) {
  const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
  const next = rows.value[i + step];
  if (!step || !next) return;
  e.preventDefault();
  emit("pick", next.lane);
  await nextTick();
  root.value?.querySelectorAll<HTMLElement>(".band")[i + step]?.focus();
}

// ---------------------------------------------------------------- filters
const SHOW: { id: ShowKind; label: string; hint: string }[] = [
  { id: "broadcast", label: "Broadcasts", hint: "Radio stations with programmes" },
  {
    id: "utility",
    label: "Air, sea, weather",
    hint: "Aviation weather, coastal radio, time signals, weather faxes",
  },
  { id: "amateur", label: "Amateur bands", hint: "Conversations, not on any schedule" },
  {
    id: "noise",
    label: "Digital and jammers",
    hint: "DRM and data signals and jammers: noise on an analogue radio",
  },
];
function patch(p: Partial<Filters>) {
  filters.value = { ...filters.value, ...p };
}
const setShow = (id: ShowKind, on: boolean) => patch({ show: { ...filters.value.show, [id]: on } });

// ------------------------------------------------------------- languages
const COMMON = ["English", "German", "French"];
/** One chip per language name: a schedule may have several codes for one ("German: Austria"). */
const names = computed(() => {
  const out = new Map<string, { label: string; codes: string[]; count: number }>();
  for (const l of props.languages) {
    const g = out.get(l.label) ?? { label: l.label, codes: [], count: 0 };
    g.codes.push(l.code);
    g.count += l.count;
    out.set(l.label, g);
  }
  return [...out.values()].toSorted((a, b) => b.count - a.count || a.label.localeCompare(b.label));
});
const isOn = (codes: readonly string[]) => codes.some((c) => filters.value.langs.includes(c));
const chips = computed(() => {
  const all = names.value;
  const first = COMMON.map((n) => all.find((l) => l.label === n)).filter((l) => !!l);
  const picked = all.filter((l) => isOn(l.codes) && !COMMON.includes(l.label));
  return [...first, ...picked];
});
function toggle(codes: readonly string[]) {
  const rest = filters.value.langs.filter((c) => !codes.includes(c));
  patch({ langs: isOn(codes) ? rest : [...rest, ...codes] });
}
const langQuery = ref("");
const more = computed(() => {
  const q = langQuery.value.trim().toLowerCase();
  return names.value.filter((l) => l.label.toLowerCase().includes(q)).slice(0, 60);
});
</script>

<template>
  <aside ref="root" class="rail" aria-label="Bands and filters">
    <section aria-label="Band">
      <div class="head">
        <h2>Band</h2>
        <div v-if="receiverName" class="pl-seg small" role="group" aria-label="Band names">
          <button
            type="button"
            :aria-pressed="by === 'receiver'"
            :title="`The bands of the ${receiverName}, as on its display`"
            @click="by = 'receiver'"
          >
            Radio
          </button>
          <button
            type="button"
            :aria-pressed="by === 'bands'"
            title="The standard meter bands, the same on every radio"
            @click="by = 'bands'"
          >
            Meter
          </button>
        </div>
      </div>
      <p class="cap">likely at {{ fmtLocal(at) }}</p>
      <button
        v-for="(r, i) in rows"
        :key="r.lane.id"
        type="button"
        class="band"
        :class="{ on: lane?.id === r.lane.id, none: !r.n }"
        :aria-pressed="lane?.id === r.lane.id"
        :aria-label="r.label"
        :title="r.title"
        @click="emit('pick', r.lane)"
        @keydown="walk($event, i)"
      >
        <span class="name">{{ r.lane.label }}</span>
        <span class="other">{{ r.lane.other }}</span>
        <span v-if="r.bar" class="bar"><i :style="{ width: r.bar }" /></span>
        <span class="n">{{ r.text }}</span>
      </button>
    </section>

    <section v-if="!lane?.fm" aria-label="Show">
      <div class="head">
        <h2>Show</h2>
        <span class="pl-muted">on air</span>
      </div>
      <label v-for="s in SHOW" :key="s.id" class="check" :title="s.hint">
        <input
          type="checkbox"
          :checked="filters.show[s.id]"
          @change="setShow(s.id, ($event.target as HTMLInputElement).checked)"
        />
        <span>{{ s.label }}</span>
        <span class="n">{{ counts[s.id] }}</span>
      </label>
      <label class="check" :title="`Programmes aimed at ${regionLabel} and its surroundings`">
        <input
          type="checkbox"
          :checked="filters.beamed"
          @change="patch({ beamed: ($event.target as HTMLInputElement).checked })"
        />
        <span>Only beamed here</span>
      </label>
      <label class="level">
        <span class="sr">Signal</span>
        <select
          class="pl-input"
          :value="filters.level"
          @change="patch({ level: ($event.target as HTMLSelectElement).value as Filters['level'] })"
        >
          <option value="likely">Likely signals only</option>
          <option value="possible">Likely and possible</option>
          <option value="all">Unlikely signals too</option>
        </select>
      </label>
    </section>

    <section v-if="!lane?.fm" aria-label="Language">
      <div class="head"><h2>Language</h2></div>
      <div class="chips">
        <button
          v-for="l in chips"
          :key="l.label"
          type="button"
          class="pl-btn chip"
          :aria-pressed="isOn(l.codes)"
          @click="toggle(l.codes)"
        >
          {{ l.label }}
        </button>
        <PopButton label="More languages" btn-class="pl-btn chip" @update:open="langQuery = ''">
          <template #trigger>More<span class="pl-caret" aria-hidden="true" /></template>
          <input
            v-model="langQuery"
            class="pl-input"
            type="search"
            placeholder="Find a language"
            aria-label="Find a language"
          />
          <div class="langs">
            <label v-for="l in more" :key="l.label" class="check">
              <input type="checkbox" :checked="isOn(l.codes)" @change="toggle(l.codes)" />
              <span>{{ l.label }}</span>
              <span class="n">{{ l.count }}</span>
            </label>
            <p v-if="!more.length" class="pl-muted">No such language in these hours.</p>
          </div>
        </PopButton>
      </div>
    </section>

    <p v-if="filtersChanged(filters) && !lane?.fm" class="foot">
      <button type="button" class="pl-link" @click="emit('reset')">Reset filters</button>
    </p>
    <p class="sr" role="status">
      {{ lane ? plural(stats.get(lane.id)?.likely ?? 0, "likely station") : "" }}
    </p>
  </aside>
</template>

<style scoped>
.rail {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 10px 8px;
  overflow: hidden auto;
}
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 26px;
  padding: 0 10px;
  font-size: 12px;
}
h2 {
  font-size: 13px;
  font-weight: 600;
}
.cap {
  padding: 2px 10px 4px;
  font-size: 12px;
  text-align: right;
  color: var(--vp-c-text-2);
}
.band {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 26px;
  padding: 0 10px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  text-align: left;
  color: var(--vp-c-text-1);
  cursor: pointer;
}
.band:hover {
  background: var(--soft);
}
.band.none .name {
  color: var(--vp-c-text-2);
}
.band.on {
  background: var(--ex-selected);
  font-weight: 600;
}
.band.on :is(.name, .other, .n) {
  color: var(--vp-c-brand-1);
}
.name {
  min-width: 40px;
  white-space: nowrap;
}
.other {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-weight: 400;
  white-space: nowrap;
  color: var(--vp-c-text-2);
}
.bar {
  flex: none;
  width: 42px;
  height: 6px;
  border-radius: 3px;
  background: var(--vp-c-divider);
  overflow: hidden;
}
.bar i {
  display: block;
  height: 100%;
  background: var(--ex-likely);
}
.n {
  min-width: 18px;
  text-align: right;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.check {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 27px;
  padding: 0 10px;
  cursor: pointer;
}
.check > span:nth-of-type(1) {
  flex: 1;
}
.check .n {
  color: var(--vp-c-text-2);
}
.check input {
  accent-color: var(--vp-c-brand-1);
}
.level {
  display: block;
  padding: 6px 10px 0;
}
.level select {
  width: 100%;
  height: 30px;
  padding: 0 6px;
  appearance: auto;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px 10px 0;
}
.chips :deep(.pop-panel) {
  position: fixed;
  top: auto;
  bottom: 16px;
  left: 220px;
  width: 260px;
}
.langs {
  max-height: 46vh;
  overflow: auto;
}
.langs .check {
  padding: 0 2px;
}
.foot {
  padding: 0 10px;
}
</style>
