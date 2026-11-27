<script setup lang="ts">
// On air now: one row per frequency for the selected moment, in dial order.
// A shared frequency stays one row, its candidates ranked by audibility.
import { computed, nextTick, ref, watch } from "vue";
import type { Activity, Band, FmStation, Level, Slot, Window } from "../../domain/types.ts";
import { BANDS } from "../../domain/bands.ts";
import { candidatesAt, isCloseCall, rangeLabel, sampleAt, type Candidate } from "../dial.ts";
import {
  fmtLocal,
  LEVEL_RANK,
  modeGroup,
  selectionKey,
  slotKey,
  type Selection,
} from "../helpers.ts";

const props = defineProps<{
  window: Window;
  /** Everything the filters let through, at any audibility level. */
  slots: readonly Slot[];
  /** A frequency is listed when its strongest candidate reaches this rank right now. */
  minRank: number;
  activities: readonly Activity[];
  fm: readonly FmStation[];
  fmNote?: string;
  modes: { AM: boolean; FM: boolean; SSB: boolean };
  selected?: Selection;
  /** The selected time. */
  at: Date;
  /** The tuned frequency in kHz (FM included). A new object scrolls to it. */
  tuned?: { khz: number };
  loading?: boolean;
  measuredKhz?: readonly number[];
  langName: (code: string) => string;
  targetName: (code: string) => string;
}>();
const emit = defineEmits<{ select: [Selection]; tune: [number]; "update:at": [Date] }>();

const w0 = computed(() => props.window.from.getTime());
const w1 = computed(() => props.window.to.getTime());
const spanMs = computed(() => Math.max(1, w1.value - w0.value));
const pct = (t: number) => ((t - w0.value) / spanMs.value) * 100;
const cur = computed(() => `${Math.min(100, Math.max(0, pct(props.at.getTime())))}%`);
const endText = (d: Date) => (d.getTime() >= w1.value ? `${fmtLocal(d)}+` : fmtLocal(d));

// ---------------------------------------------------------------- index
/** Slots by band, then by frequency. */
const index = computed(() => {
  const out = new Map<string, Map<number, Slot[]>>();
  for (const s of props.slots) {
    let band = out.get(s.band.id);
    if (!band) out.set(s.band.id, (band = new Map()));
    const l = band.get(s.broadcast.khz);
    if (l) l.push(s);
    else band.set(s.broadcast.khz, [s]);
  }
  return out;
});

// ---------------------------------------------------------------- strips
interface Seg {
  left: string;
  width: string;
  level: Level;
  shared: boolean;
  title: string;
}
// The evening of one frequency: who wins when. Rebuilt only when the slots change.
const stripCache = new Map<number, Seg[]>();
watch([() => props.slots, w0, w1], () => stripCache.clear());
function stripFor(khz: number, slots: readonly Slot[]): Seg[] {
  let segs = stripCache.get(khz);
  if (segs) return segs;
  const step = 5 * 60_000;
  const runs: { key: string; from: number; to: number; c: Candidate[] }[] = [];
  for (let t = w0.value; t < w1.value; t += step) {
    const c = candidatesAt(slots, t);
    const shared = c.length > 1 && LEVEL_RANK[c[1].level] >= 1;
    const key = c.length ? `${slotKey(c[0].slot)}|${c[0].level}|${shared ? 1 : 0}` : "";
    const last = runs[runs.length - 1];
    if (last && last.key === key) last.to = t + step;
    else runs.push({ key, from: t, to: t + step, c });
  }
  segs = runs
    .filter((r) => r.key)
    .map((r) => {
      const top = r.c[0];
      const shared = r.c.length > 1 && LEVEL_RANK[r.c[1].level] >= 1;
      const b = top.slot.broadcast;
      return {
        left: `${pct(r.from)}%`,
        width: `calc(${pct(Math.min(r.to, w1.value)) - pct(r.from)}% - 1px)`,
        level: top.level,
        shared,
        title: `${fmtLocal(new Date(r.from))}–${fmtLocal(new Date(r.to))} ${b.station} · ${props.langName(b.lang)} (${top.level})${shared ? `, shared with ${r.c[1].slot.broadcast.station}` : ""}`,
      };
    });
  stripCache.set(khz, segs);
  return segs;
}

// ------------------------------------------------------------------ rows
interface Row {
  key: string;
  khz: number;
  kind: "slot" | "fm" | "act";
  // slot rows
  top?: Candidate;
  named: Candidate[];
  rest: Candidate[];
  close: boolean;
  until: string;
  after: string;
  measured: boolean;
  strip: Seg[];
  // fm and activity rows
  fm?: FmStation;
  activity?: Activity;
  level?: Level;
}
interface Group {
  band: Band;
  rows: Row[];
  likely: number;
  shared: number;
}

function thenText(slots: readonly Slot[], top: Candidate): string {
  const end = top.slot.to.getTime();
  if (end >= w1.value) return "";
  const at = candidatesAt(slots, end)[0];
  if (at) return `then ${at.slot.broadcast.station} · ${props.langName(at.slot.broadcast.lang)}`;
  let next: Slot | undefined;
  for (const s of slots) {
    if (s.from.getTime() >= end && (!next || s.from < next.from)) next = s;
  }
  return next
    ? `${fmtLocal(next.from)} ${next.broadcast.station} · ${props.langName(next.broadcast.lang)}`
    : "then silent";
}

const groups = computed<Group[]>(() => {
  const t = props.at.getTime();
  const measured = props.measuredKhz ?? [];
  const blank = { named: [], rest: [], close: false, until: "", after: "", measured: false };
  const out: Group[] = [];
  for (const band of BANDS) {
    if (!props.modes[modeGroup(band.mode)]) continue;
    const g: Group = { band, rows: [], likely: 0, shared: 0 };
    if (band.kind === "fm") {
      props.fm.forEach((st, i) =>
        g.rows.push({
          ...blank,
          key: `fm${st.mhz}:${i}`,
          khz: Math.round(st.mhz * 1000),
          kind: "fm",
          until: "all day",
          strip: [],
          fm: st,
        }),
      );
    }
    for (const [khz, slots] of index.value.get(band.id) ?? []) {
      const c = candidatesAt(slots, t);
      if (!c.length || LEVEL_RANK[c[0].level] < props.minRank) continue;
      const named: Candidate[] = [];
      const rest: Candidate[] = [];
      for (const x of c.slice(1)) {
        (LEVEL_RANK[x.level] >= props.minRank && named.length < 2 ? named : rest).push(x);
      }
      if (c[0].level === "likely") g.likely++;
      if (c.length > 1 && LEVEL_RANK[c[1].level] >= 1) g.shared++;
      g.rows.push({
        key: `k${khz}`,
        khz,
        kind: "slot",
        top: c[0],
        named,
        rest,
        close: isCloseCall(c),
        until: endText(c[0].slot.to),
        after: thenText(slots, c[0]),
        measured: measured.some((m) => Math.abs(m - khz) <= 1),
        strip: stripFor(khz, slots),
      });
    }
    for (const a of props.activities) {
      if (a.band.id !== band.id) continue;
      const level = sampleAt(a.samples, t)?.prediction.level ?? "unlikely";
      if (LEVEL_RANK[level] < props.minRank) continue;
      g.rows.push({
        ...blank,
        key: `act${a.id}`,
        khz: a.fromKhz,
        kind: "act",
        strip: [],
        activity: a,
        level,
      });
    }
    g.rows.sort((a, b) => a.khz - b.khz);
    out.push(g);
  }
  return out;
});

// ------------------------------------------------------------------ band
/** "all", a band id, or undefined until the first data picks the band with the most to hear. */
const band = ref<string>();
watch(
  groups,
  (g) => {
    if (band.value !== undefined || !props.slots.length) return;
    let best: Group | undefined;
    for (const x of g) {
      if (x.band.kind === "sw" && x.likely > (best?.likely ?? 0)) best = x;
    }
    band.value = best ? best.band.id : "all";
  },
  { immediate: true },
);
const chips = computed(() => groups.value.filter((g) => g.rows.length || g.band.id === band.value));
const shown = computed(() =>
  band.value === undefined || band.value === "all"
    ? groups.value.filter((g) => g.rows.length)
    : groups.value.filter((g) => g.band.id === band.value),
);
const total = computed(() => groups.value.reduce((n, g) => n + g.rows.length, 0));
const summary = computed(() => {
  const rows = shown.value.reduce((n, g) => n + g.rows.length, 0);
  const shared = shown.value.reduce((n, g) => n + g.shared, 0);
  return `On air at ${fmtLocal(props.at)} · ${rows} ${rows === 1 ? "frequency" : "frequencies"}${shared ? `, ${shared} shared` : ""}`;
});

const selKey = computed(() => selectionKey(props.selected));
const isTuned = (khz: number) =>
  props.tuned !== undefined && Math.abs(khz - props.tuned.khz) < 0.05;
const rowSelected = (r: Row) =>
  r.kind === "slot"
    ? selKey.value === slotKey(r.top!.slot)
    : r.kind === "fm"
      ? selKey.value === `fm:${r.fm!.mhz}`
      : selKey.value === `act:${r.activity!.id}`;

const list = ref<HTMLElement>();
watch(
  () => props.tuned,
  (t) => {
    if (!t) return;
    // Follow the tuned frequency to its band, unless every band is shown anyway.
    if (band.value !== "all") {
      const g = groups.value.find((x) => x.rows.some((r) => isTuned(r.khz)));
      const home =
        g?.band ?? BANDS.find((b) => b.id !== "sw-other" && t.khz >= b.fromKhz && t.khz <= b.toKhz);
      if (home) band.value = home.id;
    }
    void nextTick(() => list.value?.querySelector(".row.hit")?.scrollIntoView({ block: "center" }));
  },
  { immediate: true },
);

function pickBand(id: string) {
  band.value = id;
  if (list.value) list.value.scrollTop = 0;
}
function onStrip(e: MouseEvent) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
  const f = Math.min(0.999, Math.max(0, (e.clientX - r.left) / r.width));
  const step = 5 * 60_000;
  emit("update:at", new Date(w0.value + Math.round((f * spanMs.value) / step) * step));
}
function bandRange(b: Band): string {
  return b.kind === "fm" ? "87.5–108 MHz · FM" : `${rangeLabel(b.fromKhz, b.toKhz)} · ${b.mode}`;
}
const pickSlot = (slot: Slot) => emit("select", { kind: "slot", slot });
</script>

<template>
  <div class="nview" :style="{ '--cur': cur }">
    <nav class="bands" aria-label="Band">
      <button class="chip" :class="{ on: band === 'all' }" @click="pickBand('all')">
        All bands <small>{{ total }}</small>
      </button>
      <button
        v-for="g in chips"
        :key="g.band.id"
        class="chip"
        :class="{ on: band === g.band.id }"
        @click="pickBand(g.band.id)"
      >
        {{ g.band.label }} <small>{{ g.rows.length }}</small>
      </button>
    </nav>

    <div ref="list" class="list">
      <div class="cols">
        <div class="c-k">kHz</div>
        <div>{{ summary }}</div>
        <div>until</div>
        <div class="c-next">then</div>
        <div class="c-strip">this window</div>
      </div>

      <p v-if="loading && !slots.length" class="empty">Loading schedule…</p>
      <p v-else-if="!shown.length" class="empty">
        Nothing matches these filters at {{ fmtLocal(at) }}.
      </p>

      <section v-for="g in shown" :key="g.band.id">
        <h3 class="bh">
          <b>{{ g.band.label }}</b>
          <span>{{ bandRange(g.band) }}</span>
          <span class="cnt">
            {{ g.rows.length }} {{ g.band.kind === "fm" ? "local" : "on air"
            }}<template v-if="g.shared"> · {{ g.shared }} shared</template>
          </span>
        </h3>
        <p v-if="g.band.kind === 'fm' && !g.rows.length" class="empty">
          {{ fmNote ?? "No FM list for this location yet" }}
        </p>
        <p v-else-if="!g.rows.length" class="empty">
          Nothing at this level on {{ g.band.label }} at {{ fmtLocal(at) }}. Try "All", another
          band, or move the time.
        </p>

        <div
          v-for="r in g.rows"
          :key="r.key"
          class="row"
          :class="{ hit: isTuned(r.khz), sel: rowSelected(r) }"
        >
          <template v-if="r.kind === 'slot' && r.top">
            <button class="k" :title="`Everything on ${r.khz} kHz`" @click="emit('tune', r.khz)">
              {{ r.khz
              }}<i v-if="r.measured" class="meas" title="Measured on your radio (imported)" />
            </button>
            <div class="who">
              <div class="p1">
                <i
                  class="m"
                  :class="r.top.level"
                  :style="{ '--s': r.top.score + '%' }"
                  :title="`${r.top.level} (${Math.round(r.top.score)} of 100)`"
                />
                <button class="stn" title="Details" @click="pickSlot(r.top.slot)">
                  {{ r.top.slot.broadcast.station }}
                </button>
                <span class="lang">{{ langName(r.top.slot.broadcast.lang) }}</span>
                <span v-if="r.top.slot.broadcast.target.key" class="tgt">
                  to {{ targetName(r.top.slot.broadcast.target.key) }}
                </span>
                <span
                  v-if="r.close"
                  class="tag"
                  title="The top two are within 10 points: the language you hear settles it"
                  >close call</span
                >
              </div>
              <div v-if="r.named.length || r.rest.length" class="alts">
                <span>also here</span>
                <span v-for="x in r.named" :key="slotKey(x.slot)" class="alt">
                  <i class="dot" :class="x.level" :title="`${x.level} (${Math.round(x.score)})`" />
                  <button class="stn" title="Details" @click="pickSlot(x.slot)">
                    {{ x.slot.broadcast.station }}
                  </button>
                  <span>{{ langName(x.slot.broadcast.lang) }}</span>
                </span>
                <button
                  v-if="r.rest.length"
                  class="more"
                  :title="r.rest.map((x) => `${x.slot.broadcast.station} (${x.level})`).join(', ')"
                  @click="emit('tune', r.khz)"
                >
                  +{{ r.rest.length }} {{ r.named.length ? "more" : "weaker" }}
                </button>
              </div>
            </div>
            <div class="until">{{ r.until }}</div>
            <div class="next">{{ r.after }}</div>
            <div class="strip" title="Click to move the time" @click="onStrip">
              <i
                v-for="(s, i) in r.strip"
                :key="i"
                class="sg"
                :class="[s.level, { sh: s.shared }]"
                :style="{ left: s.left, width: s.width }"
                :title="s.title"
              />
            </div>
          </template>

          <template v-else-if="r.fm">
            <div class="k plain">{{ r.fm.mhz.toFixed(1) }}</div>
            <div class="who">
              <div class="p1">
                <button
                  class="stn"
                  title="Details"
                  @click="emit('select', { kind: 'fm', station: r.fm })"
                >
                  {{ r.fm.name }}
                </button>
                <span v-if="r.fm.note" class="tgt">{{ r.fm.note }}</span>
              </div>
            </div>
            <div class="until">{{ r.until }}</div>
            <div class="next" />
            <div class="strip plain"><i class="sg fm" style="left: 0; width: 100%" /></div>
          </template>

          <template v-else-if="r.activity">
            <div class="k plain" :title="`${r.activity.fromKhz}–${r.activity.toKhz} kHz`">
              {{ r.activity.fromKhz }}
            </div>
            <div class="who">
              <div class="p1">
                <i class="dot" :class="r.level" :title="r.level" />
                <button
                  class="stn act"
                  title="Details"
                  @click="emit('select', { kind: 'activity', activity: r.activity })"
                >
                  {{ r.activity.label }}
                </button>
                <span class="lang"
                  >{{ r.activity.mode }}, {{ r.activity.fromKhz }}–{{ r.activity.toKhz }} kHz</span
                >
                <span class="tag plain">activity, not a schedule</span>
              </div>
            </div>
            <div class="until" />
            <div class="next" />
            <div class="strip plain" />
          </template>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.nview {
  --line: var(--vp-c-divider);
  --line2: color-mix(in srgb, var(--vp-c-divider) 55%, transparent);
  --now: var(--vp-c-danger-1, #e11d48);
  --mono: var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  container-type: inline-size;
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
.chip.on small {
  color: var(--vp-c-brand-1);
}
.list {
  flex: 1;
  min-height: 0;
  overflow: auto;
  position: relative;
}
.cols,
.row {
  display: grid;
  grid-template-columns: 70px minmax(0, 1.6fr) 54px minmax(0, 1fr) 232px;
  column-gap: 12px;
  padding-inline: 12px;
}
.cols {
  position: sticky;
  top: 0;
  z-index: 3;
  height: 28px;
  align-items: center;
  background: var(--vp-c-bg);
  border-bottom: 1px solid var(--line);
  font-size: 11px;
  color: var(--vp-c-text-3);
  white-space: nowrap;
}
.cols .c-k {
  text-align: right;
}
.bh {
  position: sticky;
  top: 28px;
  z-index: 2;
  margin: 0;
  padding: 5px 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 2px 12px;
  align-items: baseline;
  background: var(--vp-c-bg-soft);
  border-bottom: 1px solid var(--line);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
}
.bh span {
  font-size: 11.5px;
  font-weight: 400;
  color: var(--vp-c-text-3);
}
.bh .cnt {
  margin-left: auto;
  color: var(--vp-c-text-2);
}
.row {
  padding-block: 5px;
  align-items: start;
  line-height: 22px;
  border-bottom: 1px solid var(--line2);
}
.row.hit {
  background: var(--vp-c-brand-soft);
}
.row.sel {
  box-shadow: inset 3px 0 0 var(--vp-c-brand-1);
}
.k {
  text-align: right;
  font: 700 14px/22px var(--mono);
  color: var(--vp-c-text-1);
  white-space: nowrap;
}
button.k {
  cursor: pointer;
}
button.k:hover,
.stn:hover {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
}
.meas {
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-left: 4px;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
}
.who {
  min-width: 0;
}
.p1 {
  display: flex;
  flex-wrap: wrap;
  gap: 0 8px;
  align-items: center;
}
.m {
  flex: none;
  display: inline-block;
  width: 30px;
  height: 6px;
  border-radius: 3px;
  background: var(--line);
  position: relative;
  overflow: hidden;
}
.m::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: var(--s);
  background: var(--c);
}
.dot {
  flex: none;
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--c);
}
.stn {
  text-align: left;
  font-weight: 600;
  font-size: 13.5px;
  line-height: 22px;
  color: var(--vp-c-text-1);
  cursor: pointer;
}
.stn.act {
  font-style: italic;
}
.lang {
  font-size: 12.5px;
}
.tgt {
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.tag {
  padding: 0 7px;
  border: 1px solid var(--ex-possible);
  border-radius: 999px;
  background: var(--ex-possible-soft);
  font-size: 10.5px;
  line-height: 16px;
  white-space: nowrap;
}
.tag.plain {
  border-color: var(--line);
  background: none;
  color: var(--vp-c-text-2);
}
.alts {
  display: flex;
  flex-wrap: wrap;
  gap: 0 12px;
  align-items: center;
  padding-left: 38px;
  font-size: 12px;
  line-height: 20px;
  color: var(--vp-c-text-2);
}
.alts .stn {
  font-size: 12px;
  font-weight: 500;
  line-height: 20px;
}
.alt {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 5px;
}
.more {
  padding: 0 7px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--vp-c-bg);
  font-size: 11px;
  line-height: 16px;
  color: var(--vp-c-text-2);
  cursor: pointer;
}
.more:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.until {
  font: 500 12px/22px var(--mono);
  color: var(--vp-c-text-2);
  white-space: nowrap;
}
.next {
  font-size: 12px;
  color: var(--vp-c-text-2);
  overflow-wrap: anywhere;
}
.strip {
  position: relative;
  height: 12px;
  margin-top: 5px;
  border-radius: 2px;
  background: var(--vp-c-bg-soft);
  overflow: hidden;
  cursor: pointer;
}
.strip.plain {
  cursor: default;
}
.strip::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--cur, 0%);
  width: 2px;
  margin-left: -1px;
  background: var(--now);
}
.sg {
  position: absolute;
  top: 0;
  bottom: 0;
  background-color: var(--c);
}
.sg.sh {
  background-image: repeating-linear-gradient(135deg, transparent 0 3px, var(--vp-c-bg) 3px 4.5px);
}
.sg.fm {
  background-color: var(--vp-c-brand-1);
  opacity: 0.35;
}
.empty {
  margin: 0;
  padding: 28px 16px;
  text-align: center;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
@container (max-width: 880px) {
  .cols,
  .row {
    grid-template-columns: 66px minmax(0, 1fr) 54px 130px;
  }
  .next,
  .c-next {
    display: none;
  }
}
@container (max-width: 560px) {
  .cols,
  .row {
    grid-template-columns: 60px minmax(0, 1fr) 54px;
    column-gap: 10px;
  }
  .strip,
  .c-strip {
    display: none;
  }
  .alts {
    padding-left: 0;
  }
}
</style>
