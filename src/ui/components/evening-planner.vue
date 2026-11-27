<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { withBase } from "vitepress";
import type { AssistantContext, Slot } from "../../domain/types.ts";
import { codeName } from "../../domain/schedule.ts";
import config from "../../../wellenplan.config.ts";
import { createStore } from "../../app/storage.ts";
import { usePlace } from "../composables/use-place.ts";
import { useConditions } from "../composables/use-conditions.ts";
import { usePlan } from "../composables/use-plan.ts";
import { useList } from "../composables/use-list.ts";
import { useImported } from "../composables/use-imported.ts";
import FrequencyView from "./frequency-view.vue";
import NowView from "./now-view.vue";
import TuneCard from "./tune-card.vue";
import ViewBar, { type ScheduleView } from "./view-bar.vue";
import FilterBar from "./filter-bar.vue";
import SlotDrawer from "./slot-drawer.vue";
import MyListDialog from "./my-list-dialog.vue";
import ImportDialog from "./import-dialog.vue";
import {
  bestLevelOf,
  dateInputValue,
  defaultFilters,
  fmtDay,
  fmtLocal,
  isBeamedHere,
  langShort,
  LEVEL_RANK,
  makeWindow,
  modeGroup,
  PRESETS,
  shortName,
  type Filters,
  type Selection,
} from "../helpers.ts";

const store = createStore(config.storagePrefix);
const DEFAULT_PLACE = config.region.defaultPlace;

// The assistant code loads only when opened. import.meta.glob keeps the build
// working even if the panel file is not there yet.
const panelLoaders = import.meta.glob("../../assistant/ui/assistant-panel.vue");
const panelLoader = Object.values(panelLoaders)[0];
const AssistantPanel = panelLoader
  ? defineAsyncComponent({
      loader: panelLoader as () => Promise<any>,
      errorComponent: { template: '<p class="ai-fallback">The assistant could not be loaded.</p>' },
      timeout: 20000,
    })
  : undefined;

// --------------------------------------------------------------- state
const dateStr = ref(dateInputValue(new Date()));
const presetId = ref("evening");
const filters = ref<Filters>(defaultFilters());
const now = ref(new Date());
const selection = ref<Selection>();
const assistantOpen = ref(false);
const assistantEver = ref(false);
const assistantFocus = ref<Slot>();
const listOpen = ref(false);
const importOpen = ref(false);
// The schedule: which view, filling the window or not, and the tuned frequency (kHz, FM included).
const view = ref<ScheduleView>("freq");
const full = ref(false);
const tuned = ref<{ khz: number }>();
// Below this width the drawer and the assistant take turns instead of sitting side by side.
const WIDE = 1500;
const wide = ref(true);
const receiver = config.receiver;

const win = computed(() =>
  makeWindow(dateStr.value, PRESETS.find((p) => p.id === presetId.value) ?? PRESETS[0]),
);

// The selected time: follows the clock while it is inside the window, until the user moves it.
const at = ref(new Date());
const live = ref(true);
const nowInWindow = computed(() => now.value >= win.value.from && now.value < win.value.to);
watch(
  [win, now],
  () => {
    if (live.value && nowInWindow.value) {
      at.value = now.value;
      return;
    }
    if (at.value < win.value.from || at.value >= win.value.to) {
      live.value = nowInWindow.value;
      at.value = nowInWindow.value ? now.value : win.value.from;
    }
  },
  { immediate: true },
);
function setAt(d: Date) {
  const last = win.value.to.getTime() - 60_000;
  at.value = new Date(Math.max(win.value.from.getTime(), Math.min(last, d.getTime())));
  live.value = false;
}
function goLive() {
  now.value = new Date();
  if (!nowInWindow.value) return;
  at.value = now.value;
  live.value = true;
}

const {
  place,
  geoMsg,
  geoBusy,
  placeOpen,
  manual,
  restore: restorePlace,
  setPlace,
  useMyLocation,
  applyManual,
  openPlace,
} = usePlace(DEFAULT_PLACE, store, () => (selection.value = undefined));
const imported = useImported(store, place);
const { measuredFm, measuredOther } = imported;
const { conditions, condLoading, condLines, sunText: sun } = useConditions(place, win, config.live);
const { schedule, manifest, loadError, slots, activities, computing, computeError, fm, ready } =
  usePlan(place, win, conditions, config, measuredFm);
const { list, restore: restoreList, addToList, removeFromList, clearList } = useList(store);

// ------------------------------------------------------------ lifecycle
let tick: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
  restorePlace();
  restoreList();
  imported.restore();
  if (store.get<string>("view") === "now") view.value = "now";
  full.value = store.get<boolean>("full") === true;
  onResize();
  window.addEventListener("resize", onResize);
  tick = setInterval(() => (now.value = new Date()), 60_000);
  window.addEventListener("keydown", onKey);
});
onBeforeUnmount(() => {
  clearInterval(tick);
  window.removeEventListener("keydown", onKey);
  window.removeEventListener("resize", onResize);
});
function onResize() {
  wide.value = window.innerWidth >= WIDE;
}
watch(assistantOpen, (o) => {
  if (!o) return;
  assistantEver.value = true;
  // Narrow screens: the assistant would cover the drawer, so close the drawer.
  if (!wide.value) selection.value = undefined;
});
watch(selection, (sel) => {
  if (sel && assistantOpen.value && !wide.value) assistantOpen.value = false;
});

watch(view, (v) => store.set("view", v));
watch(full, (f) => store.set("full", f));

function onKey(e: KeyboardEvent) {
  if (e.key === "f" || e.key === "F") {
    // F toggles the full view, except while typing or with a dialog open.
    const el = e.target as HTMLElement | null;
    const typing = !!el?.closest?.("input, textarea, select, [contenteditable]");
    if (typing || e.metaKey || e.ctrlKey || e.altKey || importOpen.value || listOpen.value) return;
    full.value = !full.value;
    return;
  }
  if (e.key !== "Escape") return;
  if (importOpen.value) importOpen.value = false;
  else if (listOpen.value) listOpen.value = false;
  else if (placeOpen.value) placeOpen.value = false;
  else if (selection.value) selection.value = undefined;
  else if (full.value) full.value = false;
}

// ------------------------------------------------------------- filtering
const haystacks = new WeakMap<object, string>();
function hay(s: Slot): string {
  let h = haystacks.get(s.broadcast);
  if (h === undefined) {
    const c = schedule.value!.labels;
    const b = s.broadcast;
    h = [
      b.station,
      b.lang,
      codeName(c.lang, b.lang),
      codeName(c.country, b.country),
      b.country,
      codeName(c.target, b.target.key),
    ]
      .join(" ")
      .toLowerCase();
    haystacks.set(s.broadcast, h);
  }
  return h;
}
const measuredKhz = computed(() => measuredOther.value.map((s) => s.khz));

/** Everything but the audibility level, so the counts can show likely/possible. */
const pool = computed(() => {
  const ds = schedule.value;
  const f = filters.value;
  if (!ds) return [];
  const q = f.text.trim().toLowerCase();
  const langs = new Set(f.langs);
  return slots.value.filter((s) => {
    if (!f.modes[modeGroup(s.band.mode)]) return false;
    if (q && !hay(s).includes(q)) return false;
    if (langs.size && !langs.has(s.broadcast.lang)) return false;
    if (f.beamed && !isBeamedHere(s, config.region.targetTags)) return false;
    return true;
  });
});
const minRank = computed(() =>
  filters.value.level === "likely" ? 2 : filters.value.level === "possible" ? 1 : 0,
);
const shownActivities = computed(() => {
  const f = filters.value;
  if (f.langs.length || f.beamed) return [];
  const q = f.text.trim().toLowerCase();
  return activities.value.filter(
    (a) =>
      LEVEL_RANK[bestLevelOf(a.samples)] >= minRank.value &&
      (!q || `${a.label} ${a.note}`.toLowerCase().includes(q)),
  );
});
const shownFm = computed(() => {
  const f = filters.value;
  if (f.langs.length || f.beamed) return [];
  const q = f.text.trim().toLowerCase();
  return fm.value.filter((s) => !q || `${s.name} ${s.note ?? ""}`.toLowerCase().includes(q));
});
const counts = computed(() => ({
  total: pool.value.length,
  likely: pool.value.filter((s) => s.bestLevel === "likely").length,
  possible: pool.value.filter((s) => s.bestLevel === "possible").length,
}));

// ----------------------------------------------------------- drawer, assistant
function select(s: Selection) {
  selection.value = s;
}
function selectSlot(slot: Slot) {
  selection.value = { kind: "slot", slot };
}
function tune(khz: number | undefined) {
  tuned.value = khz === undefined ? undefined : { khz };
}
const langName = (code: string) =>
  schedule.value ? langShort(schedule.value.labels.lang, code) : code;
const targetName = (code: string) =>
  schedule.value ? shortName(codeName(schedule.value.labels.target, code)) : code;
function askAbout(slot: Slot) {
  assistantFocus.value = slot;
  assistantOpen.value = true;
}
function toggleAssistant() {
  assistantOpen.value = !assistantOpen.value;
  if (assistantOpen.value)
    assistantFocus.value = selection.value?.kind === "slot" ? selection.value.slot : undefined;
}
function getContext(): AssistantContext {
  return {
    place: place.value,
    window: win.value,
    conditions: conditions.value,
    schedule: schedule.value!,
    slots: slots.value,
    activities: activities.value,
    fm: fm.value,
    focus: selection.value?.kind === "slot" ? selection.value.slot : assistantFocus.value,
  };
}

const windowText = computed(
  () =>
    `${fmtDay(win.value.from)} ${fmtLocal(win.value.from)} to ${fmtDay(win.value.to)} ${fmtLocal(win.value.to)}`,
);
</script>

<template>
  <div
    class="planner"
    :class="{ full, 'with-drawer': !!selection, 'with-assistant': assistantOpen }"
  >
    <!-- header bar -->
    <header class="bar">
      <div class="where">
        <div class="place">
          <strong>{{ place.label }}</strong>
          <span class="coords">{{ place.lat.toFixed(2) }}°, {{ place.lon.toFixed(2) }}°</span>
        </div>
        <div class="btns">
          <button :disabled="geoBusy" @click="useMyLocation">
            {{ geoBusy ? "Locating…" : "Use my location" }}
          </button>
          <div class="pop-wrap">
            <button :aria-expanded="placeOpen" @click="openPlace">Enter coordinates</button>
            <div
              v-if="placeOpen"
              class="pop"
              role="dialog"
              aria-label="Enter coordinates"
              @keydown.enter="applyManual"
            >
              <label
                >Latitude
                <input
                  v-model="manual.lat"
                  inputmode="decimal"
                  :placeholder="DEFAULT_PLACE.lat.toFixed(4)"
              /></label>
              <label
                >Longitude
                <input
                  v-model="manual.lon"
                  inputmode="decimal"
                  :placeholder="DEFAULT_PLACE.lon.toFixed(4)"
              /></label>
              <label>Name (optional) <input v-model="manual.label" placeholder="Home" /></label>
              <div class="pop-actions">
                <button class="primary" @click="applyManual">Apply</button>
                <button @click="placeOpen = false">Cancel</button>
                <button
                  v-if="place.source !== 'default'"
                  @click="
                    setPlace(DEFAULT_PLACE);
                    placeOpen = false;
                  "
                >
                  {{ DEFAULT_PLACE.label.replace(" (default)", "") }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="when">
        <label class="date">Date <input v-model="dateStr" type="date" /></label>
        <div class="seg" role="group" aria-label="Time window">
          <button
            v-for="p in PRESETS"
            :key="p.id"
            :class="{ on: presetId === p.id }"
            :aria-pressed="presetId === p.id"
            @click="presetId = p.id"
          >
            {{ p.label }}
          </button>
        </div>
        <span class="win">{{ windowText }}</span>
      </div>

      <div class="actions">
        <button v-if="receiver.importers.length" @click="importOpen = true">
          Import from radio
        </button>
        <button @click="listOpen = true">My list ({{ list.length }})</button>
        <button class="ai" :aria-pressed="assistantOpen" @click="toggleAssistant">
          Ask the assistant
        </button>
      </div>
    </header>
    <p v-if="geoMsg" class="msg" role="status">{{ geoMsg }}</p>

    <!-- conditions strip -->
    <section class="cond" aria-label="Conditions">
      <span class="chip"><b>SFI</b> {{ conditions.sfi ?? "–" }}</span>
      <span class="chip"><b>Kp</b> {{ conditions.kp ?? "–" }}</span>
      <span class="chip sun">{{ sun }}</span>
      <span v-for="(l, i) in condLines" :key="i" class="chip soft">{{ l }}</span>
      <span v-if="condLoading" class="chip soft">updating conditions…</span>
      <span v-for="(e, i) in conditions.errors" :key="'e' + i" class="chip err">{{ e }}</span>
    </section>

    <p v-if="loadError" class="msg err">Could not load the schedule data: {{ loadError }}</p>
    <p v-if="computeError" class="msg err">Could not compute the schedule: {{ computeError }}</p>

    <FilterBar
      v-model="filters"
      v-bind="counts"
      :region-label="config.region.label"
      :compact="full"
    />

    <details class="legend">
      <summary>How to read this</summary>
      <div class="legend-body">
        <p>
          <b>By frequency</b> lays the dial out left to right: bands along the top, one column per
          frequency, and the hours running down in your local time (UTC beside them). Each block is
          a scheduled broadcast; its colour follows the estimated audibility over time at your
          location. Stations that share a frequency sit side by side, strongest on the left; a small
          mark on a column's edge is a weaker broadcast, and a narrow tick is a channel with nothing
          audible. The strip above is drawn like a radio dial: a mark for every station on air at
          the selected time.
        </p>
        <p>
          <b>On air now</b> lists one row per frequency for the selected time, candidates ranked by
          audibility. "Close call" means the top two are within 10 points. In both views the red
          line is the selected time, and "Tune to" takes the number on your radio's display.
        </p>
        <p class="keys">
          <span><i class="k likely" /> likely</span>
          <span><i class="k possible" /> possible</span>
          <span><i class="k unlikely" /> unlikely</span>
          <span><i class="k hatch" /> activity, not a schedule (amateur, utility)</span>
          <span><i class="k night" /> night at your location</span>
        </p>
        <p>
          These are estimates from a simple propagation model, not guarantees.
          <a :href="withBase('/guide/how-we-calculate')">How we calculate</a>.
        </p>
      </div>
    </details>

    <section class="sched" aria-label="Schedule">
      <ViewBar
        v-model:view="view"
        v-model:full="full"
        :window="win"
        :at="at"
        :live="live"
        :can-live="nowInWindow"
        :tuned-khz="tuned?.khz"
        @update:at="setAt"
        @live="goLive"
        @tune="tune"
      />
      <TuneCard
        v-if="tuned && schedule"
        :khz="tuned.khz"
        :slots="slots"
        :fm="fm"
        :schedule="schedule"
        :at="at"
        :window-end="win.to"
        :lang-name="langName"
        :target-name="targetName"
        @close="tune(undefined)"
        @select="select"
        @tune="tune"
      />
      <FrequencyView
        v-if="view === 'freq'"
        :window="win"
        :slots="pool"
        :min-rank="minRank"
        :activities="shownActivities"
        :fm="shownFm"
        :fm-note="fm.length ? 'No FM station matches the filters' : undefined"
        :place="place"
        :modes="filters.modes"
        :selected="selection"
        :at="at"
        :tuned="tuned"
        :measured-khz="measuredKhz"
        :loading="!ready || computing"
        :lang-name="langName"
        @select="select"
        @tune="tune"
        @update:at="setAt"
      />
      <NowView
        v-else
        :window="win"
        :slots="pool"
        :min-rank="minRank"
        :activities="shownActivities"
        :fm="shownFm"
        :fm-note="fm.length ? 'No FM station matches the filters' : undefined"
        :modes="filters.modes"
        :selected="selection"
        :at="at"
        :tuned="tuned"
        :measured-khz="measuredKhz"
        :loading="!ready || computing"
        :lang-name="langName"
        :target-name="targetName"
        @select="select"
        @tune="tune"
        @update:at="setAt"
      />
    </section>
    <p v-if="ready && computing" class="msg" role="status">Calculating audibility…</p>
    <p v-if="!ready && !loadError" class="msg" role="status">
      Loading the schedule<template v-if="manifest">
        ({{ manifest.sources.map((s) => s.meta.name).join(", ") }})</template
      >…
    </p>

    <SlotDrawer
      v-if="selection && schedule"
      :selection="selection"
      :all-slots="slots"
      :schedule="schedule"
      :window="win"
      :at="at"
      :place="place"
      :list="list"
      :can-ask="!!AssistantPanel"
      :receiver="receiver"
      :shift="assistantOpen"
      @close="selection = undefined"
      @add="addToList"
      @remove="removeFromList"
      @ask="askAbout"
      @select="selectSlot"
    />

    <MyListDialog
      v-if="listOpen"
      :items="list"
      :receiver="receiver"
      @close="listOpen = false"
      @remove="removeFromList"
      @clear="clearList"
    />

    <ImportDialog
      v-if="importOpen"
      :receiver="receiver"
      :place-label="place.label"
      :fm-count="measuredFm.length"
      :other="measuredOther"
      @close="importOpen = false"
      @import="imported.importStations"
      @clear="imported.clearImported"
    />

    <aside v-if="assistantEver" v-show="assistantOpen" class="assistant" aria-label="Assistant">
      <component
        :is="AssistantPanel"
        v-if="AssistantPanel"
        :get-context="getContext"
        :focus="assistantFocus"
        @close="assistantOpen = false"
      />
      <div v-else class="ai-missing">
        <p>The assistant is not available in this build.</p>
        <button @click="assistantOpen = false">Close</button>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.planner {
  display: grid;
  gap: 10px;
  max-width: 1800px;
  margin: 0 auto;
  min-width: 0;
}
@media (min-width: 721px) {
  .planner.with-drawer {
    margin-right: 436px;
  }
}
/* Wide screens: drawer and assistant sit side by side, the schedule keeps the rest. */
@media (min-width: 1500px) {
  .planner.with-assistant {
    margin-right: 476px;
  }
  .planner.with-drawer.with-assistant {
    margin-right: 912px;
  }
}
.sched {
  display: flex;
  flex-direction: column;
  min-width: 0;
  /* Tall enough to hold the evening; scroll the page and it fits under the site header. */
  height: max(560px, calc(100vh - var(--vp-nav-height, 64px) - 24px));
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  overflow: hidden;
}
@media (max-width: 720px) {
  /* The toolbar wraps on a phone; keep room for the schedule under it. */
  .sched {
    height: max(720px, calc(100vh - var(--vp-nav-height, 64px) - 24px));
  }
}
/* Full view: the planner covers the window and the schedule takes all the height. */
.planner.full {
  position: fixed;
  inset: 0;
  z-index: 100;
  max-width: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px 10px calc(8px + env(safe-area-inset-bottom, 0px));
  background: var(--vp-c-bg);
  overflow: hidden;
}
.planner.full > .bar,
.planner.full > .cond,
.planner.full > .legend {
  display: none;
}
.planner.full > * {
  flex: none;
}
.planner.full > .sched {
  flex: 1;
  min-height: 0;
  height: auto;
}
@media (min-width: 721px) {
  .planner.full :deep(.drawer),
  .planner.full .assistant {
    top: 0;
  }
}
.bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 20px;
  align-items: center;
  padding: 10px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}
.where,
.when {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  align-items: center;
}
.place {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}
.coords {
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}
.btns,
.actions {
  display: flex;
  gap: 6px;
  align-items: center;
}
.actions {
  margin-left: auto;
}
.pop-wrap {
  position: relative;
}
.pop {
  position: absolute;
  z-index: 40;
  top: calc(100% + 6px);
  left: 0;
  display: grid;
  gap: 8px;
  width: 240px;
  padding: 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
}
.pop label {
  display: grid;
  gap: 2px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.pop-actions {
  display: flex;
  gap: 6px;
}
input {
  padding: 4px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
}
.date {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}
.win {
  font-size: 12px;
  color: var(--vp-c-text-3);
}
button {
  padding: 4px 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  font-size: 12.5px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  cursor: pointer;
}
button:disabled {
  opacity: 0.6;
  cursor: default;
}
button.primary {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #fff;
}
button.ai {
  border-color: var(--ex-ai);
  background: var(--ex-ai-soft);
  color: var(--ex-ai);
  font-weight: 600;
}
button.ai[aria-pressed="true"] {
  background: var(--ex-ai);
  color: #fff;
}
.seg {
  display: inline-flex;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  overflow: hidden;
}
.seg button {
  border: 0;
  border-radius: 0;
  border-right: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-2);
}
.seg button:last-child {
  border-right: 0;
}
.seg button.on {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-weight: 600;
}
button:focus-visible,
input:focus-visible,
summary:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
.msg {
  margin: 0;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}
.msg.err {
  color: #dc2626;
}
.cond {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.chip {
  padding: 2px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  font-size: 12px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
.chip.soft,
.chip.sun {
  color: var(--vp-c-text-2);
}
.chip.err {
  border-color: var(--ex-possible);
  background: var(--ex-possible-soft);
}
.chip b {
  margin-right: 4px;
  color: var(--vp-c-text-3);
  font-weight: 600;
}
.legend {
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}
.legend summary {
  cursor: pointer;
  width: max-content;
}
.legend-body {
  padding: 4px 0 0 4px;
}
.legend-body p {
  margin: 4px 0;
  line-height: 1.5;
}
.keys {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
}
.k {
  display: inline-block;
  width: 22px;
  height: 10px;
  margin-right: 4px;
  vertical-align: -1px;
  border-radius: 2px;
  border: 1px solid var(--vp-c-divider);
}
.k.likely {
  background: var(--ex-likely);
}
.k.possible {
  background: var(--ex-possible);
}
.k.unlikely {
  background: var(--ex-unlikely);
}
.k.hatch {
  background: repeating-linear-gradient(135deg, var(--ex-unlikely-soft) 0 3px, transparent 3px 6px);
  border-style: dashed;
}
.k.night {
  background: var(--ex-night);
}
.assistant {
  position: fixed;
  z-index: 60;
  top: var(--vp-nav-height, 64px);
  right: 0;
  bottom: 0;
  width: min(460px, 100vw);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: var(--vp-c-bg);
  border-left: 2px solid var(--ex-ai);
  box-shadow: -8px 0 24px rgba(0, 0, 0, 0.15);
}
.assistant > :deep(*) {
  flex: 1;
  min-height: 0;
}
.ai-missing {
  padding: 20px;
  font-size: 13px;
}
@media (max-width: 720px) {
  .assistant {
    top: auto;
    left: 0;
    width: 100vw;
    height: 80vh;
    border-left: 0;
    border-top: 2px solid var(--ex-ai);
    border-radius: 14px 14px 0 0;
  }
  .actions {
    margin-left: 0;
  }
}
</style>
