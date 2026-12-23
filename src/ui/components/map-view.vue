<script setup lang="ts">
// The map: the same stations as the list, where their transmitters stand, on
// the Earth laid flat around the listener. map.ts has the geometry. No tiles
// and no map service: the coastlines are a file of the site.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import type { FmStation, Level, Place, RuntimeSchedule, Slot, Window } from "../../domain/types.ts";
import type { LatLon } from "../../domain/geo.ts";
import { aimAt } from "../../domain/beam.ts";
import { sunOverhead } from "../../domain/sun.ts";
import { dialKey } from "../../app/radio-tune.ts";
import { sampleAt } from "../dial.ts";
import { beamOutlines, type PackedLine, type XY } from "../globe.ts";
import {
  compass,
  fmColor,
  fmtKhz,
  fmtLocal,
  LEVEL_RANK,
  plural,
  selectionKey,
  siteName,
  unitOf,
  type Selection,
} from "../helpers.ts";
import {
  atEdge,
  fitted,
  flatMap,
  gather,
  moved,
  neighbour,
  overlap,
  placeLabels,
  ringsIn,
  RIM_KM,
  toScreen,
  zoomed,
  type MapView,
  type Rect,
} from "../map.ts";
import { sortRows, type Row } from "../rows.ts";
import TimeAxis from "./time-axis.vue";

const props = defineProps<{
  window: Window;
  at: Date;
  place: Place;
  schedule: RuntimeSchedule;
  /** On air at the selected time, at any level. */
  rows: readonly Row[];
  minRank: number;
  fm: readonly FmStation[];
  /** Entries of the list that have no transmitter to show: amateur and utility activity. */
  activities: number;
  /** "on SW2" or "for BBC". */
  where: string;
  selected?: Selection;
  /** The assistant's picks, as `station@khz`. */
  picks: ReadonlySet<string>;
  /** Where the connected radio is, as a `dialKey`. */
  onRadio?: string;
  langName: (code: string) => string;
}>();
const emit = defineEmits<{ select: [Selection]; "update:at": [Date]; list: [] }>();

// --------------------------------------------------------------- the stations
interface Entry {
  readonly key: string;
  readonly sel: Selection;
  readonly pos: XY;
  readonly khz: number;
  readonly name: string;
  readonly note: string;
  /** "Issoudun, France" */
  readonly site: string;
  /** The schedule does not name the mast: the position is a guess. */
  readonly rough: boolean;
  readonly level?: Level;
  readonly score?: number;
  readonly color: string;
  readonly pick: boolean;
  readonly tuned: boolean;
}

const map = computed(() => flatMap(props.place));
const siteOf = (slot: Slot) => props.schedule.sites[slot.broadcast.siteKey ?? ""];
const isRough = (slot: Slot) =>
  slot.broadcast.siteGuessed === true || /centroid/u.test(siteOf(slot)?.name ?? "");

function entryOf(slot: Slot, level: Level, score: number): Entry | undefined {
  const b = slot.broadcast;
  const site = siteOf(slot);
  if (!site) return undefined;
  const sel: Selection = { kind: "slot", slot };
  return {
    key: selectionKey(sel)!,
    sel,
    pos: map.value.at(site),
    khz: b.khz,
    name: b.station,
    note: props.langName(b.lang),
    site: siteName(site, props.schedule.labels.country),
    rough: isRough(slot),
    level,
    score: Math.round(score),
    color: `var(--ex-${level})`,
    pick: props.picks.has(`${b.station}@${b.khz}`),
    tuned: props.onRadio === dialKey({ khz: b.khz, mode: "AM" }),
  };
}
const shown = computed(() =>
  sortRows(
    props.rows.filter((r) => LEVEL_RANK[r.top.level] >= props.minRank),
    "best",
  ),
);
/** The best first: it gives a shared mark its colour and its name. */
const entries = computed<Entry[]>(() => [
  ...shown.value.flatMap((r) => entryOf(r.top.slot, r.top.level, r.top.score) ?? []),
  ...props.fm
    .flatMap((station): Entry[] => {
      const t = station.transmitter;
      if (!t) return [];
      const sel: Selection = { kind: "fm", station };
      const khz = Math.round(station.mhz * 1000);
      return [
        {
          key: selectionKey(sel)!,
          sel,
          pos: map.value.at(t),
          khz,
          name: station.name,
          note: t.erpKw === undefined ? "" : `${t.erpKw} kW`,
          site: t.site ?? "FM transmitter",
          rough: false,
          color: fmColor(station),
          pick: false,
          tuned: props.onRadio === dialKey({ khz, mode: "FM" }),
        },
      ];
    })
    .toSorted((a, b) => Math.hypot(a.pos.x, a.pos.y) - Math.hypot(b.pos.x, b.pos.y)),
]);
/** What the list has and the map cannot show. */
const unplaced = computed(
  () => shown.value.length + props.fm.length - entries.value.length + props.activities,
);
const here = computed(() => selectionKey(props.selected));

// -------------------------------------------------------------------- the view
const root = ref<HTMLElement>();
const size = ref({ width: 0, height: 0 });
const view = ref<MapView>({ x: 0, y: 0, k: 0.03 });
/** Moved by hand: from then on it stays where the listener put it. */
const held = ref(false);
const isFm = computed(() => props.fm.length > 0 && !shown.value.length);
function fit() {
  if (!size.value.width) return;
  view.value = fitted(
    entries.value.map((e) => e.pos),
    size.value,
  );
  held.value = false;
}
let watcher: ResizeObserver | undefined;
onMounted(() => {
  watcher = new ResizeObserver(([e]) => {
    const first = !size.value.width;
    size.value = { width: e.contentRect.width, height: e.contentRect.height };
    if (first || !held.value) fit();
  });
  watcher.observe(root.value!);
});
onBeforeUnmount(() => watcher?.disconnect());
// Another band or place is a new picture; another time is the same one, with other stations on it.
watch([() => props.where, isFm, () => props.place], ([, fm, place], [, wasFm, before]) => {
  if (!held.value || fm !== wasFm || place !== before) fit();
});
function zoomBy(by: number, p?: XY) {
  const { width, height } = size.value;
  view.value = zoomed(view.value, size.value, by, p ?? { x: width / 2, y: height / 2 });
  held.value = true;
}
const inBox = (e: MouseEvent): XY => {
  const box = root.value!.getBoundingClientRect();
  return { x: e.clientX - box.left, y: e.clientY - box.top };
};
/** A mouse wheel sends big steps, a touchpad many small ones. */
function onWheel(e: WheelEvent) {
  const lines = e.deltaMode === 1 ? 16 : 1;
  const step = Math.max(-120, Math.min(120, e.deltaY * lines));
  zoomBy(Math.exp(-step * (e.ctrlKey ? 0.01 : 0.003)), inBox(e));
}

/** One finger or the mouse moves the map, two fingers zoom it. */
const fingers = new Map<number, XY>();
let travelled = 0;
function onDown(e: PointerEvent) {
  if (e.button) return;
  if (!fingers.size) travelled = 0;
  fingers.set(e.pointerId, inBox(e));
}
function onMove(e: PointerEvent) {
  const from = fingers.get(e.pointerId);
  if (!from) return;
  const to = inBox(e);
  travelled += Math.hypot(to.x - from.x, to.y - from.y);
  // A click on a mark trembles a little; the capture would take the click away from it.
  if (travelled < 4) return;
  (e.currentTarget as Element).setPointerCapture(e.pointerId);
  const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
  fingers.set(e.pointerId, to);
  held.value = true;
  if (!other) {
    view.value = moved(view.value, size.value, to.x - from.x, to.y - from.y);
    return;
  }
  const apart = (p: XY) => Math.max(20, Math.hypot(p.x - other.x, p.y - other.y));
  zoomBy(apart(to) / apart(from), { x: (to.x + other.x) / 2, y: (to.y + other.y) / 2 });
}
const onUp = (e: PointerEvent) => void fingers.delete(e.pointerId);

// ------------------------------------------------------------------- the ground
const world = shallowRef<Record<"land" | "lakes" | "borders" | "disputed", PackedLine[]>>();
onMounted(async () => {
  world.value = await import("../map.json").then(
    (m) => m.default,
    () => undefined,
  );
});
const ground = computed(() => {
  const w = world.value;
  const m = map.value;
  return w
    ? {
        land: m.areas(w.land),
        lakes: m.areas(w.lakes),
        borders: m.lines(w.borders),
        disputed: m.lines(w.disputed),
      }
    : undefined;
});
const night = computed(() => map.value.night(sunOverhead(props.at)));
const you = computed(() => toScreen({ x: 0, y: 0 }, view.value, size.value));
const transform = computed(() => `translate(${you.value.x} ${you.value.y}) scale(${view.value.k})`);
const rings = computed(() =>
  ringsIn(view.value, size.value).map((km) => ({ km, r: km * view.value.k })),
);
const compassPoints = computed(() =>
  [0, 90, 180, 270].map((deg) => ({
    name: compass(deg),
    at: atEdge(view.value, size.value, deg, 14),
  })),
);

// -------------------------------------------------------------------- the marks
/** Size says the level too, not only colour. */
const RADIUS: Record<Level, number> = { likely: 7, possible: 5.5, unlikely: 4 };
const short = (s: string, most = 24) =>
  s.length > most ? `${s.slice(0, most - 1).trimEnd()}…` : s;
/** "Starnberg/Buchhof" and "Regensburg (Ziegetsberg)" without the second part. */
const shortMast = (s: string) => short(s.replace(/\s*[(/].*$/u, "") || s, 18);

const drawn = computed(() => {
  const all = gather(entries.value, view.value.k).map(({ pos, items }) => {
    const top = items.find((i) => i.key === here.value) ?? items[0];
    const n = items.length;
    const km = Math.hypot(pos.x, pos.y);
    return {
      key: items[0].key,
      top,
      items,
      n,
      at: toScreen(pos, view.value, size.value),
      r: items[0].level ? RADIUS[items[0].level] : 6,
      color: items[0].color,
      rough: items.every((i) => i.rough),
      pick: items.some((i) => i.pick),
      tuned: items.some((i) => i.tuned),
      on: top.key === here.value,
      where: `${Math.round(km).toLocaleString("en")} km ${compass((Math.atan2(pos.x, -pos.y) * 180) / Math.PI + 360)}`,
      sites: new Set(items.map((i) => i.site)).size,
      // Several programmes share an FM mast, so there the mast has the name.
      text: items[0].level
        ? short(top.name) + (n > 1 ? ` +${n - 1}` : "")
        : shortMast(items[0].site) + (n > 1 ? ` (${n})` : ""),
    };
  });
  const seen = all.filter(
    ({ at: p }) =>
      p.x > -10 && p.y > -10 && p.x < size.value.width + 10 && p.y < size.value.height + 10,
  );
  const { width } = size.value;
  // The selected mark gets its name first.
  const order = seen.toSorted((a, b) => Number(b.on) - Number(a.on));
  const { labels, taken } = placeLabels(
    [...order, { at: you.value, r: 6, text: "" }].map(({ at, r, text }) => ({ at, r, text })),
    size.value,
    [[width - 50, 0, width, 124]],
  );
  return { marks: order.map((m, i) => ({ ...m, label: labels[i] })), taken };
});
const marks = computed(() => drawn.value.marks);
/** The distance on a ring stands below you, or on your side of what you look at; a station goes first. */
const distances = computed(() => {
  const v = view.value;
  const s = size.value;
  const away = Math.atan2(v.y, v.x);
  return rings.value.flatMap(({ km }) => {
    const spots = [
      { x: 0, y: km },
      { x: Math.cos(away) * km, y: Math.sin(away) * km },
    ];
    const p = spots
      .map((q) => toScreen(q, v, s))
      .find(({ x, y }) => {
        const box: Rect = [x - 32, y - 16, x + 32, y];
        const inView = x > 36 && x < s.width - 36 && y > 24 && y < s.height - 24;
        return inView && !drawn.value.taken.some((t) => overlap(t, box));
      });
    return p ? [{ km, x: p.x, y: p.y - 4 }] : [];
  });
});
type Mark = (typeof marks.value)[number];
/** Stations of the band that the view has moved away from, or that came with another hour. */
const outside = computed(() => entries.value.length - marks.value.reduce((sum, m) => sum + m.n, 0));
/** The weakest at the bottom, the selected one on top. */
const stacked = computed(() => marks.value.toReversed());

const describe = (m: Mark) =>
  `${m.top.name}, ${fmtKhz(m.top.khz)} ${unitOf(m.top.khz)}${m.top.level ? `, ${m.top.level}` : ""}${m.n > 1 ? `, and ${m.n - 1} more` : ""}: ${m.top.site}, ${m.where}`;

/** The selected mark is drawn last, and moving it there takes the focus away from it. */
async function open(m: Mark) {
  emit("select", m.top.sel);
  await nextTick();
  root.value?.querySelector<SVGGElement>(`.mark[data-key="${CSS.escape(m.key)}"]`)?.focus();
}
/** The end of a drag is not a click. */
const onClick = (m: Mark) => void (travelled < 4 && open(m));
const hover = ref<string>();
const tip = computed(() => {
  const m = marks.value.find((x) => x.key === hover.value);
  if (!m || (m.on && m.n > 1)) return undefined;
  return {
    ...m,
    style: {
      left: `${Math.min(Math.max(m.at.x, 150), size.value.width - 150)}px`,
      ...(m.at.y > 130
        ? { bottom: `${size.value.height - m.at.y + m.r + 8}px` }
        : { top: `${m.at.y + m.r + 8}px` }),
    },
  };
});
/** The mark of the selection lists everything it stands for. */
const card = computed(() => {
  const m = marks.value.find((x) => x.on && x.n > 1);
  // At the bottom left, or on the other side when it would cover its own mark.
  return m && { ...m, right: m.at.x < 350 && m.at.y > size.value.height - 320 };
});

/** From the selected mast to you, and where it points. The mast may be on air at another time. */
const aim = computed(() => {
  const sel = props.selected;
  let tx: LatLon | undefined;
  if (sel?.kind === "fm") tx = sel.station.transmitter;
  if (sel?.kind === "slot") tx = siteOf(sel.slot);
  if (!tx || !sel) return undefined;
  const pos = map.value.at(tx);
  const b = sel.kind === "slot" ? sel.slot.broadcast : undefined;
  const beam = b?.beam === undefined ? undefined : aimAt(b.beam, tx, props.place);
  const level =
    sel.kind === "slot"
      ? (sampleAt(sel.slot.samples, props.at.getTime())?.prediction.level ?? "unlikely")
      : undefined;
  return {
    pos,
    at: toScreen(pos, view.value, size.value),
    color: sel.kind === "fm" ? fmColor(sel.station) : `var(--ex-${level})`,
    listed: entries.value.some((e) => e.key === here.value),
    hits: beam?.hits,
    all: beam?.beam === "all",
    beam: beam
      ? beamOutlines(tx, beam.beam, Math.hypot(pos.x, pos.y)).map(map.value.outline).join("")
      : "",
  };
});

/** Arrow keys walk to the next mark in that direction, plus and minus zoom. */
function onKey(e: KeyboardEvent) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "+" || e.key === "=") return zoomBy(1.6);
  if (e.key === "-") return zoomBy(1 / 1.6);
  const el = (e.target as Element).closest<SVGGElement>(".mark");
  const all = marks.value;
  const m = all.find((x) => x.key === el?.dataset.key);
  if (!m) return;
  let next: Mark | undefined;
  if (e.key === "Enter" || e.key === " ") next = m;
  else if (
    e.key === "ArrowRight" ||
    e.key === "ArrowLeft" ||
    e.key === "ArrowDown" ||
    e.key === "ArrowUp"
  ) {
    const i = neighbour(
      m.at,
      all.map((x) => x.at),
      e.key,
    );
    next = i === undefined ? undefined : all[i];
  } else return;
  e.preventDefault();
  if (next) void open(next);
}
const stop = (m: Mark) => (m === (marks.value.find((x) => x.on) ?? marks.value[0]) ? 0 : -1);

const summary = computed(
  () =>
    `Map around ${props.place.label}: ${plural(entries.value.length, "station")} ${props.where} at ${fmtLocal(props.at)}`,
);
const LEVELS: readonly Level[] = ["likely", "possible", "unlikely"];
</script>

<template>
  <div class="map">
    <div v-if="!isFm" class="top">
      <TimeAxis
        class="axis"
        :window="window"
        :at="at"
        :place="place"
        :every="2"
        :room="6"
        @update:at="emit('update:at', $event)"
      />
    </div>
    <div ref="root" class="box" @keydown="onKey">
      <svg
        v-if="size.width"
        :viewBox="`0 0 ${size.width} ${size.height}`"
        role="group"
        :aria-label="summary"
        @wheel.prevent="onWheel"
        @pointerdown="onDown"
        @pointermove="onMove"
        @pointerup="onUp"
        @pointercancel="onUp"
        @pointerleave="onUp"
      >
        <g :transform="transform" aria-hidden="true">
          <circle class="sea" :r="RIM_KM" />
          <template v-if="ground">
            <path class="land" :d="ground.land" />
            <path class="lake" :d="ground.lakes" />
            <path class="border" :d="ground.borders" />
            <path class="border disputed" :d="ground.disputed" />
          </template>
          <path v-if="!isFm" class="night" :d="night" />
          <path v-if="aim?.beam" class="beam" :class="[aim.hits, { all: aim.all }]" :d="aim.beam" />
        </g>
        <g aria-hidden="true">
          <circle v-for="r in rings" :key="r.km" class="ring" :cx="you.x" :cy="you.y" :r="r.r" />
          <text
            v-for="d in distances"
            :key="d.km"
            class="km"
            :x="d.x"
            :y="d.y"
            text-anchor="middle"
          >
            {{ d.km.toLocaleString("en") }} km
          </text>
          <template v-for="c in compassPoints" :key="c.name">
            <text v-if="c.at" class="point" :x="c.at.x" :y="c.at.y + 4" text-anchor="middle">
              {{ c.name }}
            </text>
          </template>
          <line
            v-if="aim"
            class="way"
            :x1="aim.at.x"
            :y1="aim.at.y"
            :x2="you.x"
            :y2="you.y"
            :style="{ stroke: aim.color }"
          />
          <circle v-if="aim && !aim.listed" class="off" :cx="aim.at.x" :cy="aim.at.y" r="6" />
          <circle class="you" :cx="you.x" :cy="you.y" r="5" />
        </g>
        <g
          v-for="m in stacked"
          :key="m.key"
          class="mark"
          :class="{ on: m.on, rough: m.rough, pick: m.pick, tuned: m.tuned }"
          :data-key="m.key"
          role="button"
          :tabindex="stop(m)"
          :aria-pressed="m.on"
          :aria-label="describe(m)"
          @click="onClick(m)"
          @pointerenter="hover = m.key"
          @pointerleave="hover = undefined"
        >
          <circle class="hit" :cx="m.at.x" :cy="m.at.y" r="14" />
          <circle
            v-if="m.on || m.pick || m.tuned"
            class="halo"
            :cx="m.at.x"
            :cy="m.at.y"
            :r="m.r + 4"
          />
          <circle class="dot" :cx="m.at.x" :cy="m.at.y" :r="m.r" :style="{ '--c': m.color }" />
          <text v-if="m.label" :x="m.label.x" :y="m.label.y" :text-anchor="m.label.anchor">
            {{ m.text }}
          </text>
        </g>
      </svg>

      <div class="zoom">
        <button
          type="button"
          class="pl-btn square"
          aria-label="Closer"
          title="Closer (+)"
          @click="zoomBy(1.6)"
        >
          +
        </button>
        <button
          type="button"
          class="pl-btn square"
          aria-label="Further"
          title="Further (−)"
          @click="zoomBy(1 / 1.6)"
        >
          −
        </button>
        <button type="button" class="pl-btn" title="Show every station of the band" @click="fit">
          Fit
        </button>
      </div>

      <div v-if="tip" class="tip" :style="tip.style" aria-hidden="true">
        <span v-for="i in tip.items.slice(0, 4)" :key="i.key" class="line">
          <span class="pl-mono">{{ fmtKhz(i.khz) }}</span>
          <b>{{ i.name }}</b>
          <span v-if="i.score !== undefined">{{ i.score }}</span>
        </span>
        <span v-if="tip.n > 4">and {{ tip.n - 4 }} more</span>
        <small>{{ tip.top.site }}, {{ tip.where }}</small>
      </div>

      <section
        v-if="card"
        class="card"
        :class="{ right: card.right }"
        aria-label="Stations at this place"
      >
        <h3>
          {{ card.sites === 1 ? card.top.site : `${card.sites} places close together` }}
          <small>{{ card.where }}</small>
        </h3>
        <ul>
          <li v-for="i in card.items" :key="i.key">
            <button
              type="button"
              :aria-current="i.key === here || undefined"
              @click="emit('select', i.sel)"
            >
              <i
                class="pl-lvl"
                :class="i.level"
                :style="i.level ? undefined : { background: i.color }"
                aria-hidden="true"
              />
              <span class="pl-mono">{{ fmtKhz(i.khz) }}</span>
              <span class="n">
                <b>{{ i.name }}</b> {{ i.note }}
                <small v-if="card.sites > 1">{{ i.site }}</small>
              </span>
              <span v-if="i.score !== undefined" class="s">{{ i.score }}</span>
            </button>
          </li>
        </ul>
      </section>
    </div>

    <div class="foot">
      <template v-if="isFm">
        <span><i class="key" style="--c: var(--ex-fm-near)" /> near</span>
        <span><i class="key" style="--c: var(--ex-fm-regional)" /> regional</span>
        <span><i class="key" style="--c: var(--ex-fm-distant)" /> distant</span>
      </template>
      <template v-else>
        <span v-for="l in LEVELS.slice(0, 3 - minRank)" :key="l">
          <i
            class="key"
            :style="{
              '--c': `var(--ex-${l})`,
              width: `${RADIUS[l] * 2}px`,
              height: `${RADIUS[l] * 2}px`,
            }"
          />
          {{ l }}
        </span>
        <span v-if="entries.some((e) => e.rough)">
          <i class="key rough" style="--c: var(--vp-c-text-2)" /> place not certain
        </span>
      </template>
      <span v-if="!isFm"><i class="key dark" /> night</span>
      <span class="grow" />
      <span v-if="outside">
        {{ outside }} outside the view:
        <button type="button" class="pl-link" @click="fit">show all</button>
      </span>
      <span v-if="unplaced">
        {{ unplaced }} without a known place:
        <button type="button" class="pl-link" @click="emit('list')">see the list</button>
      </span>
    </div>
  </div>
</template>

<style scoped>
.map {
  --sea: #dfe8ef;
  --land: #f8f6f1;
  --edge: #b3b6ba;
  --shade: rgba(30, 41, 59, 0.17);
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}
.dark .map {
  --sea: #17202b;
  --land: #333941;
  --edge: #68717c;
  --shade: rgba(4, 8, 16, 0.45);
}
.top {
  display: flex;
  flex: none;
  align-items: center;
  height: 34px;
  padding: 0 14px;
  border-bottom: 1px solid var(--line);
}
.axis {
  flex: 1;
}
.box {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  background: var(--soft);
}
svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
svg:active {
  cursor: grabbing;
}

.sea,
.lake {
  fill: var(--sea);
}
.land {
  fill: var(--land);
  fill-rule: evenodd;
}
.border {
  fill: none;
  stroke: var(--edge);
  stroke-width: 1;
  vector-effect: non-scaling-stroke;
}
.border.disputed {
  stroke-dasharray: 3 3;
}
.night {
  fill: var(--shade);
  fill-rule: evenodd;
}
.beam {
  fill: var(--vp-c-text-3);
  fill-opacity: 0.2;
}
.beam.at {
  fill: var(--vp-c-brand-1);
}
.beam.all {
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-opacity: 0.5;
  vector-effect: non-scaling-stroke;
}
.ring {
  fill: none;
  stroke: var(--vp-c-text-3);
  stroke-opacity: 0.35;
}
text {
  fill: var(--vp-c-text-1);
  font-size: 12px;
  paint-order: stroke;
  stroke: var(--land);
  stroke-width: 3px;
  stroke-linejoin: round;
  pointer-events: none;
}
.km {
  fill: var(--vp-c-text-2);
  font-size: 11px;
}
.point {
  fill: var(--vp-c-text-2);
  font-weight: 600;
}
.way {
  stroke-width: 2.5;
  stroke-linecap: round;
}
.off {
  fill: var(--land);
  stroke: var(--vp-c-text-2);
  stroke-width: 2;
}
.you {
  fill: var(--vp-c-text-1);
  stroke: var(--land);
  stroke-width: 2;
}

.mark {
  cursor: pointer;
  outline: none;
}
.hit {
  fill: transparent;
}
.dot {
  fill: var(--c);
  stroke: var(--land);
  stroke-width: 2;
}
.rough .dot {
  fill: var(--land);
  stroke: var(--c);
  stroke-width: 2.5;
  stroke-dasharray: 3 2;
}
.halo {
  fill: none;
  stroke-width: 2;
}
.tuned .halo,
.on .halo {
  stroke: var(--vp-c-brand-1);
}
.pick .halo {
  stroke: var(--ex-ai);
}
.mark text {
  pointer-events: all;
}
.on text {
  font-weight: 650;
}
.mark:hover .dot,
.mark:focus-visible .dot {
  stroke-width: 3;
}
.mark:focus-visible .hit {
  stroke: var(--vp-c-brand-1);
  stroke-width: 2;
}

.zoom {
  position: absolute;
  top: 10px;
  right: 10px;
  display: grid;
  gap: 4px;
  justify-items: end;
}
.zoom .square {
  font-size: 17px;
}
.zoom .pl-btn:last-child {
  width: 32px;
  padding: 0;
  font-size: 12px;
}
.tip,
.card {
  position: absolute;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--vp-c-bg);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.16);
}
.tip {
  display: grid;
  max-width: 280px;
  padding: 6px 10px;
  pointer-events: none;
  transform: translateX(-50%);
}
.line {
  display: flex;
  gap: 8px;
  white-space: nowrap;
}
.line b {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}
b {
  font-weight: 600;
}
small {
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.card {
  bottom: 10px;
  left: 10px;
  display: flex;
  flex-direction: column;
  width: min(320px, calc(100% - 20px));
  max-height: min(300px, 55%);
}
.card h3 {
  flex: none;
  padding: 8px 12px 6px;
  font-size: 13px;
  font-weight: 600;
}
.card.right {
  right: 10px;
  left: auto;
}
.card h3 small {
  display: block;
  font-weight: 400;
}
.card ul {
  padding: 0 0 4px;
  overflow: auto;
  list-style: none;
}
.card button {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 32px;
  padding: 3px 12px;
  color: var(--vp-c-text-1);
  text-align: left;
  cursor: pointer;
}
.card button:hover {
  background: var(--soft);
}
.card button[aria-current] {
  background: var(--ex-selected);
}
.card button:focus-visible {
  outline-offset: -2px;
}
.n {
  flex: 1;
  min-width: 0;
}
.n small {
  display: block;
}
.s {
  font-weight: 600;
}

.foot {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 14px;
  min-height: 32px;
  padding: 4px 14px;
  border-top: 1px solid var(--line);
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.foot > span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.grow {
  flex: 1;
}
.key {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--c);
}
.key.rough {
  border: 2px dashed var(--c);
  background: none;
}
.key.dark {
  border: 1px solid var(--edge);
  border-radius: 2px;
  background: linear-gradient(var(--shade), var(--shade)), var(--land);
}
</style>
