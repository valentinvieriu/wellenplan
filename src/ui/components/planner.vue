<script setup lang="ts">
// The planner: bands and filters on the left, the stations in the middle (as a
// list, a timeline or a map), and one panel on the right for the details, My list and
// the assistant. The time, the place and the settings sit in the bar on top.
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from "vue";
import { withBase } from "vitepress";
import type { AssistantContext, Slot, Window } from "../../domain/types.ts";
import { BANDS } from "../../domain/bands.ts";
import { codeName, shortName } from "../../domain/schedule.ts";
import config from "../../../wellenplan.config.ts";
import { createStore } from "../../app/storage.ts";
import { fmSummary } from "../../app/fm.ts";
import { dialKey, type TuneTarget } from "../../app/radio-tune.ts";
import { listenMode } from "../../domain/schedule.ts";
import { usePlace } from "../composables/use-place.ts";
import { useAntenna } from "../composables/use-antenna.ts";
import { useConditions } from "../composables/use-conditions.ts";
import { usePlan } from "../composables/use-plan.ts";
import { useList } from "../composables/use-list.ts";
import { useImported } from "../composables/use-imported.ts";
import { useSettings } from "../composables/use-settings.ts";
import { provideSignalMap } from "../composables/use-signal-map.ts";
import { useRadio } from "../composables/use-radio.ts";
import { sampleAt } from "../dial.ts";
import { buildLanes, matchingLane, type GroupBy, type Lane } from "../lanes.ts";
import { isFresh, receives, targetOf, whatIsOn } from "../on-radio.ts";
import {
  activityKind,
  byFrequency,
  currentOrNext,
  isOnAir,
  languagesOf,
  laterRows,
  listItemOf,
  noiseTag,
  passes,
  rowsAt,
  showKind,
  sortRows,
  type Row,
  type ShowKind,
  type SortBy,
} from "../rows.ts";
import {
  bestLevelOf,
  defaultFilters,
  filtersChanged,
  fmtLocal,
  langShort,
  LEVEL_RANK,
  placeName,
  plural,
  windowAround,
  type Filters,
  type Selection,
} from "../helpers.ts";
import "../planner.css";
import BandRail, { type BandStats } from "./band-rail.vue";
import DetailsPanel from "./details-panel.vue";
import FindBox from "./find-box.vue";
import ImportDialog from "./import-dialog.vue";
import MapView from "./map-view.vue";
import MyListPanel from "./my-list-panel.vue";
import PlaceForm from "./place-form.vue";
import PopButton from "./pop-button.vue";
import RadioBar from "./radio-bar.vue";
import SettingsDialog from "./settings-dialog.vue";
import StationList from "./station-list.vue";
import TimeControls from "./time-controls.vue";
import TimelineView from "./timeline-view.vue";

const store = createStore(config.storagePrefix);
const DEFAULT_PLACE = config.region.defaultPlace;
const receiver = config.receiver;
const receiverName = receiver.shortLabel ?? receiver.label;

// The assistant code loads only when opened.
const assistantFailed = ref(false);
const AssistantPanel = config.assistant.providers.length
  ? defineAsyncComponent({
      loader: () => import("../../assistant/ui/assistant-panel.vue"),
      onError: (_e, _retry, fail) => {
        assistantFailed.value = true;
        fail();
      },
    })
  : undefined;

// ------------------------------------------------------------------- time
// Live follows the clock; any move pins a moment. The plan covers the hours
// around it and is worked out again only when the time leaves them (live: on
// the hour).
const now = ref(new Date());
const live = ref(true);
const pinned = ref(new Date());
const at = computed(() => (live.value ? now.value : pinned.value));
const win = shallowRef<Window>(windowAround(now.value));
function setWin(w: Window) {
  if (w.from.getTime() !== win.value.from.getTime()) win.value = w;
}
const inWin = (d: Date) => d >= win.value.from && d < win.value.to;
watch(now, (n) => {
  if (live.value) setWin(windowAround(n));
});
function setAt(d: Date) {
  pinned.value = d;
  live.value = false;
  if (!inWin(d)) setWin(windowAround(d));
}
/** A jump starts the plan again around its target, so the hours after it are in view. */
function jumpTo(d: Date) {
  pinned.value = d;
  live.value = false;
  setWin(windowAround(d));
}
function goLive() {
  now.value = new Date();
  live.value = true;
  setWin(windowAround(now.value));
}

// ------------------------------------------------------------------- data
const selection = shallowRef<Selection>();
const {
  place,
  geoMsg,
  geoBusy,
  placeOpen,
  manual,
  prefillManual,
  restore: restorePlace,
  resetPlace,
  useMyLocation,
  applyManual,
} = usePlace(DEFAULT_PLACE, store, () => (selection.value = undefined));
const imported = useImported(store, place);
const { measuredFm, measuredOther } = imported;
const measured = computed(() => measuredOther.value.map((s) => s.khz));
const {
  conditions,
  condLoading,
  condNotes,
  sunText,
  lightText,
  refresh: refreshConditions,
} = useConditions(place, win, at, config.live);
const {
  schedule,
  manifest,
  loadError,
  load,
  slots,
  activities,
  computing,
  computeError,
  fm,
  ready,
} = usePlan(place, win, conditions, config, measuredFm);
const {
  list,
  undoable,
  restore: restoreList,
  addToList,
  removeFromList,
  clearList,
  undoRemoval,
} = useList(store);
const antenna = useAntenna(config.antennas ?? [], store);
const settings = useSettings(store, { bands: config.planner?.groupBy ?? "receiver" });

const labels = computed(() => schedule.value?.labels ?? { lang: {}, country: {}, target: {} });
const langName = (code: string) => langShort(labels.value.lang, code);
const targetName = (code: string) => shortName(codeName(labels.value.target, code));

// ------------------------------------------------------------------ bands
const lanes = computed(() =>
  buildLanes({ bands: BANDS, presets: receiver.presets, groupBy: settings.bands }),
);
const laneId = ref<string>();
const lane = computed(() => lanes.value.groups.find((l) => l.id === laneId.value));
const everyBand = computed(() => lanes.value.groups.find((l) => l.catchAll));

// ---------------------------------------------------------------- filters
const filters = ref<Filters>(defaultFilters());
const searching = computed(() => !!filters.value.text.trim());
const minRank = computed(() => ({ all: 0, possible: 1, likely: 2 })[filters.value.level]);
const through = (f: Filters) =>
  schedule.value
    ? slots.value.filter((s) =>
        passes(s, f, labels.value, config.region.targetTags, f.beamed ? at.value : undefined),
      )
    : [];
/** What the filters let through, at any level; for the bands, whatever the search. */
const browse = computed(() => through({ ...filters.value, text: "" }));
const pool = computed(() => (searching.value ? through(filters.value) : browse.value));
const poolByKhz = computed(() => byFrequency(pool.value));
const allByKhz = computed(() => byFrequency(slots.value));
const rowsNow = computed(() => rowsAt(poolByKhz.value, allByKhz.value, at.value.getTime()));
const browseNow = computed(() =>
  searching.value
    ? rowsAt(byFrequency(browse.value), allByKhz.value, at.value.getTime())
    : rowsNow.value,
);
const later = computed(() => (searching.value ? laterRows(poolByKhz.value, at.value) : []));

const inLane = (l: Lane | undefined, khz: number, slot?: Slot) =>
  !l || lanes.value.membersOf(khz, slot?.band).some((m) => m.id === l.id);
/** A search looks through every band. */
const viewLane = computed(() => (searching.value ? undefined : lane.value));

const stats = computed(() => {
  const out = new Map<string, { likely: number; possible: number; near: number }>(
    lanes.value.groups.map((l) => [l.id, { likely: 0, possible: 0, near: 0 }]),
  );
  for (const r of browseNow.value) {
    if (r.top.level === "unlikely") continue;
    for (const l of lanes.value.membersOf(r.khz, r.top.slot.band)) out.get(l.id)![r.top.level]++;
  }
  const near = fm.value.filter((s) => s.transmitter?.proximity === "near").length;
  for (const l of lanes.value.groups) if (l.fm) out.get(l.id)!.near = near;
  return out as ReadonlyMap<string, BandStats>;
});
/** The band with the most to hear now, FM and the catch-all aside. */
const bestLane = computed(() => {
  let best: Lane | undefined;
  for (const l of lanes.value.groups) {
    if (l.catchAll || l.fm) continue;
    const n = stats.value.get(l.id)!.likely;
    if (n && (!best || n > stats.value.get(best.id)!.likely)) best = l;
  }
  return best;
});
// The first plan opens on the best band.
watch([slots, bestLane], () => {
  if (!laneId.value && slots.value.length) {
    laneId.value = (bestLane.value ?? everyBand.value ?? lanes.value.groups[0])?.id;
  }
});
function pickLane(l: Lane) {
  laneId.value = l.id;
  if (searching.value) filters.value = { ...filters.value, text: "" };
  const s = mapSession.station.value;
  if (s && !inLane(l, s.khz, s.sel.kind === "slot" ? s.sel.slot : undefined))
    selection.value = undefined;
}
/** The other band list: stay at the same place on the dial. */
function setBands(by: GroupBy) {
  const old = lane.value;
  settings.bands = by;
  laneId.value = matchingLane(old, lanes.value, (l) => stats.value.get(l.id)?.likely ?? 0)?.id;
}

const rows = computed<Row[]>(() =>
  sortRows(
    rowsNow.value.filter((r) => inLane(viewLane.value, r.khz, r.top.slot)),
    sort.value,
  ),
);
/** The timeline's frequencies: those of the band with something at the chosen level. */
const timelineRows = computed(() => {
  const out = new Map<number, readonly Slot[]>();
  for (const [khz, list] of poolByKhz.value)
    if (inLane(viewLane.value, khz, list[0])) out.set(khz, list);
  return out;
});
const q = computed(() => filters.value.text.trim().toLowerCase());
const shownActivities = computed(() => {
  const f = filters.value;
  if (f.langs.length || f.beamed || viewLane.value?.fm) return [];
  return activities.value.filter(
    (a) =>
      (q.value
        ? `${a.label} ${a.note}`.toLowerCase().includes(q.value)
        : f.show[activityKind(a)] && inActivityLane(a)) &&
      LEVEL_RANK[bestLevelOf(a.samples)] >= minRank.value,
  );
});
const inActivityLane = (a: (typeof activities.value)[number]) =>
  !lane.value || lanes.value.membersOf(a.fromKhz, a.band).some((l) => l.id === lane.value!.id);
const shownFm = computed(() => {
  const l = viewLane.value;
  if (l ? !l.fm : !q.value) return [];
  const found = fm.value.filter(
    (s) => !q.value || `${s.name} ${fmSummary(s)} ${s.note ?? ""}`.toLowerCase().includes(q.value),
  );
  const far = (s: (typeof found)[number]) => s.transmitter?.distanceKm ?? Infinity;
  return found.toSorted((a, b) => (sort.value === "best" ? far(a) - far(b) : 0) || a.mhz - b.mhz);
});

/** Frequencies on air in the band in view, for each kind of station. */
const counts = computed(() => {
  const out: Record<ShowKind, number> = { broadcast: 0, utility: 0, amateur: 0, noise: 0 };
  const t = at.value.getTime();
  for (const [khz, all] of allByKhz.value) {
    if (!inLane(viewLane.value, khz, all[0])) continue;
    const kinds = new Set<ShowKind>();
    for (const s of all) {
      if (s.from.getTime() > t || t >= s.to.getTime()) continue;
      const level = sampleAt(s.samples, t)?.prediction.level ?? "unlikely";
      if (LEVEL_RANK[level] >= minRank.value) kinds.add(showKind(s.broadcast.service));
    }
    for (const k of kinds) out[k]++;
  }
  for (const a of activities.value) if (inActivityLane(a)) out[activityKind(a)]++;
  return out;
});
const languages = computed(() =>
  languagesOf(
    slots.value.filter((s) => !s.broadcast.service && s.bestLevel !== "unlikely"),
    labels.value.lang,
  ).filter((l) => l.label && l.label in labels.value.lang === false),
);
function resetFilters() {
  filters.value = { ...defaultFilters(), text: filters.value.text };
}

// ------------------------------------------------------------------- view
const VIEWS = { list: "List", timeline: "Timeline", map: "Map" } as const;
const view = ref<keyof typeof VIEWS>("list");
const sort = ref<SortBy>("best");
const zoom = ref<6 | 12>(6);
const full = ref(false);
const HOUR = 3_600_000;
/** The part of the plan the timeline shows; it moves on when the time leaves it. */
const zoomFrom = ref(0);
watch(
  [at, win, zoom],
  () => {
    const [w0, w1] = [win.value.from.getTime(), win.value.to.getTime()];
    const t = at.value.getTime();
    const size = zoom.value * HOUR;
    const ok = zoomFrom.value >= w0 && zoomFrom.value + size <= w1;
    if (ok && t >= zoomFrom.value && t < zoomFrom.value + size) return;
    const top = Math.floor((t - w0) / HOUR) * HOUR + w0 - HOUR;
    zoomFrom.value = Math.max(w0, Math.min(w1 - size, top));
  },
  { immediate: true },
);
const zoomWin = computed<Window>(() => ({
  from: new Date(zoomFrom.value),
  to: new Date(zoomFrom.value + zoom.value * HOUR),
}));
/** Ends a heading: "Likely on SW2", "Likely for “BBC”". */
const where = computed(() => {
  if (searching.value) return `for “${filters.value.text.trim()}”`;
  return `on ${lane.value?.catchAll ? "every band" : (lane.value?.label ?? "this band")}`;
});
const mapSession = provideSignalMap({
  selection,
  schedule,
  place,
  at,
  view,
  byKhz: allByKhz,
  fm,
  band: where,
});
const bandOf = computed(() =>
  !viewLane.value || viewLane.value.catchAll ? (khz: number) => lanes.value.laneOf(khz) : undefined,
);
/** Frequencies of a search at the chosen level. */
const audible = computed(() => ({
  now: rows.value.filter((r) => LEVEL_RANK[r.top.level] >= minRank.value).length,
  later: later.value.filter((s) => LEVEL_RANK[s.bestLevel] >= minRank.value).length,
}));
const empty = computed(
  () =>
    !!schedule.value &&
    !computing.value &&
    !(view.value === "map" && (mapSession.signal.value || mapSession.comparing.value)) &&
    !shownFm.value.length &&
    !shownActivities.value.length &&
    (view.value !== "timeline"
      ? !audible.value.now && !audible.value.later
      : ![...timelineRows.value.values()].some((l) =>
          l.some((s) => LEVEL_RANK[s.bestLevel] >= minRank.value),
        )),
);
/** Signals below the chosen level, now or later. */
const weaker = computed(() => rows.value.length + later.value.length);

// -------------------------------------------------------------- selection
const detailsPane = ref<HTMLElement>();
const tab = ref<"details" | "list" | "assistant">("details");
watch([view, mapSession.playing], ([v, playing], [previous]) => {
  if (v !== "map" || (!playing && v === previous)) return;
  if (playing) tab.value = "details";
  if (detailsPane.value) detailsPane.value.scrollTop = 0;
});
const assistantEver = ref(false);
const assistantFocus = shallowRef<Slot>();
const assistant = ref<{ focusInput?(): void; openSettings?(): void }>();
/** An airing to select once the plan around it is ready. */
let pending: { khz: number; station: string; lang: string } | undefined;

function select(sel: Selection) {
  if (detailsPane.value) detailsPane.value.scrollTop = 0;
  selection.value = sel;
  tab.value = "details";
  reveal(sel);
  if (follow.value) followTo(sel);
  // On narrow screens the panel sits below the entire band list.
  if (view.value !== "map" && window.matchMedia("(max-width: 700px)").matches)
    void nextTick(() => detailsPane.value?.parentElement?.scrollIntoView({ block: "start" }));
}
/** The band list follows a selection made elsewhere (find box, panel, assistant). */
function reveal(sel: Selection) {
  if (searching.value || !lane.value) return;
  const khz =
    sel.kind === "slot"
      ? sel.slot.broadcast.khz
      : sel.kind === "fm"
        ? Math.round(sel.station.mhz * 1000)
        : sel.kind === "activity"
          ? sel.activity.fromKhz
          : sel.khz;
  const known =
    sel.kind === "slot" ? sel.slot.band : sel.kind === "activity" ? sel.activity.band : undefined;
  if (lanes.value.membersOf(khz, known).some((l) => l.id === laneId.value)) return;
  const to = lanes.value.laneOf(khz, known);
  if (to) laneId.value = to.id;
}
function jumpToAiring(a: { khz: number; station: string; lang: string; at: Date }) {
  pending = a;
  jumpTo(a.at);
}
// New slot objects after each calculation: find the same broadcast in the new
// plan, on air at the selected time if it can be, or keep the old one.
watch([slots, activities], ([ss, acts]) => {
  if (asked) return showOnRadio();
  const sel = selection.value;
  const like = (b: { khz: number; station: string; lang: string }) =>
    ss.filter(
      (s) =>
        s.broadcast.khz === b.khz &&
        s.broadcast.station === b.station &&
        s.broadcast.lang === b.lang,
    );
  if (pending) {
    const next = currentOrNext(like(pending), at.value);
    pending = undefined;
    if (next) return select({ kind: "slot", slot: next });
  }
  if (sel?.kind === "slot") {
    const same = like(sel.slot.broadcast);
    const next =
      same.find(
        (s) =>
          s.broadcast.id === sel.slot.broadcast.id && s.from < sel.slot.to && s.to > sel.slot.from,
      ) ??
      same.find(
        (s) =>
          s.broadcast.siteKey === sel.slot.broadcast.siteKey &&
          s.from < sel.slot.to &&
          s.to > sel.slot.from,
      ) ??
      currentOrNext(same, at.value);
    if (next) selection.value = { kind: "slot", slot: next };
  } else if (sel?.kind === "activity") {
    const next = acts.find((x) => x.id === sel.activity.id);
    if (next) selection.value = { kind: "activity", activity: next };
  }
});

const listKeys = computed(() => new Set(list.value.map((i) => i.key)));
const inList = (sel: Selection) => listKeys.value.has(listItemOf(sel)?.key ?? "");
function star(sel: Selection) {
  const item = listItemOf(sel);
  if (!item) return;
  if (listKeys.value.has(item.key)) removeFromList(item.key);
  else addToList(item);
}
/** What to try first, while nothing is selected: each station once, two a band at most. */
const top = computed(() => {
  const stations = new Set<string>();
  const perBand = new Map<string, number>();
  return sortRows(
    browseNow.value.filter((r) => r.top.level === "likely"),
    "best",
  )
    .filter((r) => {
      const { broadcast, band } = r.top.slot;
      const id = lanes.value.laneOf(r.khz, band)?.id ?? "";
      const n = perBand.get(id) ?? 0;
      if (n >= 2 || stations.has(broadcast.station)) return false;
      perBand.set(id, n + 1);
      stations.add(broadcast.station);
      return true;
    })
    .slice(0, 6);
});

// -------------------------------------------------------------- the radio
// An extra: without a radio (or a browser that can reach one) nothing here
// shows, and the planner is the same. Radio Control shares the connection.
// Local copies only, like Radio Control itself.
const radio = useRadio(receiver, store, import.meta.env.DEV);
const canTune = computed(() => radio.enabled && radio.supported && !!radio.link?.tune);
const onRadio = computed(() =>
  radio.here && !radio.surveying ? dialKey(radio.here.status) : undefined,
);
const freshReadings = computed(
  () => new Map([...radio.readings].filter(([, r]) => isFresh(r, now.value.getTime()))),
);
/** What the plan has where the radio is, while the plan covers the present. */
const playing = computed(() => {
  if (!radio.here || !ready.value || !inWin(now.value)) return undefined;
  const plan = { slots: slots.value, activities: activities.value, fm: fm.value };
  const sel = whatIsOn(radio.here.status, plan, now.value.getTime());
  return sel.kind === "khz" ? undefined : sel;
});
/** The row to mark: the knob may stop a little beside the station. */
const marked = computed(() =>
  onRadio.value && playing.value ? dialKey(targetOf(playing.value)) : onRadio.value,
);

/** The radio goes where the listener clicks. Off until asked for: every change can be heard. */
const follow = ref(false);
let followTimer: ReturnType<typeof setTimeout> | undefined;
/** Waits a moment, so that walking down the list with the arrow keys tunes once, at the end. */
function followTo(sel: Selection) {
  clearTimeout(followTimer);
  followTimer = setTimeout(() => {
    const target = targetOf(sel);
    if (!follow.value || !radio.connected || !receives(receiver, target)) return;
    if (sel.kind === "slot" && !isOnAir(sel.slot, new Date())) return;
    if (!radio.isOn(target)) void radio.tune(target);
  }, 400);
}
watch(
  () => radio.connected,
  (on) => on || (follow.value = false),
);
watch(follow, (on) => on && selection.value && followTo(selection.value));

/** The radio was asked where it is; its answer waits for the plan of the present. */
let asked = false;
async function whatIsThis() {
  if (!radio.connected || radio.busy || !(await radio.refresh())) return;
  const before = win.value;
  goLive();
  if (win.value === before && !computing.value) showOnRadio();
  else asked = true;
}
function showOnRadio() {
  asked = false;
  if (!radio.here) return;
  const sel = playing.value ?? { kind: "khz" as const, khz: radio.here.status.khz };
  if (searching.value) filters.value = { ...filters.value, text: "" };
  selection.value = sel;
  tab.value = "details";
  reveal(sel);
}

/** A check of the band stops here: about five seconds for each station. */
const MAX_CHECK = 15;
const checkable = computed<TuneTarget[]>(() => {
  const l = viewLane.value;
  const { signal, signalModes } = radio.link ?? {};
  if (!live.value || !signal || !(signalModes?.includes("AM") ?? true)) return [];
  if (!l || l.fm || l.catchAll) return [];
  return sortRows(
    rowsNow.value.filter(({ khz, top: { slot, level } }) => {
      const b = slot.broadcast;
      return (
        level !== "unlikely" &&
        listenMode(b) === "AM" &&
        !noiseTag(b.service) &&
        inLane(l, khz, slot)
      );
    }),
    "best",
  )
    .slice(0, MAX_CHECK)
    .map((r) => ({ khz: r.khz, mode: "AM" as const }))
    .toSorted((a, b) => a.khz - b.khz);
});
async function checkBand() {
  const targets = checkable.value;
  const name = viewLane.value?.label;
  const since = Date.now();
  if (!(await radio.survey(targets))) return;
  const done = targets.map((t) => radio.readings.get(dialKey(t))).filter((r) => r && r.at >= since);
  if (!done.length) return;
  const heard = done.filter((r) => r!.snr > 0).length;
  radio.tell(
    `${name}: a signal on ${heard} of ${plural(done.length, "frequency", "frequencies")}. The Radio column shows each. The USB cable adds noise, so on battery you may hear more.`,
  );
}

// -------------------------------------------------------------- assistant
const picks = shallowRef<readonly Slot[]>([]);
const onlyPicks = ref(false);
const pickKeys = computed(
  () => new Set(picks.value.map((s) => `${s.broadcast.station}@${s.broadcast.khz}`)),
);
const pickRows = computed(() =>
  onlyPicks.value
    ? rowsNow.value.filter((r) => picks.value.some((s) => s.broadcast.khz === r.khz))
    : [],
);
async function openAssistant(focus?: Slot) {
  assistantEver.value = true;
  tab.value = "assistant";
  assistantFocus.value = focus;
  await nextTick();
  assistant.value?.focusInput?.();
}
function setTab(t: typeof tab.value) {
  if (t !== "assistant") return void (tab.value = t);
  void openAssistant(selection.value?.kind === "slot" ? selection.value.slot : undefined);
}
function assistantSettings() {
  settingsOpen.value = false;
  assistantEver.value = true;
  tab.value = "assistant";
  wantSettings.value = true;
}
const wantSettings = ref(false);
watch(
  [assistant, wantSettings],
  () => {
    if (!wantSettings.value || !assistant.value?.openSettings) return;
    wantSettings.value = false;
    assistant.value.openSettings();
  },
  { flush: "post" },
);
const contextLabel = computed(() =>
  [fmtLocal(at.value), viewLane.value?.catchAll ? "every band" : viewLane.value?.label]
    .filter(Boolean)
    .join(", "),
);
function addSlots(ss: readonly Slot[]) {
  addToList(...ss.map((slot) => listItemOf({ kind: "slot", slot })!));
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
    focus: assistantFocus.value,
    at: at.value,
  };
}
const TABS = computed(() => [
  { id: "details" as const, label: "Details" },
  {
    id: "list" as const,
    label: list.value.length ? `My list (${list.value.length})` : "My list",
  },
  ...(AssistantPanel ? [{ id: "assistant" as const, label: "Assistant" }] : []),
]);
function onTabKey(e: KeyboardEvent, i: number) {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const n = TABS.value.length;
  const next = TABS.value[(i + step + n) % n];
  tab.value = next.id;
  if (next.id === "assistant") assistantEver.value = true;
  document.getElementById(`pl-tab-${next.id}`)?.focus();
}

// -------------------------------------------------------------- top bar
const importOpen = ref(false);
const settingsOpen = ref(false);
watch(settingsOpen, (o) => o && prefillManual());
const condOpen = ref(false);
const helpOpen = ref(false);
const find = ref<InstanceType<typeof FindBox>>();
/** "quiet sky (SFI 88, Kp 0.7)" */
const sky = computed(() => {
  const { sfi, kp } = conditions.value;
  const numbers = [
    sfi === undefined ? "" : `SFI ${Math.round(sfi)}`,
    kp === undefined ? "" : `Kp ${kp.toFixed(1)}`,
  ].filter(Boolean);
  if (!numbers.length) return "";
  const word =
    kp === undefined
      ? "solar flux"
      : kp < 3
        ? "quiet sky"
        : kp < 4
          ? "unsettled sky"
          : kp < 5
            ? "active sky"
            : "geomagnetic storm";
  return `${word} (${numbers.join(", ")})`;
});
const warnings = computed(() => condNotes.value.filter((n) => n.warn && n.id === "weather"));
const missing = computed(() => conditions.value.errors.length > 0);

// -------------------------------------------------------------- lifecycle
let tick: ReturnType<typeof setInterval> | undefined;
/** A tab coming back from the background catches up with the clock at once. */
function onVisible() {
  if (document.visibilityState === "visible") now.value = new Date();
}
/** Keys meant for the browser or an open window. */
const elsewhere = (e: KeyboardEvent) =>
  e.metaKey || e.ctrlKey || e.altKey || !!document.querySelector("dialog[open]");
const typingIn = (e: KeyboardEvent) =>
  !!(e.target as HTMLElement | null)?.closest?.(
    "input:not([type=checkbox], [type=radio], [type=range]), textarea, select, [contenteditable]",
  );
function onKey(e: KeyboardEvent) {
  if (elsewhere(e)) return;
  if (e.key === "Escape") {
    if (mapSession.playing.value) mapSession.stop();
    else if (view.value === "map" && mapSession.mode.value !== "band") mapSession.back();
    else if (selection.value && tab.value === "details") selection.value = undefined;
    else if (full.value) full.value = false;
  } else if (typingIn(e)) return;
  else if (e.key === "f" || e.key === "F") full.value = !full.value;
  else if (!radio.connected) return;
  else if (e.key === "w" || e.key === "W") void whatIsThis();
  else if ((e.key === "t" || e.key === "T") && selection.value) {
    const target = targetOf(selection.value);
    if (receives(receiver, target)) void radio.tune(target);
  }
}
/** "/" goes to the find box. The site's own search listens for it too, so this runs first. */
function onSlash(e: KeyboardEvent) {
  if (e.key !== "/" || elsewhere(e) || typingIn(e)) return;
  e.preventDefault();
  e.stopPropagation();
  find.value?.focus();
}
onMounted(() => {
  restorePlace();
  restoreList();
  antenna.restore();
  imported.restore();
  settings.restore();
  const seen = store.get<string>("view");
  if (seen === "timeline" || seen === "map") view.value = seen;
  if (store.get<string>("sort") === "dial") sort.value = "dial";
  if (store.get<number>("zoom") === 12) zoom.value = 12;
  full.value = store.get<boolean>("full") === true;
  tick = setInterval(() => (now.value = new Date()), 60_000);
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("keydown", onKey);
  window.addEventListener("keydown", onSlash, { capture: true });
  // The home page and the README link here.
  if (location.hash === "#assistant") void openAssistant();
});
onBeforeUnmount(() => {
  clearInterval(tick);
  clearTimeout(followTimer);
  document.removeEventListener("visibilitychange", onVisible);
  window.removeEventListener("keydown", onKey);
  window.removeEventListener("keydown", onSlash, { capture: true });
});
watch(view, (v) => store.set("view", v));
watch(sort, (v) => store.set("sort", v));
watch(zoom, (v) => store.set("zoom", v));
watch(full, (v) => store.set("full", v));
</script>

<template>
  <div class="planner" :class="{ full, mapping: view === 'map' }">
    <!-- top bar -->
    <div class="bar">
      <PopButton v-model:open="placeOpen" label="Place" btn-class="pl-btn">
        <template #trigger>
          <span class="place">{{ placeName(place.label) }}</span>
          <span class="pl-caret" aria-hidden="true" />
        </template>
        <PlaceForm
          v-model:manual="manual"
          class="place-pop"
          :place="place"
          :default-place="DEFAULT_PLACE"
          :busy="geoBusy"
          :message="geoMsg"
          @locate="useMyLocation"
          @apply="applyManual"
          @reset="resetPlace"
        />
      </PopButton>
      <span class="sep" aria-hidden="true" />
      <TimeControls
        :window="win"
        :at="at"
        :live="live"
        :now="now"
        @update:at="setAt"
        @live="goLive"
        @jump="jumpTo"
      />
      <span class="grow" />
      <button
        v-if="canTune && !radio.connected"
        type="button"
        class="pl-btn"
        :disabled="radio.connecting"
        :title="`Tune your ${receiverName} from here over its USB cable${radio.granted ? '. It is plugged in' : ''}`"
        @click="radio.connect()"
      >
        <i v-if="radio.granted" class="found" aria-hidden="true" />
        Connect radio
      </button>
      <PopButton
        v-model:open="condOpen"
        label="Conditions"
        align="right"
        btn-class="pl-btn quiet cond"
      >
        <template #trigger>
          <span class="ellip">
            {{ lightText }}
            <span v-if="sky" class="pl-muted">· {{ sky }}</span>
            <span v-else-if="condLoading" class="pl-muted">· checking the sky…</span>
            <b v-for="n in warnings" :key="n.id" class="warn"> · {{ n.short }}</b>
            <b v-if="missing" class="warn"> · some data missing</b>
          </span>
          <span class="pl-caret" aria-hidden="true" />
        </template>
        <p v-for="n in condNotes" :key="n.id">{{ n.text }}</p>
        <p>{{ sunText }}</p>
        <template v-if="missing">
          <p class="pl-note">
            Not loaded: {{ conditions.errors.join("; ") }}. The plan works without it, with average
            values.
          </p>
          <button type="button" class="pl-btn" :disabled="condLoading" @click="refreshConditions">
            {{ condLoading ? "Trying…" : "Try again" }}
          </button>
        </template>
      </PopButton>
      <PopButton
        v-model:open="helpOpen"
        label="How to read this"
        align="right"
        btn-class="pl-btn square"
      >
        <template #trigger
          ><span aria-hidden="true">?</span><span class="sr">How to read this</span></template
        >
        <div class="legend">
          <p>
            Every row is a frequency. The number is the forecast for your place and time, from 0 to
            100. It is an estimate from the schedule and a simple model, not a promise.
          </p>
          <ul>
            <li><i class="pl-lvl" /> <b>Likely</b> 65 and more</li>
            <li><i class="pl-lvl possible" /> <b>Possible</b> 40 to 64</li>
            <li><i class="pl-lvl unlikely" /> <b>Unlikely</b> below 40</li>
            <li><i class="line" /> The selected time. Drag it in the hours above the list.</li>
          </ul>
          <p>
            "Close call": two stations are within 10 points, so either may win. The language tells
            you which one it is.
          </p>
          <p class="pl-muted">
            <kbd>/</kbd> find, <kbd>↑</kbd> <kbd>↓</kbd> walk the list, <kbd>F</kbd> full view,
            <kbd>Esc</kbd> close<template v-if="radio.connected"
              >, <kbd>T</kbd> tune the radio, <kbd>W</kbd> what is this?</template
            >
          </p>
          <p>
            <a :href="withBase('/planner/using-the-planner')">Manual</a>
            <a :href="withBase('/planner/how-we-calculate')">How we calculate</a>
          </p>
        </div>
      </PopButton>
      <button
        type="button"
        class="pl-btn square"
        aria-label="Settings"
        title="Settings: bands, place, antenna, assistant"
        @click="settingsOpen = true"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M2 4.5h5M11 4.5h3M2 11.5h3M9 11.5h5"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          />
          <circle cx="9" cy="4.5" r="1.9" fill="none" stroke="currentColor" stroke-width="1.5" />
          <circle cx="7" cy="11.5" r="1.9" fill="none" stroke="currentColor" stroke-width="1.5" />
        </svg>
      </button>
      <button
        type="button"
        class="pl-btn square"
        :aria-pressed="full"
        :aria-label="full ? 'Leave the full view' : 'Full view'"
        title="Fill the window (F)"
        @click="full = !full"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M9.5 2.5h4v4M13.5 2.5l-4.5 4.5M6.5 13.5h-4v-4M2.5 13.5 7 9"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>

    <RadioBar
      v-if="canTune && (radio.connected || radio.connecting || radio.lost || radio.error)"
      v-model:follow="follow"
      :radio="radio"
      :station="playing && listItemOf(playing)?.label"
      :check="checkable.length ? { label: viewLane!.label, count: checkable.length } : undefined"
      @show="showOnRadio"
      @what="whatIsThis"
      @check="checkBand"
    />

    <div class="panes">
      <BandRail
        v-model:filters="filters"
        class="left"
        :by="settings.bands"
        :lanes="lanes"
        :stats="stats"
        :lane="viewLane"
        :at="at"
        :receiver-name="receiver.presets?.length ? receiverName : undefined"
        :counts="counts"
        :languages="languages"
        :region-label="config.region.label"
        @update:by="setBands"
        @pick="pickLane"
        @reset="resetFilters"
      />

      <main class="mid" aria-label="Stations">
        <div class="tools">
          <FindBox
            ref="find"
            :slots="slots"
            :fm="fm"
            :schedule="schedule"
            :window="win"
            :at="at"
            :applied="filters.text"
            :lang-name="langName"
            :target-name="targetName"
            @select="select"
            @jump="jumpToAiring"
            @apply="filters = { ...filters, text: $event }"
          />
          <div class="pl-seg" role="group" aria-label="View">
            <button
              v-for="(label, v) in VIEWS"
              :key="v"
              type="button"
              :aria-pressed="view === v"
              @click="view = v"
            >
              {{ label }}
            </button>
          </div>
          <select v-if="view === 'list'" v-model="sort" class="pl-input sort" aria-label="Order">
            <option value="best">Best first</option>
            <option value="dial">Dial order</option>
          </select>
          <div v-else-if="view === 'timeline'" class="hours" role="group" aria-label="Hours shown">
            <button
              v-for="h in [6, 12] as const"
              :key="h"
              type="button"
              class="pl-btn"
              :aria-pressed="zoom === h"
              @click="zoom = h"
            >
              {{ h }} h
            </button>
          </div>
        </div>

        <div v-if="onlyPicks && picks.length" class="strip">
          <span
            ><b>The assistant's picks</b>
            <span class="pl-muted">, {{ pickRows.length }} on air at {{ fmtLocal(at) }}</span></span
          >
          <button type="button" class="pl-btn chip" @click="onlyPicks = false">Show all</button>
        </div>
        <div v-else-if="searching" class="strip">
          <span
            ><b>“{{ filters.text.trim() }}”</b>
            <span class="pl-muted"
              >, every band and kind of station: {{ audible.now }} on air at {{ fmtLocal(at)
              }}<template v-if="view !== 'timeline'">, {{ audible.later }} later</template></span
            ></span
          >
          <button type="button" class="pl-btn chip" @click="filters = { ...filters, text: '' }">
            Clear search
          </button>
        </div>

        <!-- states -->
        <div v-if="loadError" class="state" role="alert">
          <h2>The schedule did not load</h2>
          <p>
            Without the station list nothing can be ranked. Your list, place and settings are kept.
          </p>
          <p class="pl-muted">{{ loadError }}</p>
          <div>
            <button type="button" class="pl-btn primary" @click="load">Try again</button>
            <button type="button" class="pl-btn" @click="tab = 'list'">Open my list</button>
          </div>
        </div>
        <div v-else-if="computeError" class="state" role="alert">
          <h2>The forecast could not be worked out</h2>
          <p class="pl-muted">{{ computeError }}</p>
        </div>
        <div v-else-if="!ready || (computing && !slots.length)" class="state" role="status">
          <p class="pl-muted">
            {{ ready ? "Working out what you can hear" : "Loading the schedule"
            }}<template v-if="!ready && manifest">
              ({{ manifest.sources.map((s) => s.meta.name).join(", ") }})</template
            >…
          </p>
        </div>
        <div v-else-if="empty && searching && !weaker" class="state">
          <h2>Nothing {{ where }} in these hours</h2>
          <p>
            No station, language, country or target area between {{ fmtLocal(win.from) }} and
            {{ fmtLocal(win.to) }} contains this text. The find box also looks through the next
            seven days.
          </p>
          <div>
            <button type="button" class="pl-btn primary" @click="find?.focus()">
              Look at other days
            </button>
            <button type="button" class="pl-btn" @click="filters = { ...filters, text: '' }">
              Clear search
            </button>
          </div>
        </div>
        <div v-else-if="empty" class="state">
          <h2>
            Nothing {{ filters.level === "likely" ? "likely" : "audible" }} {{ where }}
            <template v-if="view !== 'timeline'">at {{ fmtLocal(at) }}</template>
          </h2>
          <p v-if="bestLane && bestLane.id !== lane?.id">
            The best band at this hour is {{ bestLane.label
            }}<template v-if="bestLane.other">, {{ bestLane.other }},</template> with
            {{ plural(stats.get(bestLane.id)!.likely, "likely station") }}.
          </p>
          <p v-else-if="lane?.ham">
            Tick “Amateur bands” on the left to see the activity on this band.
          </p>
          <div>
            <button
              v-if="bestLane && bestLane.id !== lane?.id && !searching"
              type="button"
              class="pl-btn primary"
              @click="pickLane(bestLane)"
            >
              Go to {{ bestLane.label }}
            </button>
            <button
              v-if="weaker"
              type="button"
              class="pl-btn"
              @click="filters = { ...filters, level: 'all' }"
            >
              Show {{ plural(weaker, "weaker signal") }}
            </button>
            <button
              v-if="filtersChanged(filters)"
              type="button"
              class="pl-btn"
              @click="resetFilters"
            >
              Reset filters
            </button>
          </div>
        </div>

        <StationList
          v-else-if="view === 'list'"
          :class="{ busy: computing }"
          :window="win"
          :at="at"
          :place="place"
          :rows="onlyPicks && picks.length ? pickRows : rows"
          :by-khz="poolByKhz"
          :min-rank="onlyPicks && picks.length ? 0 : minRank"
          :sort="sort"
          :activities="onlyPicks ? [] : shownActivities"
          :fm="onlyPicks ? [] : shownFm"
          :where="onlyPicks && picks.length ? 'among the picks' : where"
          :later="onlyPicks ? [] : later"
          :band-of="onlyPicks ? (khz) => lanes.laneOf(khz) : bandOf"
          :selected="selection"
          :picks="pickKeys"
          :measured="measured"
          :on-radio="marked"
          :readings="freshReadings"
          :in-list="inList"
          :lang-name="langName"
          @select="select"
          @star="star"
          @update:at="setAt"
          @unlikely="filters = { ...filters, level: 'all' }"
        />
        <MapView
          v-else-if="view === 'map' && schedule"
          :class="{ busy: computing }"
          :window="win"
          :at="at"
          :place="place"
          :schedule="schedule"
          :rows="onlyPicks && picks.length ? pickRows : rows"
          :min-rank="onlyPicks && picks.length ? 0 : minRank"
          :fm="onlyPicks ? [] : shownFm"
          :activities="onlyPicks ? 0 : shownActivities.length"
          :where="onlyPicks && picks.length ? 'among the picks' : where"
          :picks="pickKeys"
          :on-radio="marked"
          :lang-name="langName"
          @select="select"
          @update:at="setAt"
          @list="view = 'list'"
          @unlikely="filters = { ...filters, level: 'all' }"
        />
        <template v-else>
          <div v-if="lane?.fm && !searching" class="state">
            <h2>FM stations are on air around the clock</h2>
            <p>There is nothing to see on a timeline.</p>
            <div>
              <button type="button" class="pl-btn primary" @click="view = 'list'">
                Show the list
              </button>
            </div>
          </div>
          <TimelineView
            v-else
            :class="{ busy: computing }"
            :window="zoomWin"
            :at="at"
            :place="place"
            :by-khz="timelineRows"
            :min-rank="minRank"
            :band-of="bandOf"
            :selected="selection"
            :picks="pickKeys"
            :on-radio="marked"
            :lang-name="langName"
            @select="select"
            @update:at="setAt"
          />
        </template>
      </main>

      <aside class="right" aria-label="Side panel">
        <div class="tabs" role="tablist" aria-label="Side panel">
          <button
            v-for="(t, i) in TABS"
            :id="`pl-tab-${t.id}`"
            :key="t.id"
            type="button"
            role="tab"
            :class="t.id"
            :aria-selected="tab === t.id"
            :aria-controls="`pl-pane-${t.id}`"
            :tabindex="tab === t.id ? 0 : -1"
            @click="setTab(t.id)"
            @keydown="onTabKey($event, i)"
          >
            {{ t.label }}
          </button>
        </div>
        <div
          v-show="tab === 'details'"
          ref="detailsPane"
          id="pl-pane-details"
          class="pane"
          role="tabpanel"
          aria-labelledby="pl-tab-details"
        >
          <DetailsPanel
            v-if="selection && schedule"
            :selection="selection"
            :all-slots="slots"
            :schedule="schedule"
            :fm="fm"
            :conditions="conditions"
            :lanes="lanes"
            :window="win"
            :at="at"
            :now="now"
            :radio="canTune ? radio : undefined"
            :place="place"
            :in-list="inList(selection)"
            :can-ask="!!AssistantPanel"
            :receiver="receiver"
            :web-receivers="config.region.webReceivers"
            :antenna="antenna"
            :lang-name="langName"
            :target-name="targetName"
            @select="select"
            @star="star(selection)"
            @ask="openAssistant"
            @at="setAt"
          />
          <div v-else class="start">
            <h2>What to try first at {{ fmtLocal(at) }}</h2>
            <p class="pl-muted">
              {{
                top.length
                  ? "The strongest signals, two a band at most. Pick any station to see how to tune it and why."
                  : "Pick a station to see how to tune it and why."
              }}
            </p>
            <ul>
              <li v-for="r in top" :key="r.khz">
                <button type="button" @click="select({ kind: 'slot', slot: r.top.slot })">
                  <span class="pl-mono k">{{ r.khz }}</span>
                  <span class="n"
                    ><b>{{ r.top.slot.broadcast.station }}</b>
                    <small
                      >{{ lanes.laneOf(r.khz, r.top.slot.band)?.label }},
                      {{ langName(r.top.slot.broadcast.lang) }}</small
                    ></span
                  >
                  <b class="s">{{ Math.round(r.top.score) }}</b>
                </button>
              </li>
            </ul>
            <p v-if="receiver.importers.length" class="imp">
              <button type="button" class="pl-link" @click="importOpen = true">
                Import stations from your {{ receiverName }}
              </button>
            </p>
          </div>
        </div>
        <div
          v-if="tab === 'list'"
          id="pl-pane-list"
          class="pane"
          role="tabpanel"
          aria-labelledby="pl-tab-list"
        >
          <MyListPanel
            :items="list"
            :slots="slots"
            :fm="fm"
            :lanes="lanes"
            :at="at"
            :receiver="receiver"
            :radio="canTune ? radio : undefined"
            :can-undo="!!undoable"
            :lang-name="langName"
            @select="select"
            @remove="removeFromList"
            @clear="clearList"
            @undo="undoRemoval"
          />
          <p v-if="receiver.importers.length" class="imp">
            <button type="button" class="pl-link" @click="importOpen = true">
              Import stations from your {{ receiverName }}
            </button>
          </p>
        </div>
        <div
          v-if="assistantEver && AssistantPanel"
          v-show="tab === 'assistant'"
          id="pl-pane-assistant"
          class="pane ai-pane"
          role="tabpanel"
          aria-labelledby="pl-tab-assistant"
        >
          <p v-if="assistantFailed" class="start pl-note">
            The assistant did not load. Reload the page to try again.
          </p>
          <p v-else-if="!schedule" class="start pl-muted">
            The assistant needs the schedule, which is not loaded yet.
          </p>
          <component
            :is="AssistantPanel"
            v-else
            ref="assistant"
            v-model:only="onlyPicks"
            :get-context="getContext"
            :focus="assistantFocus"
            :context-label="contextLabel"
            :in-list="(s: Slot) => inList({ kind: 'slot', slot: s })"
            @clear-focus="assistantFocus = undefined"
            @select="
              (s: Slot) => {
                selection = { kind: 'slot', slot: s };
                reveal(selection);
              }
            "
            @add="addSlots"
            @picks="picks = $event"
          />
        </div>
      </aside>
    </div>

    <SettingsDialog
      v-if="settingsOpen"
      :bands="settings.bands"
      :receiver-name="receiverName"
      :receiver-bands="(receiver.presets ?? []).map((p) => p.label)"
      :meter-bands="BANDS.filter((b) => b.kind !== 'ham').map((b) => b.label)"
      :antenna="antenna"
      :antenna-input="receiver.antennaInput"
      :can-ask="!!AssistantPanel"
      @update:bands="setBands"
      @assistant="assistantSettings"
      @close="settingsOpen = false"
    >
      <template #place>
        <PlaceForm
          v-model:manual="manual"
          :place="place"
          :default-place="DEFAULT_PLACE"
          :busy="geoBusy"
          :message="geoMsg"
          @locate="useMyLocation"
          @apply="applyManual"
          @reset="resetPlace"
        />
      </template>
    </SettingsDialog>
    <ImportDialog
      v-if="importOpen"
      :receiver="receiver"
      :place-label="placeName(place.label)"
      :fm-count="measuredFm.length"
      :other="measuredOther"
      @close="importOpen = false"
      @import="imported.importStations"
      @clear="imported.clearImported"
    />
  </div>
</template>

<style scoped>
/* Edge to edge: the page's own padding (.tool-page .VPPage) is taken back. */
.planner {
  display: flex;
  flex-direction: column;
  height: calc(100dvh - var(--vp-nav-height, 64px));
  min-height: 460px;
  margin: -10px -16px -16px;
  background: var(--vp-c-bg);
}
.planner.full {
  position: fixed;
  z-index: 100;
  inset: 0;
  height: auto;
  margin: 0;
}

.bar {
  display: flex;
  flex: none;
  align-items: center;
  gap: 6px;
  height: 52px;
  padding: 0 14px;
  border-bottom: 1px solid var(--line);
  background: var(--soft);
}
.place {
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.place-pop {
  width: 396px;
}
.sep {
  width: 1px;
  height: 24px;
  margin: 0 6px;
  background: var(--line);
}
.grow {
  flex: 1;
}
.bar :deep(.cond) {
  max-width: 100%;
  font-weight: 500;
}
.bar :deep(.pop-panel) {
  font-size: 13px;
}
.found {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ex-likely);
}
.ellip {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.warn {
  font-weight: 600;
  color: var(--ex-possible-text);
}
.legend {
  display: grid;
  gap: 10px;
  width: 360px;
}
.legend ul {
  display: grid;
  gap: 4px;
  padding: 0;
  list-style: none;
}
.legend li {
  display: flex;
  align-items: center;
  gap: 8px;
}
.legend b {
  font-weight: 600;
}
.legend .line {
  width: 9px;
  height: 14px;
  border-left: 2px solid var(--ex-cursor);
  margin-left: 3px;
  margin-right: -3px;
}
.legend a {
  margin-right: 14px;
  color: var(--vp-c-brand-1);
}
kbd {
  padding: 0 5px;
  border: 1px solid var(--line);
  border-radius: 4px;
  font-family: var(--mono);
  font-size: 12px;
}

.panes {
  display: flex;
  flex: 1;
  min-height: 0;
}
.left {
  flex: 0 0 224px;
  border-right: 1px solid var(--line);
}
.mid {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-width: 0;
  container-type: inline-size;
}
.right {
  display: flex;
  flex: 0 0 384px;
  flex-direction: column;
  min-width: 0;
  border-left: 1px solid var(--line);
}
.tools {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
  height: 52px;
  padding: 0 14px;
  border-bottom: 1px solid var(--line);
}
.sort {
  height: 36px;
}
.hours {
  display: flex;
  gap: 4px;
}
.hours .pl-btn {
  height: 36px;
}
.strip {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 40px;
  padding: 4px 14px;
  border-bottom: 1px solid var(--line);
}
.strip b {
  font-weight: 600;
}
.state {
  display: grid;
  gap: 10px;
  justify-items: start;
  max-width: 520px;
  padding: 48px 32px;
  font-size: 14px;
}
.state h2 {
  font-size: 18px;
  font-weight: 600;
}
.state > div {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 6px;
}
.busy {
  opacity: 0.6;
  transition: opacity 0.15s 0.25s;
}

.tabs {
  display: flex;
  flex: none;
  border-bottom: 1px solid var(--line);
}
.tabs button {
  flex: 1;
  height: 44px;
  border-bottom: 3px solid transparent;
  font-size: 13px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  cursor: pointer;
}
.tabs button[aria-selected="true"] {
  border-bottom-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.tabs .assistant,
.tabs .assistant[aria-selected="true"] {
  color: var(--ex-ai-text);
}
.tabs .assistant[aria-selected="true"] {
  border-bottom-color: var(--ex-ai);
}
.tabs button:focus-visible {
  outline-offset: -3px;
}
.pane {
  flex: 1;
  min-height: 0;
  overflow: auto;
}
.ai-pane {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.ai-pane > :deep(*) {
  flex: 1;
  min-height: 0;
}
.start {
  display: grid;
  gap: 8px;
  padding: 16px 18px;
}
.start h2 {
  font-size: 15px;
  font-weight: 600;
}
.start ul {
  padding: 0;
  list-style: none;
}
.start li button {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 48px;
  border-bottom: 1px solid var(--line);
  text-align: left;
  color: var(--vp-c-text-1);
  cursor: pointer;
}
.start li button:hover {
  background: var(--soft);
}
.start .k {
  flex: 0 0 52px;
  font-size: 15px;
}
.start .n {
  flex: 1;
}
.start .n b,
.start .s {
  font-weight: 600;
}
.start .s {
  color: var(--ex-likely-text);
}
.start small {
  display: block;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.imp {
  padding: 0 0 14px;
}
.right .pane > .imp {
  padding: 0 18px 18px;
}

@media (max-width: 1240px) {
  .right {
    flex-basis: 340px;
  }
}
/* Half a screen: the side panel moves under the list. */
@media (max-width: 1000px) {
  .bar {
    flex-wrap: wrap;
    height: auto;
    padding: 8px 14px;
  }
  .panes {
    display: grid;
    grid-template: "left mid" minmax(0, 1fr) "left right" minmax(0, 42%) / 224px minmax(0, 1fr);
  }
  .mapping .panes {
    grid-template-rows: minmax(560px, 1fr) minmax(300px, 38%);
    overflow: auto;
  }
  .left {
    grid-area: left;
  }
  .mid {
    grid-area: mid;
  }
  .right {
    grid-area: right;
    border-top: 1px solid var(--line);
    border-left: 0;
  }
}
/* Not a phone layout, only one that still works in a very narrow window. */
@media (max-width: 700px) {
  .planner:not(.full) {
    height: auto;
    margin-inline: -8px;
  }
  .bar :deep(.tc),
  .bar :deep(.jumps) {
    flex-wrap: wrap;
    margin-left: 0;
  }
  .mapping .panes {
    overflow: visible;
  }
  .mapping .mid {
    min-height: 530px;
  }
  .planner.full {
    overflow: auto;
  }
  .panes {
    display: block;
  }
  .planner:not(.full) .right {
    scroll-margin-top: var(--vp-nav-height, 64px);
  }
  .left,
  .right {
    border: 0;
    border-bottom: 1px solid var(--line);
  }
  .mid {
    height: 80dvh;
  }
  .ai-pane {
    height: 80dvh;
  }
}
</style>
