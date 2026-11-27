<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from "vue";
import { withBase } from "vitepress";
import type {
  Activity,
  AssistantContext,
  Conditions,
  EibiDataset,
  FmStation,
  Place,
  Slot,
} from "../../domain/types.ts";
import { buildSlots, codeName, loadDataset } from "../../domain/schedule.ts";
import { predict } from "../../domain/propagation.ts";
import { buildActivities } from "../../domain/bands.ts";
import { fmFor } from "../../../regions/bavaria/fm.ts";
import { fetchConditions, summarizeConditions } from "../../app/conditions.ts";
import { sunTimes } from "../../domain/sun.ts";
import BandCalendar from "./band-calendar.vue";
import FilterBar from "./filter-bar.vue";
import SlotDrawer from "./slot-drawer.vue";
import MyListDialog from "./my-list-dialog.vue";
import {
  bestLevelOf,
  dateInputValue,
  defaultFilters,
  fmtDay,
  fmtLocal,
  isBeamedHere,
  LEVEL_RANK,
  loadJson,
  makeWindow,
  modeGroup,
  PRESETS,
  regionFor,
  saveJson,
  type Filters,
  type ListItem,
  type Selection,
} from "../helpers.ts";

const PLACE_KEY = "eibi-explorer:place";
const LIST_KEY = "eibi-explorer:list";
const DEFAULT_PLACE: Place = {
  lat: 48.1372,
  lon: 11.5756,
  label: "Munich (default)",
  source: "default",
};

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
const place = ref<Place>(DEFAULT_PLACE);
const dateStr = ref(dateInputValue(new Date()));
const presetId = ref("evening");
const filters = ref<Filters>(defaultFilters());
const now = ref(new Date());

const dataset = shallowRef<EibiDataset>();
const loadError = ref("");
const conditions = shallowRef<Conditions>({ fetched: "", errors: [] });
const condLoading = ref(false);
const slots = shallowRef<readonly Slot[]>([]);
const activities = shallowRef<readonly Activity[]>([]);
const computing = ref(false);
const computeError = ref("");

const selection = ref<Selection>();
const assistantOpen = ref(false);
const assistantEver = ref(false);
const assistantFocus = ref<Slot>();
const listOpen = ref(false);
const list = ref<ListItem[]>([]);
const geoMsg = ref("");
const geoBusy = ref(false);
const placeOpen = ref(false);
const manual = ref({ lat: "", lon: "", label: "" });

const win = computed(() =>
  makeWindow(dateStr.value, PRESETS.find((p) => p.id === presetId.value) ?? PRESETS[0]),
);
const winKey = computed(() => `${win.value.from.getTime()}-${win.value.to.getTime()}`);
const fm = computed<FmStation[]>(() => fmFor(place.value));

// ------------------------------------------------------------ lifecycle
let tick: ReturnType<typeof setInterval> | undefined;
onMounted(async () => {
  const saved = loadJson<Place>(PLACE_KEY);
  if (saved && Number.isFinite(saved.lat) && Number.isFinite(saved.lon)) place.value = saved;
  list.value = loadJson<ListItem[]>(LIST_KEY) ?? [];
  tick = setInterval(() => (now.value = new Date()), 60_000);
  window.addEventListener("keydown", onKey);
  try {
    dataset.value = await loadDataset(withBase("/data/eibi.json"));
  } catch (e) {
    loadError.value = e instanceof Error ? e.message : String(e);
  }
});
onBeforeUnmount(() => {
  clearInterval(tick);
  clearTimeout(slotTimer);
  clearTimeout(condTimer);
  window.removeEventListener("keydown", onKey);
});

function onKey(e: KeyboardEvent) {
  if (e.key !== "Escape") return;
  if (listOpen.value) listOpen.value = false;
  else if (placeOpen.value) placeOpen.value = false;
  else if (selection.value) selection.value = undefined;
}

// ------------------------------------------------------------ location
function setPlace(p: Place) {
  place.value = p;
  if (p.source !== "default") saveJson(PLACE_KEY, p);
  selection.value = undefined;
}
function useMyLocation() {
  geoMsg.value = "";
  if (!("geolocation" in navigator)) {
    geoMsg.value = "This browser has no geolocation. Enter coordinates instead.";
    return;
  }
  geoBusy.value = true;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      geoBusy.value = false;
      setPlace({
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
        label: "Browser location",
        source: "browser",
      });
    },
    (err) => {
      geoBusy.value = false;
      geoMsg.value =
        err.code === err.PERMISSION_DENIED
          ? "Location permission was denied. Enter coordinates instead."
          : err.code === err.TIMEOUT
            ? "Locating took too long. Try again or enter coordinates."
            : "Your position is not available. Enter coordinates instead.";
    },
    { timeout: 10_000, maximumAge: 600_000 },
  );
}
function applyManual() {
  const lat = Number(manual.value.lat);
  const lon = Number(manual.value.lon);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    Math.abs(lat) > 90 ||
    Math.abs(lon) > 180 ||
    manual.value.lat === "" ||
    manual.value.lon === ""
  ) {
    geoMsg.value = "Latitude must be between -90 and 90, longitude between -180 and 180.";
    return;
  }
  geoMsg.value = "";
  setPlace({ lat, lon, label: manual.value.label.trim() || "Custom location", source: "manual" });
  placeOpen.value = false;
}
function openPlace() {
  manual.value = {
    lat: place.value.lat.toFixed(4),
    lon: place.value.lon.toFixed(4),
    label: place.value.source === "manual" ? place.value.label : "",
  };
  placeOpen.value = !placeOpen.value;
}

// ------------------------------------------------- conditions and slots
let condTimer: ReturnType<typeof setTimeout> | undefined;
let condToken = 0;
watch(
  [place, winKey],
  () => {
    clearTimeout(condTimer);
    condTimer = setTimeout(async () => {
      const token = ++condToken;
      condLoading.value = true;
      try {
        const c = await fetchConditions(place.value, win.value);
        if (token === condToken) conditions.value = c;
      } catch (e) {
        if (token === condToken)
          conditions.value = {
            fetched: new Date().toISOString(),
            errors: [`Conditions unavailable: ${e instanceof Error ? e.message : e}`],
          };
      } finally {
        if (token === condToken) condLoading.value = false;
      }
    }, 400);
  },
  { immediate: true },
);

let slotTimer: ReturnType<typeof setTimeout> | undefined;
watch(assistantOpen, (o) => o && (assistantEver.value = true));
watch([dataset, place, winKey, conditions], () => {
  if (!dataset.value) return;
  clearTimeout(slotTimer);
  computing.value = true;
  slotTimer = setTimeout(() => {
    try {
      computeError.value = "";
      slots.value = buildSlots(dataset.value!, place.value, win.value, conditions.value, predict);
      activities.value = buildActivities(place.value, win.value, conditions.value);
    } catch (e) {
      computeError.value = e instanceof Error ? e.message : String(e);
    }
    computing.value = false;
  }, 180);
});

// ------------------------------------------------------------- filtering
const haystacks = new WeakMap<object, string>();
function hay(s: Slot): string {
  let h = haystacks.get(s.broadcast);
  if (h === undefined) {
    const c = dataset.value!.codes;
    const b = s.broadcast;
    h = [
      b.station,
      b.language,
      codeName(c.languages, b.language),
      codeName(c.countries, b.country),
      b.country,
      codeName(c.targets, b.target),
    ]
      .join(" ")
      .toLowerCase();
    haystacks.set(s.broadcast, h);
  }
  return h;
}
const region = computed(() => regionFor(place.value));

/** Everything but the audibility level, so the counts can show likely/possible. */
const pool = computed(() => {
  const ds = dataset.value;
  const f = filters.value;
  if (!ds) return [];
  const q = f.text.trim().toLowerCase();
  const langs = new Set(f.langs);
  return slots.value.filter((s) => {
    if (!f.modes[modeGroup(s.band.mode)]) return false;
    if (q && !hay(s).includes(q)) return false;
    if (langs.size && !langs.has(s.broadcast.language)) return false;
    if (f.beamed && !isBeamedHere(s, codeName(ds.codes.targets, s.broadcast.target), region.value))
      return false;
    return true;
  });
});
const minRank = computed(() =>
  filters.value.level === "likely" ? 2 : filters.value.level === "possible" ? 1 : 0,
);
const shownSlots = computed(() =>
  pool.value.filter((s) => LEVEL_RANK[s.bestLevel] >= minRank.value),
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

// ---------------------------------------------------------- conditions UI
const condLines = computed(() => {
  try {
    return summarizeConditions(conditions.value, win.value);
  } catch {
    return [];
  }
});
const sun = computed(() => {
  const from = win.value.from.getTime();
  const find = (k: "sunset" | "dusk" | "sunrise" | "dawn", after: number) => {
    let best: Date | undefined;
    for (let d = -1; d <= 2; d++) {
      const t = sunTimes(place.value.lat, place.value.lon, new Date(from + d * 86400_000))[k];
      if (t && t.getTime() >= after && (!best || t < best)) best = t;
    }
    return best;
  };
  const sunset = find("sunset", from - 6 * 3600_000);
  const dusk = find("dusk", from - 6 * 3600_000);
  const dawn = find("dawn", (dusk ?? sunset)?.getTime() ?? from);
  const f = (d?: Date) => (d ? fmtLocal(d) : "none");
  return `Sunset ${f(sunset)}, dusk ${f(dusk)}, dawn ${f(dawn)} local`;
});

// ----------------------------------------------------------- list, drawer
function addToList(it: ListItem) {
  if (list.value.some((i) => i.key === it.key)) return;
  list.value = [...list.value, it];
  saveJson(LIST_KEY, list.value);
}
function removeFromList(key: string) {
  list.value = list.value.filter((i) => i.key !== key);
  saveJson(LIST_KEY, list.value);
}
function clearList() {
  list.value = [];
  saveJson(LIST_KEY, list.value);
}
function select(s: Selection) {
  selection.value = s;
}
function selectSlot(slot: Slot) {
  selection.value = { kind: "slot", slot };
}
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
    dataset: dataset.value!,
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
const ready = computed(() => !!dataset.value);
</script>

<template>
  <div class="planner" :class="{ 'with-drawer': !!selection }">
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
                >Latitude <input v-model="manual.lat" inputmode="decimal" placeholder="48.1372"
              /></label>
              <label
                >Longitude <input v-model="manual.lon" inputmode="decimal" placeholder="11.5756"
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
                  Munich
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

    <FilterBar v-model="filters" v-bind="counts" :region="region" />

    <details class="legend">
      <summary>How to read this</summary>
      <div class="legend-body">
        <p>
          Each lane is a band; each row a frequency; each block a scheduled broadcast placed by
          local time (UTC beneath the axis). The colour under the block follows the estimated
          audibility over time at your location.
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

    <BandCalendar
      :window="win"
      :slots="shownSlots"
      :activities="shownActivities"
      :fm="shownFm"
      :fm-note="fm.length ? 'No FM station matches the filters' : undefined"
      :place="place"
      :modes="filters.modes"
      :selected="selection"
      :now="now"
      :loading="!ready || computing"
      @select="select"
    />
    <p v-if="ready && computing" class="msg" role="status">Calculating audibility…</p>
    <p v-if="!ready && !loadError" class="msg" role="status">Loading the EiBi schedule…</p>

    <SlotDrawer
      v-if="selection && dataset"
      :selection="selection"
      :all-slots="slots"
      :dataset="dataset"
      :place="place"
      :list="list"
      :can-ask="!!AssistantPanel"
      @close="selection = undefined"
      @add="addToList"
      @remove="removeFromList"
      @ask="askAbout"
      @select="selectSlot"
    />

    <MyListDialog
      v-if="listOpen"
      :items="list"
      @close="listOpen = false"
      @remove="removeFromList"
      @clear="clearList"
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
