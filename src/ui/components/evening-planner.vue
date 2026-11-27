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
import TimeBar from "./time-bar.vue";
import PopButton from "./pop-button.vue";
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
const helpOpen = ref(false);
const condOpen = ref(false);
const moreOpen = ref(false);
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
} = usePlace(DEFAULT_PLACE, store, () => (selection.value = undefined));
const imported = useImported(store, place);
const { measuredFm, measuredOther } = imported;
const { conditions, condLoading, condNotes, sunText, sunShort } = useConditions(
  place,
  win,
  config.live,
);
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
  else if (helpOpen.value) helpOpen.value = false;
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

const preset = computed(() => PRESETS.find((p) => p.id === presetId.value) ?? PRESETS[0]);
const isToday = computed(() => dateStr.value === dateInputValue(now.value));
const dayLabel = computed(() => (isToday.value ? "Today" : fmtDay(win.value.from)));
const quietMain = computed(() =>
  condNotes.value
    .filter((n) => n.id !== "weather")
    .map((n) => n.short)
    .join(" · "),
);
const warnNotes = computed(() => condNotes.value.filter((n) => n.warn));
const errorCount = computed(() => conditions.value.errors.length);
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
    <!-- context row -->
    <div class="ctx">
      <PopButton v-model:open="placeOpen" label="Place and time" btn-class="cbtn pill">
        <template #trigger>
          <span class="ellip" :class="{ off: !isToday }">
            {{ place.label }}
            <span class="hide-sm"> · {{ dayLabel }} · {{ preset.label }}</span>
            <span v-if="!isToday" class="show-sm"> · {{ dayLabel }}</span>
          </span>
          <span class="caret" aria-hidden="true" />
        </template>
        <section class="grp" aria-label="Where">
          <h4>Where</h4>
          <p class="where">
            <strong>{{ place.label }}</strong>
            <span class="coords">{{ place.lat.toFixed(2) }}°, {{ place.lon.toFixed(2) }}°</span>
          </p>
          <button type="button" :disabled="geoBusy" @click="useMyLocation">
            {{ geoBusy ? "Locating…" : "Use my location" }}
          </button>
          <form class="coord-form" @submit.prevent="applyManual">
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
            <label class="wide"
              >Name (optional) <input v-model="manual.label" placeholder="Home"
            /></label>
            <div class="row wide">
              <button type="submit" class="primary">Apply</button>
              <button
                v-if="place.source !== 'default'"
                type="button"
                @click="
                  setPlace(DEFAULT_PLACE);
                  placeOpen = false;
                "
              >
                {{ DEFAULT_PLACE.label.replace(" (default)", "") }}
              </button>
            </div>
          </form>
          <p v-if="geoMsg" class="msg" role="status">{{ geoMsg }}</p>
        </section>
        <section class="grp" aria-label="When">
          <h4>When</h4>
          <div class="row">
            <label class="date">Date <input v-model="dateStr" type="date" /></label>
            <button v-if="!isToday" type="button" @click="dateStr = dateInputValue(new Date())">
              Today
            </button>
          </div>
          <div class="seg" role="group" aria-label="Time window">
            <button
              v-for="p in PRESETS"
              :key="p.id"
              type="button"
              :class="{ on: presetId === p.id }"
              :aria-pressed="presetId === p.id"
              @click="presetId = p.id"
            >
              {{ p.label }}
            </button>
          </div>
          <span class="win">{{ windowText }}</span>
        </section>
      </PopButton>

      <PopButton v-model:open="condOpen" label="Conditions" btn-class="cbtn cond">
        <template #trigger>
          <span v-if="condLoading" class="dot" aria-label="Updating conditions" />
          <span class="ellip">
            <span class="quiet">
              <template v-if="quietMain">{{ quietMain }}</template>
              <span v-if="sunShort" :class="{ 'hide-sm': quietMain }">
                <template v-if="quietMain"> · </template>{{ sunShort }}
              </span>
              <template v-if="!quietMain && !sunShort">Conditions</template>
            </span>
            <span v-for="n in warnNotes" :key="n.id" class="warn"> · {{ n.text }}</span>
            <span v-if="errorCount" class="warn">
              · {{ errorCount }} {{ errorCount === 1 ? "source" : "sources" }} unavailable</span
            >
          </span>
        </template>
        <p v-for="n in condNotes" :key="n.id" class="line">{{ n.text }}</p>
        <p class="line">{{ sunText }}</p>
        <p v-for="(e, i) in conditions.errors" :key="'e' + i" class="line err">{{ e }}</p>
      </PopButton>

      <span class="grow" />

      <button
        type="button"
        class="cbtn help act-wide"
        aria-label="How to read this"
        :aria-expanded="helpOpen"
        @click="helpOpen = !helpOpen"
      >
        ?
      </button>
      <button
        v-if="receiver.importers.length"
        type="button"
        class="cbtn act-wide"
        @click="importOpen = true"
      >
        Import from radio
      </button>
      <button type="button" class="cbtn act-wide" @click="listOpen = true">
        My list ({{ list.length }})
      </button>
      <button type="button" class="cbtn ai" :aria-pressed="assistantOpen" @click="toggleAssistant">
        <span class="hide-sm">Ask the assistant</span><span class="show-sm">Ask</span>
      </button>
      <PopButton
        v-model:open="moreOpen"
        class="act-narrow"
        label="More"
        align="right"
        btn-class="cbtn more"
      >
        <template #trigger><span aria-hidden="true">⋯</span><span class="sr">More</span></template>
        <template #default="{ close }">
          <button
            v-if="receiver.importers.length"
            type="button"
            class="mi"
            @click="
              close();
              importOpen = true;
            "
          >
            Import from radio
          </button>
          <button
            type="button"
            class="mi"
            @click="
              close();
              listOpen = true;
            "
          >
            My list ({{ list.length }})
          </button>
          <button
            type="button"
            class="mi"
            @click="
              close();
              helpOpen = true;
            "
          >
            How to read this
          </button>
        </template>
      </PopButton>
    </div>

    <section v-if="helpOpen" class="legend" aria-label="How to read this">
      <button type="button" class="close" aria-label="Close" @click="helpOpen = false">×</button>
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
    </section>

    <p v-if="loadError" class="msg err">Could not load the schedule data: {{ loadError }}</p>
    <p v-if="computeError" class="msg err">Could not compute the schedule: {{ computeError }}</p>

    <section class="sched" aria-label="Schedule">
      <ViewBar v-model:view="view" :tuned-khz="tuned?.khz" @tune="tune">
        <FilterBar v-model="filters" v-bind="counts" :region-label="config.region.label" />
      </ViewBar>
      <TimeBar
        v-model:full="full"
        :window="win"
        :at="at"
        :live="live"
        :can-live="nowInWindow"
        @update:at="setAt"
        @live="goLive"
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
  display: flex;
  flex-direction: column;
  gap: 8px;
  /* Page padding above and below: 10px + 16px (8px + 8px on a phone). */
  height: calc(100dvh - var(--vp-nav-height, 64px) - 26px);
  max-width: 1800px;
  margin: 0 auto;
  min-width: 0;
}
.planner > * {
  flex: none;
}
@media (max-width: 720px) {
  .planner {
    height: calc(100dvh - var(--vp-nav-height, 64px) - 16px);
  }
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
/* Only the station list scrolls; the card never gets squeezed below 420px. */
.planner > .sched {
  flex: 1 0 420px;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  overflow: hidden;
}
/* Full view: the planner covers the window and the schedule takes all the height. */
.planner.full {
  position: fixed;
  inset: 0;
  z-index: 100;
  height: auto;
  max-width: none;
  padding: 8px 10px calc(8px + env(safe-area-inset-bottom, 0px));
  background: var(--vp-c-bg);
  overflow: hidden;
}
.planner.full > .ctx,
.planner.full > .legend {
  display: none;
}
.planner.full > .sched {
  flex: 1;
}
@media (min-width: 721px) {
  .planner.full :deep(.drawer),
  .planner.full .assistant {
    top: 0;
  }
}

/* ---- context row */
.ctx {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.grow {
  flex: 1;
}
.ctx :deep(.cbtn) {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  font-size: 12.5px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  cursor: pointer;
  white-space: nowrap;
}
.ctx :deep(.cbtn:hover) {
  border-color: var(--vp-c-text-3);
}
.ctx :deep(.ellip) {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ctx :deep(.pill) {
  max-width: 100%;
}
.ctx :deep(.caret) {
  flex: none;
  width: 5px;
  height: 5px;
  margin: -3px 1px 0 4px;
  border: solid var(--vp-c-text-3);
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(45deg);
}
.ctx :deep(.ellip.off) {
  color: var(--vp-c-brand-1);
}
.ctx :deep(.pill:has(.off)) {
  border-color: var(--vp-c-brand-1);
}
.ctx :deep(.cond) {
  max-width: 100%;
  border-color: transparent;
  background: transparent;
  color: var(--vp-c-text-2);
}
.ctx :deep(.cond:hover) {
  border-color: var(--vp-c-divider);
}
.ctx :deep(.warn) {
  color: var(--ex-possible);
  font-weight: 600;
}
.ctx :deep(.dot) {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--vp-c-text-3);
  animation: pulse 1.2s ease-in-out infinite;
}
@keyframes pulse {
  50% {
    opacity: 0.25;
  }
}
@media (prefers-reduced-motion: reduce) {
  .ctx :deep(.dot) {
    animation: none;
  }
}
.ctx :deep(.help) {
  width: 28px;
  padding: 0;
  justify-content: center;
  font-weight: 600;
}
.ctx :deep(.more) {
  padding: 0 12px;
  font-weight: 700;
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.show-sm {
  display: none;
}
.act-narrow {
  display: none;
}
@media (max-width: 720px) {
  .hide-sm,
  .act-wide {
    display: none !important;
  }
  .show-sm {
    display: inline;
  }
  .act-narrow {
    display: inline-flex;
  }
  .ctx :deep(.cbtn) {
    height: 36px;
  }
  /* Place, conditions and the actions share the row; the place pill shrinks first. */
  .ctx :deep(.pill) {
    flex: 0 1 auto;
  }
}

/* ---- popover contents */
.grp {
  display: grid;
  gap: 8px;
}
.grp + .grp {
  padding-top: 8px;
  border-top: 1px solid var(--vp-c-divider);
}
.grp h4 {
  margin: 0;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
}
.where {
  display: flex;
  flex-direction: column;
  margin: 0;
  line-height: 1.25;
}
.coords {
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}
.coord-form {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.coord-form label {
  display: grid;
  gap: 2px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.coord-form .wide {
  grid-column: 1 / -1;
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}
.line {
  margin: 0;
  line-height: 1.4;
}
.line.err {
  color: #dc2626;
}
.mi {
  width: 100%;
  min-height: 36px;
  text-align: left;
}
input {
  min-width: 0;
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
.ctx :deep(.ai) {
  border-color: var(--ex-ai);
  background: var(--ex-ai-soft);
  color: var(--ex-ai);
  font-weight: 600;
}
.ctx :deep(.ai[aria-pressed="true"]) {
  background: var(--ex-ai);
  color: #fff;
}
.seg {
  display: inline-flex;
  flex-wrap: wrap;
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
input:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
@media (max-width: 720px) {
  .grp button,
  .grp input {
    min-height: 36px;
  }
}
.msg {
  margin: 0;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}
.msg.err {
  color: #dc2626;
}

/* ---- legend */
.legend {
  position: relative;
  padding: 8px 36px 8px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}
.legend .close {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 24px;
  height: 24px;
  padding: 0;
  line-height: 1;
  font-size: 16px;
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
}
</style>
