<script setup lang="ts">
// By frequency: the dial runs left to right, the hours run down. One column
// per frequency; stations that share a frequency sit side by side.
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import type { Activity, FmStation, Level, Place, Slot, Window } from "../../domain/types.ts";
import { BANDS } from "../../domain/bands.ts";
import { buildDial, candidatesAt, layoutLanes, rangeLabel, type DialSegment } from "../dial.ts";
import type { Lane, Lanes } from "../lanes.ts";
import { fmSummary } from "../../app/fm.ts";
import {
  bestLevelOf,
  fmSelKey,
  fmTier,
  fmtLocal,
  LEVEL_RANK,
  levelGradient,
  modeGroup,
  nightSpans,
  selectionKey,
  slotKey,
  type Selection,
} from "../helpers.ts";

const props = defineProps<{
  window: Window;
  /** Everything the filters let through, at any audibility level. */
  slots: readonly Slot[];
  /** Broadcasts below this rank (0 unlikely, 1 possible, 2 likely) shrink to marks. */
  minRank: number;
  activities: readonly Activity[];
  fm: readonly FmStation[];
  /** Shown in the FM band when it has no stations. */
  fmNote?: string;
  place: Place;
  /** How frequencies are grouped: the radio's band menu or the broadcast bands. */
  lanes: Lanes;
  modes: { AM: boolean; FM: boolean; SSB: boolean };
  selected?: Selection;
  /** The selected time. */
  at: Date;
  /** The tuned frequency in kHz (FM included). A new object centres the dial on it. */
  tuned?: { khz: number };
  loading?: boolean;
  /** Frequencies (kHz) of non-FM stations imported from the radio: columns within 1 kHz get a badge. */
  measuredKhz?: readonly number[];
  langName: (code: string) => string;
}>();
const emit = defineEmits<{ select: [Selection]; tune: [number]; "update:at": [Date] }>();

const LANE = 112;
const SLIM = 16;
const FM_LANE = 36;
const FOLD = 40;
const GUTTER = 50;
const HEAD = 51;

// ------------------------------------------------------------------ time
const w0 = computed(() => props.window.from.getTime());
const spanMs = computed(() => Math.max(1, props.window.to.getTime() - w0.value));
const hours = computed(() => spanMs.value / 3600_000);
const frac = (t: number) => (t - w0.value) / spanMs.value;
const cur = computed(() => Math.min(1, Math.max(0, frac(props.at.getTime()))));

const ticks = computed(() => {
  const out: { top: number; local: string; utc: string; edge: string }[] = [];
  const t = new Date(w0.value);
  t.setMinutes(0, 0, 0);
  if (t.getTime() < w0.value) t.setHours(t.getHours() + 1);
  const step = hours.value > 14 ? 2 : 1;
  for (let i = 0; t.getTime() <= props.window.to.getTime(); i++) {
    if (i % step === 0) {
      const f = frac(t.getTime());
      out.push({
        top: f * 100,
        local: String(t.getHours()).padStart(2, "0"),
        utc: `${String(t.getUTCHours()).padStart(2, "0")}z`,
        edge: f < 0.01 ? "first" : f > 0.99 ? "last" : "",
      });
    }
    t.setHours(t.getHours() + 1);
  }
  return out;
});

const nights = computed(() =>
  nightSpans(props.place.lat, props.place.lon, props.window).map((n) => ({
    top: n.a * 100,
    height: (n.b - n.a) * 100,
  })),
);

// ----------------------------------------------------------------- model
interface BlockView {
  key: string;
  slot: Slot;
  a: number;
  e: number;
  top: string;
  height: string;
  left: number;
  bg: string;
  level: Level;
  name: string;
  lang: string;
  tiny: boolean;
  title: string;
}
interface MarkView {
  key: string;
  slot: Slot;
  top: string;
  height: string;
  level: Level;
  title: string;
}
interface ColView {
  key: string;
  khz: number;
  x: number;
  w: number;
  kind: "wide" | "slim" | "fm" | "act" | "note";
  head: string;
  title: string;
  measured: boolean;
  blocks: BlockView[];
  marks: MarkView[];
  fm?: readonly FmStation[];
  activity?: Activity;
  level?: Level;
}
interface SegView {
  key: string;
  src?: DialSegment;
  label: string;
  sub: string;
  gap: boolean;
  open: boolean;
  x: number;
  w: number;
  /** Frequencies with something at the chosen level. */
  wide: number;
  total: number;
  fromKhz: number;
  toKhz: number;
  cols: ColView[];
}

const openGaps = reactive(new Set<string>());
const dial = computed(() => buildDial(BANDS, props.slots, props.activities, props.fm));

function slotTitle(s: Slot): string {
  const b = s.broadcast;
  const lang = props.langName(b.lang);
  return `${fmtLocal(s.from)}–${fmtLocal(s.to)} · ${b.khz} kHz · ${b.station}${lang ? ` · ${lang}` : ""} (${s.bestLevel})`;
}
function blockView(slot: Slot, lane: number): BlockView {
  const a = frac(slot.from.getTime());
  const e = frac(slot.to.getTime());
  return {
    key: slotKey(slot),
    slot,
    a,
    e,
    top: `${a * 100}%`,
    height: `calc(${(e - a) * 100}% - 1px)`,
    left: lane * LANE + 1,
    bg: `${levelGradient(slot.samples, slot.from, slot.to, "bottom")}, var(--vp-c-bg)`,
    level: slot.bestLevel,
    name: slot.broadcast.station,
    lang: props.langName(slot.broadcast.lang),
    tiny: slot.to.getTime() - slot.from.getTime() < 15 * 60_000,
    title: slotTitle(slot),
  };
}
function markView(slot: Slot): MarkView {
  const a = frac(slot.from.getTime());
  const e = frac(slot.to.getTime());
  return {
    key: slotKey(slot),
    slot,
    top: `${a * 100}%`,
    height: `calc(${(e - a) * 100}% - 1px)`,
    level: slot.bestLevel,
    title: slotTitle(slot),
  };
}

const model = computed<SegView[]>(() => {
  const out: SegView[] = [];
  const measured = props.measuredKhz ?? [];
  let x = 0;
  for (const sg of dial.value) {
    const b = sg.band;
    if (!props.modes[modeGroup(b ? b.mode : "AM")]) continue;
    const gap = !b;
    const open = !gap || openGaps.has(sg.key);
    const cols: ColView[] = [];
    let cx = 0;
    let wide = 0;
    const add = (v: Omit<ColView, "x">) => {
      cols.push({ ...v, x: cx });
      cx += v.w;
    };
    for (const c of sg.columns) {
      const base = { khz: c.khz, measured: false, blocks: [], marks: [] };
      if (c.fm) {
        wide++;
        const mhz = (c.khz / 1000).toFixed(1);
        add({
          ...base,
          key: `f${c.khz}`,
          kind: "fm",
          w: c.fm.length * FM_LANE + 1,
          head: mhz,
          title: `${mhz} MHz`,
          fm: c.fm,
        });
        continue;
      }
      if (c.activity) {
        wide++;
        const a = c.activity;
        if (open) {
          add({
            ...base,
            key: `a${a.id}`,
            kind: "act",
            w: LANE + 1,
            head: String(a.fromKhz),
            title: `${a.fromKhz}–${a.toKhz} kHz`,
            activity: a,
            level: bestLevelOf(a.samples),
          });
        }
        continue;
      }
      if (!open) {
        if (c.slots.some((s) => LEVEL_RANK[s.bestLevel] >= props.minRank)) wide++;
        continue;
      }
      const l = layoutLanes(c.slots, props.minRank);
      if (l.lanes) {
        wide++;
        add({
          ...base,
          key: `k${c.khz}`,
          kind: "wide",
          w: l.lanes * LANE + (l.marks.length ? 10 : 0) + 1,
          head: String(c.khz),
          title: `Everything on ${c.khz} kHz at the selected time`,
          measured: measured.some((m) => Math.abs(m - c.khz) <= 1),
          blocks: l.placed.map((p) => blockView(p.slot, p.lane)),
          marks: l.marks.map(markView),
        });
      } else {
        add({
          ...base,
          key: `k${c.khz}`,
          kind: "slim",
          w: SLIM,
          head: "",
          title: `${c.khz} kHz: ${c.slots.length ? "nothing at this level in this window" : "nothing listed in this window"}`,
          marks: c.slots.map(markView),
        });
      }
    }
    const w = open ? cx + 2 : FOLD;
    const range = b?.kind === "fm" ? "87.5–108 MHz" : rangeLabel(sg.fromKhz, sg.toKhz);
    out.push({
      key: sg.key,
      src: sg,
      label: b ? b.label : range,
      sub: b
        ? `${range} · ${wide} ${b.kind === "fm" ? "in reach" : "audible"}`
        : `between bands · ${wide} audible`,
      gap,
      open,
      x,
      w,
      wide,
      total: sg.columns.length,
      fromKhz: sg.fromKhz,
      toKhz: sg.toKhz,
      cols,
    });
    x += w;
  }
  // An empty FM band still says why it is empty.
  const fmBand = BANDS.find((b) => b.kind === "fm");
  if (fmBand && props.modes.FM && !props.fm.length && props.fmNote) {
    const w = 240;
    out.push({
      key: fmBand.id,
      label: fmBand.label,
      sub: "87.5–108 MHz",
      gap: false,
      open: true,
      x,
      w: w + 2,
      wide: 0,
      total: 0,
      fromKhz: fmBand.fromKhz,
      toKhz: fmBand.toKhz,
      cols: [
        {
          key: "fm-note",
          khz: fmBand.fromKhz,
          x: 0,
          w,
          kind: "note",
          head: "",
          title: "",
          measured: false,
          blocks: [],
          marks: [],
        },
      ],
    });
  }
  return out;
});
const totalW = computed(() => model.value.reduce((n, s) => n + s.w, 0));
const anyWide = computed(() => model.value.some((s) => s.wide > 0));
const bandSegs = computed(() => model.value.filter((s) => !s.gap));

const selKey = computed(() => selectionKey(props.selected));
const tunedKhz = computed(() => props.tuned?.khz);
const isTuned = (khz: number) =>
  tunedKhz.value !== undefined && Math.abs(khz - tunedKhz.value) < 0.05;

// ---------------------------------------------------------------- scroll
const scroller = ref<HTMLElement>();
const scrollX = ref(0);
const viewW = ref(0);
const bodyH = ref(512);

/** The band at the left edge of the view. */
const spy = computed(() => {
  const x = scrollX.value + 30;
  let hit: SegView | undefined;
  for (const sg of model.value) {
    if (sg.x <= x) hit = sg;
    else break;
  }
  return hit;
});

// ------------------------------------------------- chips for the radio's band menu
/** Every dial column once, with the radio group it belongs to and whether it is audible. */
const laneCols = computed(() => {
  const out: { khz: number; laneId?: string; audible: boolean; likely: boolean }[] = [];
  const t = props.at.getTime();
  for (const sg of model.value) {
    if (!sg.src) {
      for (const c of sg.cols) {
        out.push({
          khz: c.khz,
          laneId: props.lanes.laneOf(c.khz)?.id,
          audible: false,
          likely: false,
        });
      }
      continue;
    }
    for (const c of sg.src.columns) {
      const lane = props.lanes.laneOf(c.khz, c.slots[0]?.band);
      const audible =
        !!c.fm || !!c.activity || c.slots.some((s) => LEVEL_RANK[s.bestLevel] >= props.minRank);
      const likely = !c.fm && !c.activity && candidatesAt(c.slots, t)[0]?.level === "likely";
      out.push({ khz: c.khz, laneId: lane?.id, audible, likely });
    }
  }
  return out;
});
/** The radio lists a frequency under every band whose range holds it. */
const inLane = (lane: Lane, khz: number) => khz >= lane.fromKhz && khz <= lane.toKhz;
/** One chip per preset that has any column, in the radio's menu order. */
const laneChips = computed(() => {
  if (props.lanes.by !== "receiver") return [];
  return props.lanes.groups
    .map((lane) => {
      const mine = laneCols.value.filter((c) => inLane(lane, c.khz));
      return { lane, total: mine.length, audible: mine.filter((c) => c.audible).length };
    })
    .filter((c) => c.total > 0);
});
/** The frequency at the left edge of the view. */
const edgeKhz = computed(() => {
  const x = scrollX.value + 1;
  for (const sg of model.value) {
    if (sg.x + sg.w <= x) continue;
    return sg.cols.find((c) => sg.x + c.x + c.w > x)?.khz ?? sg.fromKhz;
  }
  return undefined;
});
/** The chip last clicked; it stays lit while the left edge is inside its range. */
const jumped = ref<Lane>();
const activeLane = computed(() => {
  const khz = edgeKhz.value;
  if (khz === undefined) return undefined;
  if (jumped.value && inLane(jumped.value, khz)) return jumped.value;
  return props.lanes.laneOf(khz);
});
/**
 * Bring a group's first column with something at the chosen level to the left
 * edge; a group with nothing audible opens at its first column. With a filter
 * on, the start of a wide group (ALL begins in LW) is often empty.
 */
function scrollToLane(lane: Lane) {
  const mine = laneCols.value.filter((c) => inLane(lane, c.khz));
  const first = mine.find((c) => c.audible) ?? mine[0];
  jumped.value = lane;
  void scrollToKhz(first ? first.khz : lane.fromKhz, "start");
}

function scrollToSeg(sg: SegView) {
  if (scroller.value) scroller.value.scrollLeft = sg.x;
}
/** Bring the column at (or just above) a frequency into view, opening a folded stretch if needed. */
async function scrollToKhz(khz: number, align: "centre" | "start" = "centre") {
  const folded = model.value.find(
    (s) => s.gap && !s.open && s.total > 0 && khz > s.fromKhz && khz < s.toKhz,
  );
  if (folded) {
    openGaps.add(folded.key);
    await nextTick();
  }
  const el = scroller.value;
  if (!el) return;
  for (const sg of model.value) {
    for (const c of sg.cols) {
      if (c.khz < khz - 0.05) continue;
      el.scrollLeft =
        sg.x + c.x - (align === "start" ? 0 : Math.max(0, (el.clientWidth - GUTTER - c.w) / 2));
      return;
    }
  }
}
function toggleGap(sg: SegView) {
  if (openGaps.has(sg.key)) openGaps.delete(sg.key);
  else openGaps.add(sg.key);
}

let raf = 0;
function onScroll() {
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    if (scroller.value) scrollX.value = scroller.value.scrollLeft;
  });
}
function fit() {
  const el = scroller.value;
  if (!el || !el.clientHeight) return;
  const minHour = hours.value > 12 ? 34 : 54;
  bodyH.value = Math.max(hours.value * minHour, el.clientHeight - HEAD - 1);
  viewW.value = el.clientWidth;
}

// Keep the same frequency at the left edge when the columns change width
// (a filter, a fold); on the first data, open on the band with the most to hear.
let started = false;
watch(model, (next, prev) => {
  const el = scroller.value;
  if (!el) return;
  if (!started) {
    if (!next.some((s) => s.wide > 0 && s.src?.band?.kind !== "fm")) return;
    started = true;
    if (props.tuned) return;
    const t = props.at.getTime();
    if (props.lanes.by === "receiver") {
      const likely = new Map<string, number>();
      for (const c of laneCols.value) {
        if (c.likely && c.laneId) likely.set(c.laneId, (likely.get(c.laneId) ?? 0) + 1);
      }
      let pick: Lane | undefined;
      for (const l of props.lanes.groups) {
        if (l.fm || l.catchAll) continue;
        if ((likely.get(l.id) ?? 0) > (likely.get(pick?.id ?? "") ?? 0)) pick = l;
      }
      if (pick) {
        const lane = pick;
        void nextTick(() => scrollToLane(lane));
      }
      return;
    }
    let best: SegView | undefined;
    let most = 0;
    for (const sg of next) {
      if (sg.src?.band?.kind !== "sw") continue;
      let n = 0;
      for (const c of sg.src.columns) if (candidatesAt(c.slots, t)[0]?.level === "likely") n++;
      if (n > most) {
        most = n;
        best = sg;
      }
    }
    if (best) {
      const sg = best;
      void nextTick(() => scrollToSeg(sg));
    }
    return;
  }
  const x = el.scrollLeft;
  const from = prev.find((s) => s.x + s.w > x);
  if (!from) return;
  const khz = from.cols.find((c) => from.x + c.x + c.w > x)?.khz;
  void nextTick(() => {
    const to = next.find((s) => s.key === from.key);
    if (!to) return;
    const c = khz === undefined ? undefined : to.cols.find((col) => col.khz >= khz);
    el.scrollLeft = to.x + (c ? c.x : 0);
  });
});
watch(
  () => props.tuned,
  (t) => {
    if (t) void scrollToKhz(t.khz);
  },
  { flush: "post" },
);
watch(hours, fit);

let ro: ResizeObserver | undefined;
onMounted(() => {
  fit();
  if (typeof ResizeObserver !== "undefined" && scroller.value) {
    ro = new ResizeObserver(fit);
    ro.observe(scroller.value);
  }
  if (props.tuned) void nextTick(() => scrollToKhz(props.tuned!.khz));
});
onBeforeUnmount(() => {
  ro?.disconnect();
  cancelAnimationFrame(raf);
});

function onGutter(e: MouseEvent) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
  const f = Math.min(0.999, Math.max(0, (e.clientY - r.top) / r.height));
  const step = 5 * 60_000;
  emit("update:at", new Date(w0.value + Math.round((f * spanMs.value) / step) * step));
}

// ------------------------------------------------------------ dial strip
// Drawn like the radio's own scale for the band in view: a mark for every
// station on air at the selected time, a pointer on the tuned frequency.
/** "49 m" or "between bands"; with the radio's group first when the planner follows it. */
function stripName(sg: SegView): string {
  if (props.lanes.by === "receiver") {
    const l = activeLane.value;
    const band = sg.gap ? "between bands" : sg.label;
    return l && l.label.toLowerCase() !== band.toLowerCase() ? `${l.label} · ${band}` : band;
  }
  return `${sg.label}${sg.gap ? " · between bands" : ""}`;
}
const strip = computed(() => {
  const sg = spy.value;
  const src = sg?.src;
  if (!sg || !src || !src.columns.length) return undefined;
  const first = src.columns[0].khz;
  const last = src.columns[src.columns.length - 1].khz;
  let a = src.fromKhz;
  let z = src.toKhz;
  if (sg.gap) {
    a = Math.floor(first / 100) * 100;
    z = Math.ceil(last / 100) * 100;
  } else {
    if (first < a) a = Math.floor(first / 10) * 10;
    if (last > z) z = Math.ceil(last / 10) * 10;
  }
  const span = Math.max(1, z - a);
  const pos = (f: number) => `${((f - a) / span) * 100}%`;
  const step =
    span <= 600 ? 100 : span <= 1500 ? 200 : span <= 6000 ? 500 : span <= 12000 ? 1000 : 2000;
  const minor = step === 100 ? 5 : step / 10;
  const scale: { left: string; size: string; label?: string }[] = [];
  for (let f = Math.ceil(a / minor) * minor; f <= z; f += minor) {
    const big = f % step === 0;
    scale.push({
      left: pos(f),
      size: big ? "b" : f % (step / 2) === 0 ? "m" : "",
      label: big
        ? a >= 87000
          ? String(f / 1000)
          : f >= 3000
            ? (f / 1000).toFixed(3)
            : String(f)
        : undefined,
    });
  }
  const t = props.at.getTime();
  const marks: { key: string; left: string; bottom: string; cls: string; title: string }[] = [];
  const ranges: { key: string; left: string; width: string; title: string }[] = [];
  for (const c of src.columns) {
    if (c.fm) {
      // The colour of the nearest transmitter on the channel.
      const nearest = c.fm.reduce((a, b) =>
        (b.transmitter?.distanceKm ?? Infinity) < (a.transmitter?.distanceKm ?? Infinity) ? b : a,
      );
      marks.push({
        key: `f${c.khz}`,
        left: pos(c.khz),
        bottom: "26px",
        cls: `fm ${fmTier(nearest)}`,
        title: `${(c.khz / 1000).toFixed(1)} MHz ${c.fm.map((s) => s.name).join(", ")}`,
      });
    } else if (c.activity) {
      const act = c.activity;
      ranges.push({
        key: act.id,
        left: pos(act.fromKhz),
        width: `${((act.toKhz - act.fromKhz) / span) * 100}%`,
        title: act.label,
      });
    } else if (c.slots.length) {
      candidatesAt(c.slots, t)
        .slice(0, 3)
        .forEach((cand, i) =>
          marks.push({
            key: `${c.khz}:${i}`,
            left: pos(c.khz),
            bottom: `${26 + i * 5}px`,
            cls: `${cand.level}${LEVEL_RANK[cand.level] < props.minRank ? " dim" : ""}`,
            title: `${c.khz} kHz · ${cand.slot.broadcast.station} (${cand.level})`,
          }),
        );
    }
  }
  // The part of the band the columns below show.
  let win: { left: string; width: string } | undefined;
  const x0 = scrollX.value - sg.x;
  const x1 = x0 + viewW.value - GUTTER;
  const seen = sg.cols.filter((c) => c.x + c.w > x0 && c.x < x1);
  if (seen.length) {
    const f0 = seen[0].khz;
    const f1 = seen[seen.length - 1].khz;
    win = { left: pos(f0), width: `max(8px, ${((f1 - f0) / span) * 100}%)` };
  }
  const tk = tunedKhz.value;
  return {
    a,
    span,
    label: `${stripName(sg)} · on air at ${fmtLocal(props.at)}`,
    ticks: scale,
    marks,
    ranges,
    win,
    pointer: tk !== undefined && tk >= a && tk <= z ? pos(tk) : undefined,
  };
});
function onStrip(e: MouseEvent) {
  const s = strip.value;
  if (!s) return;
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
  void scrollToKhz(s.a + ((e.clientX - r.left) / r.width) * s.span);
}
</script>

<template>
  <div class="fview">
    <nav class="bands" aria-label="Jump to a band">
      <button
        v-for="c in laneChips"
        :key="c.lane.id"
        class="chip"
        :class="{ on: activeLane?.id === c.lane.id, none: !c.audible }"
        @click="scrollToLane(c.lane)"
      >
        {{ c.lane.label }} <small>{{ c.audible }}</small>
      </button>
      <button
        v-for="sg in lanes.by === 'receiver' ? [] : bandSegs"
        :key="sg.key"
        class="chip"
        :class="{ on: spy?.key === sg.key, none: !sg.wide }"
        @click="scrollToSeg(sg)"
      >
        {{ sg.label }} <small>{{ sg.wide }}</small>
      </button>
    </nav>

    <div class="dial">
      <div
        v-if="strip"
        class="dial-in"
        title="Click to jump to that part of the band"
        @click="onStrip"
      >
        <span class="dl">{{ strip.label }}</span>
        <template v-for="(t, i) in strip.ticks" :key="i">
          <i class="dt" :class="t.size" :style="{ left: t.left }" />
          <span v-if="t.label" class="dlab" :style="{ left: t.left }">{{ t.label }}</span>
        </template>
        <i
          v-for="r in strip.ranges"
          :key="r.key"
          class="da"
          :style="{ left: r.left, width: r.width }"
          :title="r.title"
        />
        <i
          v-for="m in strip.marks"
          :key="m.key"
          class="dm"
          :class="m.cls"
          :style="{ left: m.left, bottom: m.bottom }"
          :title="m.title"
        />
        <i v-if="strip.win" class="dv" :style="strip.win" />
        <i v-if="strip.pointer" class="dp" :style="{ left: strip.pointer }" />
      </div>
    </div>

    <p v-if="loading && !anyWide" class="state">Loading schedule…</p>
    <p v-else-if="!anyWide" class="state">Nothing matches these filters in this window.</p>

    <div
      ref="scroller"
      class="fv"
      tabindex="0"
      aria-label="Schedule by frequency"
      :style="{ '--cur': cur, '--bh': bodyH + 'px', '--hrs': hours }"
      @scroll.passive="onScroll"
    >
      <div class="fv-in" :style="{ width: totalW + GUTTER + 'px' }">
        <div class="fv-head">
          <div class="corner"><span>kHz</span><span>local</span></div>
          <template v-for="sg in model" :key="sg.key">
            <button
              v-if="!sg.open"
              class="fold-h"
              :style="{ width: sg.w + 'px' }"
              :title="`Show ${sg.label}, between bands: ${sg.wide} audible of ${sg.total} listed`"
              :aria-label="`Show ${sg.label}, between bands`"
              @click="toggleGap(sg)"
            >
              ▸
            </button>
            <div v-else class="sg-h" :class="{ gap: sg.gap }" :style="{ width: sg.w + 'px' }">
              <div class="sg-n">
                <span>
                  <b>{{ sg.label }}</b>
                  <small>{{ sg.sub }}</small>
                  <button v-if="sg.gap" class="fold" @click="toggleGap(sg)">fold</button>
                </span>
              </div>
              <div class="sg-c">
                <template v-for="c in sg.cols" :key="c.key">
                  <button
                    v-if="c.kind === 'wide'"
                    class="ch"
                    :class="{ hit: isTuned(c.khz) }"
                    :style="{ width: c.w + 'px' }"
                    :title="c.title"
                    @click="emit('tune', c.khz)"
                  >
                    {{ c.head
                    }}<i v-if="c.measured" class="meas" title="Measured on your radio (imported)" />
                  </button>
                  <div
                    v-else
                    class="ch"
                    :class="[c.kind, { l: c.khz % 50 === 0, hit: isTuned(c.khz) }]"
                    :style="{ width: c.w + 'px' }"
                    :title="c.title"
                  >
                    {{ c.head }}
                  </div>
                </template>
              </div>
            </div>
          </template>
        </div>

        <div class="fv-body">
          <div class="fv-time" title="Click to move the time" @click="onGutter">
            <span v-for="t in ticks" :key="t.top" :class="t.edge" :style="{ top: t.top + '%' }">
              <b>{{ t.local }}</b><small>{{ t.utc }}</small>
            </span>
            <b class="nowl">{{ fmtLocal(at) }}</b>
          </div>
          <div class="nights" aria-hidden="true">
            <i
              v-for="(n, i) in nights"
              :key="i"
              :style="{ top: n.top + '%', height: n.height + '%' }"
            />
          </div>

          <template v-for="sg in model" :key="sg.key">
            <button
              v-if="!sg.open"
              class="fold-b"
              :style="{ width: sg.w + 'px' }"
              :title="`Show ${sg.label}, between bands: ${sg.wide} audible of ${sg.total} listed`"
              @click="toggleGap(sg)"
            >
              <span>{{ sg.label }} · {{ sg.wide }} between bands</span>
            </button>
            <div v-else class="sg-b" :style="{ width: sg.w + 'px' }">
              <div
                v-for="c in sg.cols"
                :key="c.key"
                class="col"
                :class="[c.kind, { hit: isTuned(c.khz) }]"
                :style="{ width: c.w + 'px' }"
              >
                <template v-if="c.fm">
                  <button
                    v-for="(st, i) in c.fm"
                    :key="st.name + i"
                    class="bl v"
                    :class="[fmTier(st), { sel: selKey === fmSelKey(st) }]"
                    :style="{ left: i * FM_LANE + 1 + 'px', width: FM_LANE - 3 + 'px' }"
                    :title="`${st.mhz.toFixed(1)} MHz ${st.name} · ${fmSummary(st)}`"
                    @click="emit('select', { kind: 'fm', station: st })"
                  >
                    {{ st.name }}
                  </button>
                </template>
                <button
                  v-else-if="c.activity"
                  class="bl act"
                  :class="[c.level, { sel: selKey === 'act:' + c.activity.id }]"
                  :style="{ left: '1px', width: LANE - 2 + 'px' }"
                  :title="`${c.activity.label}: ${c.activity.note}`"
                  @click="emit('select', { kind: 'activity', activity: c.activity })"
                >
                  <b>{{ c.activity.label }}</b>
                  <span
                    >{{ c.activity.mode }}, {{ c.activity.fromKhz }}–{{ c.activity.toKhz }} kHz.
                    Activity, not a schedule.</span
                  >
                </button>
                <p v-else-if="c.kind === 'note'" class="note">{{ fmNote }}</p>
                <template v-else>
                  <button
                    v-for="b in c.blocks"
                    :key="b.key"
                    v-memo="[b.key, b.bg, b.top, b.height, b.left, b.lang, selKey === b.key]"
                    class="bl t"
                    :class="[b.level, { tiny: b.tiny, sel: selKey === b.key }]"
                    :style="{
                      top: b.top,
                      height: b.height,
                      left: b.left + 'px',
                      width: LANE - 2 + 'px',
                      background: b.bg,
                      '--a': b.a,
                      '--e': b.e,
                    }"
                    :title="b.title"
                    @click="emit('select', { kind: 'slot', slot: b.slot })"
                  >
                    <template v-if="!b.tiny"><b>{{ b.name }}</b><span>{{ b.lang }}</span></template>
                  </button>
                  <button
                    v-for="m in c.marks"
                    :key="m.key"
                    v-memo="[m.key, m.top, m.height, m.level, selKey === m.key]"
                    class="mk"
                    :class="[m.level, { sel: selKey === m.key }]"
                    :style="{ top: m.top, height: m.height }"
                    :title="m.title"
                    @click="emit('select', { kind: 'slot', slot: m.slot })"
                  />
                </template>
              </div>
            </div>
          </template>
          <div class="nowline" aria-hidden="true" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fview {
  --line: var(--vp-c-divider);
  --line2: color-mix(in srgb, var(--vp-c-divider) 55%, transparent);
  --now: var(--vp-c-danger-1, #e11d48);
  --gw: 50px;
  --mono: var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.likely {
  --c: var(--ex-likely);
}
.possible {
  --c: var(--ex-possible);
}
.unlikely {
  --c: var(--ex-unlikely);
}

/* band chips */
.bands {
  flex: none;
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding: 8px 12px;
  border-bottom: 1px solid var(--line);
}
.chip {
  flex: none;
  display: inline-flex;
  gap: 6px;
  align-items: baseline;
  padding: 2px 10px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--vp-c-bg);
  font-size: 12.5px;
  color: var(--vp-c-text-1);
  white-space: nowrap;
  cursor: pointer;
}
.chip small {
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-3);
}
.chip.on {
  background: var(--vp-c-brand-soft);
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  font-weight: 600;
}
.chip.none {
  color: var(--vp-c-text-3);
}
.chip.on small {
  color: var(--vp-c-brand-1);
}

/* dial strip */
.dial {
  flex: none;
  min-height: 65px;
  padding: 4px 22px 2px;
  border-bottom: 1px solid var(--line);
}
.dial-in {
  position: relative;
  height: 58px;
  cursor: pointer;
}
.dl {
  position: absolute;
  left: 0;
  top: 0;
  font-size: 11px;
  line-height: 14px;
  color: var(--vp-c-text-3);
  white-space: nowrap;
}
.dt {
  position: absolute;
  bottom: 13px;
  width: 1px;
  height: 4px;
  margin-left: -0.5px;
  background: var(--vp-c-text-3);
  opacity: 0.7;
}
.dt.m {
  height: 7px;
}
.dt.b {
  height: 10px;
  opacity: 1;
  background: var(--vp-c-text-2);
}
.dlab {
  position: absolute;
  bottom: 0;
  transform: translateX(-50%);
  font: 500 10px/12px var(--mono);
  color: var(--vp-c-text-2);
}
.dm {
  position: absolute;
  width: 8px;
  height: 3px;
  margin-left: -4px;
  border-radius: 1px;
  background: var(--c);
}
.dm.dim {
  opacity: 0.4;
}
.dm.fm {
  width: 3px;
  height: 9px;
  margin-left: -1.5px;
  background: var(--vp-c-text-3);
}
.dm.fm.near {
  background: var(--ex-fm-near);
}
.dm.fm.regional {
  background: var(--ex-fm-regional);
}
.dm.fm.distant {
  background: var(--ex-fm-distant);
  opacity: 0.6;
}
.da {
  position: absolute;
  bottom: 26px;
  height: 4px;
  border-radius: 2px;
  background: repeating-linear-gradient(90deg, var(--ex-possible) 0 5px, transparent 5px 8px);
}
.dp {
  position: absolute;
  top: 16px;
  bottom: 13px;
  width: 2px;
  margin-left: -1px;
  background: var(--now);
}
.dp::before {
  content: "";
  position: absolute;
  left: -4px;
  top: -2px;
  border: 5px solid transparent;
  border-top-color: var(--now);
  border-bottom: 0;
}
.dv {
  position: absolute;
  top: 15px;
  bottom: 12px;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 3px;
  background: var(--vp-c-brand-soft);
  pointer-events: none;
}
.state {
  flex: none;
  margin: 0;
  padding: 8px 12px;
  border-bottom: 1px solid var(--line);
  font-size: 13px;
  color: var(--vp-c-text-2);
}

/* grid */
.fv {
  flex: 1;
  min-height: 0;
  overflow: auto;
  position: relative;
  overscroll-behavior-x: contain;
}
.fv-in {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 100%;
}
.fv-head {
  position: sticky;
  top: 0;
  z-index: 6;
  display: flex;
  height: 51px;
  background: var(--vp-c-bg);
  border-bottom: 1px solid var(--line);
}
.corner {
  position: sticky;
  left: 0;
  z-index: 7;
  flex: none;
  width: var(--gw);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 5px 6px;
  background: var(--vp-c-bg);
  border-right: 1px solid var(--line);
  font-size: 10px;
  line-height: 1.2;
  color: var(--vp-c-text-3);
  text-align: right;
}
.sg-h {
  flex: none;
  display: flex;
  flex-direction: column;
  border-right: 2px solid var(--line);
}
.sg-n {
  height: 25px;
  display: flex;
  align-items: center;
  overflow: clip;
  background: var(--vp-c-bg-soft);
  border-bottom: 1px solid var(--line);
  font-size: 12.5px;
  white-space: nowrap;
}
.sg-n > span {
  position: sticky;
  left: var(--gw);
  display: inline-flex;
  gap: 8px;
  align-items: baseline;
  padding: 0 10px;
}
.sg-n b {
  font-weight: 600;
}
.sg-n small {
  font-size: 11px;
  color: var(--vp-c-text-3);
}
.sg-h.gap .sg-n b {
  font-weight: 500;
  color: var(--vp-c-text-2);
}
.fold {
  padding: 0 7px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--vp-c-bg);
  font-size: 10.5px;
  line-height: 15px;
  color: var(--vp-c-text-2);
  cursor: pointer;
}
.sg-c {
  display: flex;
  height: 25px;
}
.ch {
  flex: none;
  border-left: 1px solid var(--line2);
  font: 700 12.5px/25px var(--mono);
  color: var(--vp-c-text-1);
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
}
button.ch {
  cursor: pointer;
}
button.ch:hover {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
}
.ch.slim {
  position: relative;
}
.ch.slim::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 1px;
  height: 6px;
  background: var(--vp-c-text-3);
}
.ch.slim.l::after {
  height: 11px;
}
.ch.fm {
  font-size: 10.5px;
  font-weight: 500;
}
.ch.hit {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}
.meas {
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-left: 4px;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
}
.fold-h,
.fold-b {
  flex: none;
  border-right: 2px solid var(--line);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  cursor: pointer;
}
.fold-h {
  font-size: 12px;
}
.fold-b {
  display: flex;
  justify-content: center;
  padding-top: 10px;
}
.fold-b span {
  writing-mode: vertical-rl;
  font-size: 11.5px;
  white-space: nowrap;
}
.fold-h:hover,
.fold-b:hover {
  color: var(--vp-c-brand-1);
}
.fv-body {
  position: relative;
  display: flex;
  height: var(--bh, 512px);
}
.fv-time {
  position: sticky;
  left: 0;
  z-index: 4;
  flex: none;
  width: var(--gw);
  background: var(--vp-c-bg);
  border-right: 1px solid var(--line);
  cursor: pointer;
}
.fv-time span {
  position: absolute;
  right: 6px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  transform: translateY(-7px);
  line-height: 1.1;
}
.fv-time span.first {
  transform: translateY(3px);
}
.fv-time span.last {
  transform: translateY(-110%);
}
.fv-time span b {
  font: 600 11.5px/1.1 var(--mono);
  color: var(--vp-c-text-1);
}
.fv-time span small {
  font-size: 9.5px;
  color: var(--vp-c-text-3);
}
.nowl {
  position: absolute;
  left: 3px;
  right: 0;
  top: calc(var(--cur) * 100%);
  transform: translateY(-50%);
  padding: 2px 4px 2px 0;
  border-radius: 3px 0 0 3px;
  background: var(--now);
  color: #fff;
  font: 700 11px/1 var(--mono);
  text-align: right;
}
.nights {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--gw);
  right: 0;
  pointer-events: none;
}
.nights i {
  position: absolute;
  left: 0;
  right: 0;
  background: var(--ex-night);
}
.nowline {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(var(--cur) * 100%);
  height: 0;
  border-top: 2px solid var(--now);
  z-index: 3;
  pointer-events: none;
}
.sg-b {
  flex: none;
  display: flex;
  border-right: 2px solid var(--line);
  background-image: linear-gradient(to bottom, var(--line2) 1px, transparent 1px);
  background-size: 100% calc(100% / var(--hrs));
}
.col {
  flex: none;
  position: relative;
  border-left: 1px solid var(--line2);
}
.col.slim {
  background: color-mix(in srgb, var(--vp-c-bg-soft) 70%, transparent);
}
.col.hit {
  background: var(--vp-c-brand-soft);
}
.note {
  margin: 0;
  padding: 8px 10px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--vp-c-text-2);
}
.bl {
  position: absolute;
  z-index: 1;
  padding: 1px 4px 0 5px;
  border: 1px solid color-mix(in srgb, var(--line) 85%, transparent);
  border-left: 3px solid var(--c);
  border-radius: 3px;
  overflow: hidden;
  text-align: left;
  font-size: 11px;
  line-height: 13px;
  color: var(--vp-c-text-1);
  overflow-wrap: anywhere;
  cursor: pointer;
}
.bl b {
  font-weight: 600;
}
.bl span {
  color: var(--vp-c-text-2);
}
/*
 * A scheduled block knows its start and end as fractions of the window (--a,
 * --e). --on is 1 while the selected time (--cur) is inside it: then the label
 * drops to just under the time line and the block gets a firmer edge.
 */
.bl.t {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  --on: calc(
    clamp(0, (var(--cur) - var(--a)) * 100000 + 1, 1) *
      clamp(0, (var(--e) - var(--cur)) * 100000, 1)
  );
  box-shadow: inset 0 0 0 calc(var(--on) * 1px) var(--c);
}
.bl.t > * {
  flex: none;
  max-width: 100%;
}
.bl.t::before {
  content: "";
  flex: 0 1 calc(var(--on) * ((var(--cur) - var(--a)) * var(--bh) + 3px));
}
.bl.tiny {
  padding: 0;
}
.bl.act {
  top: 0;
  height: 100%;
  border-style: dashed;
  border-left-style: solid;
  font-style: italic;
  background-color: var(--vp-c-bg);
  background-image: repeating-linear-gradient(135deg, transparent 0 6px, var(--line2) 6px 8px);
}
.bl.v {
  top: 0;
  height: 100%;
  display: flex;
  align-items: center;
  padding: 6px 0;
  /* The colour says how far the transmitter is: near, regional, distant (or unknown). */
  --c: var(--vp-c-text-3);
  --fill: transparent;
  border-left: 1px solid var(--line);
  border-top: 3px solid var(--c);
  background: linear-gradient(var(--fill), var(--fill)), var(--vp-c-bg);
  writing-mode: vertical-rl;
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
}
.bl.v.near {
  --c: var(--ex-fm-near);
  --fill: var(--vp-c-brand-soft);
}
.bl.v.regional {
  --c: var(--ex-fm-regional);
  --fill: color-mix(in srgb, var(--vp-c-brand-soft) 45%, transparent);
}
.bl.v.distant {
  --c: var(--ex-fm-distant);
  font-weight: 500;
  color: var(--vp-c-text-2);
}
.bl:hover {
  z-index: 2;
  filter: brightness(0.96);
}
.bl.sel,
.bl:focus-visible,
.mk.sel,
.mk:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 0;
  z-index: 2;
}
.mk {
  position: absolute;
  z-index: 1;
  right: 2px;
  width: 6px;
  min-height: 3px;
  border-radius: 2px;
  background: var(--c);
  opacity: 0.75;
  cursor: pointer;
}
.col.slim .mk {
  right: auto;
  left: 50%;
  margin-left: -3px;
}
.mk:hover {
  opacity: 1;
}
.chip:focus-visible,
.fold:focus-visible,
.fold-h:focus-visible,
.fold-b:focus-visible,
button.ch:focus-visible,
.fv:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -2px;
}
</style>
