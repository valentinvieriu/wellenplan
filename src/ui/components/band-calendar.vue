<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import type { Activity, Band, FmStation, Level, Place, Slot, Window } from "../../domain/types.ts";
import { BANDS } from "../../domain/bands.ts";
import { sunTimes } from "../../domain/sun.ts";
import {
  bestLevelOf,
  fmtLocal,
  gradientFor,
  LEVEL_RANK,
  modeGroup,
  selectionKey,
  slotKey,
  type Selection,
} from "../helpers.ts";

const props = defineProps<{
  window: Window;
  slots: readonly Slot[];
  activities: readonly Activity[];
  fm: readonly FmStation[];
  // Shown in the FM lane when it has no rows.
  fmNote?: string;
  place: Place;
  modes: { AM: boolean; FM: boolean; SSB: boolean };
  selected?: Selection;
  now: Date;
  loading?: boolean;
  /** Frequencies (kHz) of non-FM stations imported from the radio: rows within 1 kHz get a badge. */
  measuredKhz?: readonly number[];
}>();
const emit = defineEmits<{ select: [Selection] }>();

// ------------------------------------------------------------------ zoom
const ZOOMS = [40, 60, 90, 130, 180, 260];
const hours = computed(() => (props.window.to.getTime() - props.window.from.getTime()) / 3600_000);
const zoomIdx = ref(2);
watch(hours, (h) => (zoomIdx.value = h > 12 ? 1 : 2), { immediate: true });
const pxPerHour = computed(() => ZOOMS[zoomIdx.value]);
const trackPx = computed(() => Math.round(hours.value * pxPerHour.value));

const spanMs = computed(() => props.window.to.getTime() - props.window.from.getTime());
const pct = (t: number) => ((t - props.window.from.getTime()) / spanMs.value) * 100;

// ------------------------------------------------------------------ axis
const ticks = computed(() => {
  const out: { pct: number; local: string; utc: string; day?: string }[] = [];
  const from = props.window.from.getTime();
  const t = new Date(from);
  t.setMinutes(0, 0, 0);
  if (t.getTime() < from) t.setHours(t.getHours() + 1);
  const step = hours.value > 14 ? 2 : 1;
  for (let i = 0; t.getTime() <= props.window.to.getTime(); i++) {
    if (i % step === 0) {
      const u = new Date(t);
      out.push({
        pct: pct(t.getTime()),
        local: String(t.getHours()).padStart(2, "0"),
        utc: `${String(u.getUTCHours()).padStart(2, "0")}${u.getUTCMinutes() ? ":" + String(u.getUTCMinutes()).padStart(2, "0") : ""}z`,
        day:
          t.getHours() === 0
            ? t.toLocaleDateString(undefined, { weekday: "short", day: "numeric" })
            : undefined,
      });
    }
    t.setHours(t.getHours() + 1);
  }
  return out;
});
const gridStyle = computed(() => {
  const first = ticks.value[0];
  return {
    "--ph": `${pxPerHour.value * (hours.value > 14 ? 2 : 1)}px`,
    "--off": `${first ? (first.pct / 100) * trackPx.value : 0}px`,
  };
});

// ------------------------------------------------------- night and now
const nights = computed(() => {
  const events: { t: number; kind: "dusk" | "dawn" }[] = [];
  for (let d = -1; d <= Math.ceil(hours.value / 24) + 1; d++) {
    const day = new Date(props.window.from.getTime() + d * 86400_000);
    const s = sunTimes(props.place.lat, props.place.lon, day);
    const dusk = s.dusk ?? s.sunset;
    const dawn = s.dawn ?? s.sunrise;
    if (dusk) events.push({ t: dusk.getTime(), kind: "dusk" });
    if (dawn) events.push({ t: dawn.getTime(), kind: "dawn" });
  }
  events.sort((a, b) => a.t - b.t);
  const out: { left: number; width: number }[] = [];
  for (let i = 0; i < events.length; i++) {
    if (events[i].kind !== "dusk") continue;
    const dawn = events.slice(i + 1).find((e) => e.kind === "dawn");
    if (!dawn) continue;
    const a = Math.max(pct(events[i].t), 0);
    const b = Math.min(pct(dawn.t), 100);
    if (b > a) out.push({ left: a, width: b - a });
  }
  return out;
});
const nowPct = computed(() => {
  const p = pct(props.now.getTime());
  return p >= 0 && p <= 100 ? p : undefined;
});

// ----------------------------------------------------------------- lanes
const ROW_H = 22;
interface Block {
  key: string;
  slot?: Slot;
  activity?: Activity;
  left: number;
  width: number;
  top: number;
  bg: string;
  level: Level;
  text: string;
  tag: string;
  title: string;
}
interface Row {
  key: string;
  gutter: string;
  height: number;
  blocks: Block[];
  fm?: FmStation;
  measured?: boolean;
}
interface Lane {
  band: Band;
  rows: Row[];
  likely: number;
  possible: number;
  total: number;
  density: string;
  empty: boolean;
}

function densityGradient(items: { samples: Slot["samples"]; from: Date; to: Date }[]): string {
  const buckets = Math.max(8, Math.round(hours.value * 4));
  const rank = new Uint8Array(buckets);
  const fromMs = props.window.from.getTime();
  const bMs = spanMs.value / buckets;
  for (const it of items) {
    const n = it.samples.length;
    for (let i = 0; i < n; i++) {
      const s = it.samples[i];
      const a = i === 0 ? it.from.getTime() : (it.samples[i - 1].at.getTime() + s.at.getTime()) / 2;
      const b =
        i === n - 1 ? it.to.getTime() : (it.samples[i + 1].at.getTime() + s.at.getTime()) / 2;
      const r = LEVEL_RANK[s.prediction.level] + 1;
      const i0 = Math.max(0, Math.floor((a - fromMs) / bMs));
      const i1 = Math.min(buckets - 1, Math.ceil((b - fromMs) / bMs) - 1);
      for (let k = i0; k <= i1; k++) if (rank[k] < r) rank[k] = r;
    }
  }
  const color = [
    "transparent",
    "var(--ex-unlikely-soft)",
    "var(--ex-possible)",
    "var(--ex-likely)",
  ];
  const stops: string[] = [];
  for (let k = 0; k < buckets; k++) {
    stops.push(
      `${color[rank[k]]} ${((k / buckets) * 100).toFixed(2)}% ${(((k + 1) / buckets) * 100).toFixed(2)}%`,
    );
  }
  return `linear-gradient(to right, ${stops.join(", ")})`;
}

function laneVisible(b: Band): boolean {
  return props.modes[modeGroup(b.mode)];
}

const lanes = computed<Lane[]>(() => {
  const slotsBy = new Map<string, Slot[]>();
  for (const s of props.slots) {
    const l = slotsBy.get(s.band.id);
    if (l) l.push(s);
    else slotsBy.set(s.band.id, [s]);
  }
  const actBy = new Map<string, Activity[]>();
  for (const a of props.activities) {
    const l = actBy.get(a.band.id);
    if (l) l.push(a);
    else actBy.set(a.band.id, [a]);
  }
  const out: Lane[] = [];
  for (const band of BANDS) {
    if (!laneVisible(band)) continue;
    if (band.kind === "fm") {
      const rows: Row[] = props.fm.map((st) => ({
        key: `fm${st.mhz}`,
        gutter: st.mhz.toFixed(1),
        height: ROW_H + 2,
        blocks: [],
        fm: st,
      }));
      out.push({
        band,
        rows,
        likely: 0,
        possible: 0,
        total: rows.length,
        density: "linear-gradient(var(--vp-c-brand-soft), var(--vp-c-brand-soft))",
        empty: false,
      });
      continue;
    }
    const slots = slotsBy.get(band.id) ?? [];
    const acts = actBy.get(band.id) ?? [];
    if (!slots.length && !acts.length) continue;
    const byKhz = new Map<number, Slot[]>();
    let likely = 0;
    let possible = 0;
    for (const s of slots) {
      const l = byKhz.get(s.broadcast.khz);
      if (l) l.push(s);
      else byKhz.set(s.broadcast.khz, [s]);
      if (s.bestLevel === "likely") likely++;
      else if (s.bestLevel === "possible") possible++;
    }
    const rows: Row[] = [];
    for (const khz of [...byKhz.keys()].sort((a, b) => a - b)) {
      const list = byKhz.get(khz)!.sort((a, b) => a.from.getTime() - b.from.getTime());
      const ends: number[] = [];
      const blocks: Block[] = [];
      for (const s of list) {
        const a = s.from.getTime();
        let sub = ends.findIndex((e) => e <= a);
        if (sub < 0) sub = ends.length;
        ends[sub] = s.to.getTime();
        const left = pct(a);
        const width = Math.max(0.25, pct(s.to.getTime()) - left);
        const b = s.broadcast;
        blocks.push({
          key: slotKey(s),
          slot: s,
          left,
          width,
          top: sub * ROW_H,
          bg: gradientFor(s.samples, s.from, s.to),
          level: s.bestLevel,
          text: b.station,
          tag: b.lang,
          title: `${b.station} (${b.lang}) ${khz} kHz ${fmtLocal(s.from)}–${fmtLocal(s.to)} local, ${s.bestLevel}`,
        });
      }
      rows.push({
        key: `k${khz}`,
        gutter: String(khz),
        height: Math.max(1, ends.length) * ROW_H + 2,
        blocks,
        measured: (props.measuredKhz ?? []).some((m) => Math.abs(m - khz) <= 1),
      });
    }
    for (const a of acts) {
      const lvl = bestLevelOf(a.samples);
      if (lvl === "likely") likely++;
      else if (lvl === "possible") possible++;
      rows.push({
        key: `act${a.id}`,
        gutter: `${(a.fromKhz / 1000).toFixed(a.fromKhz % 1000 ? 2 : 1)}`,
        height: ROW_H + 2,
        blocks: [
          {
            key: `act:${a.id}`,
            activity: a,
            left: 0,
            width: 100,
            top: 0,
            bg: gradientFor(a.samples, a.from, a.to),
            level: lvl,
            text: `${a.label} (${a.mode})`,
            tag: "",
            title: `${a.label}: ${a.note}`,
          },
        ],
      });
    }
    out.push({
      band,
      rows,
      likely,
      possible,
      total: slots.length + acts.length,
      density: densityGradient([...slots, ...acts]),
      empty: false,
    });
  }
  return out;
});

// collapse state: user choice overrides the default (collapsed when nothing likely/possible)
const override = reactive<Record<string, boolean>>({});
function isOpen(l: Lane): boolean {
  const o = override[l.band.id];
  if (o !== undefined) return o;
  if (l.band.kind === "fm") return true;
  return l.likely + l.possible > 0;
}
function toggle(l: Lane) {
  override[l.band.id] = !isOpen(l);
}
function setAll(open: boolean) {
  for (const l of lanes.value) override[l.band.id] = open;
}

const selKey = computed(() => selectionKey(props.selected));
function rangeText(b: Band): string {
  if (b.kind === "fm") return "87.5–108 MHz";
  return b.toKhz >= 10000
    ? `${b.fromKhz / 1000}–${b.toKhz / 1000} MHz`
    : `${b.fromKhz}–${b.toKhz} kHz`;
}
</script>

<template>
  <div class="cal" :style="{ '--w': `max(${trackPx}px, calc(100cqw - 190px))` }">
    <div class="tools">
      <span class="axis-note">Time in your local zone <small>(UTC beneath)</small></span>
      <span class="sp" />
      <button @click="setAll(true)">Expand all</button>
      <button @click="setAll(false)">Collapse all</button>
      <button :disabled="zoomIdx === 0" aria-label="Zoom out" @click="zoomIdx--">&minus;</button>
      <button :disabled="zoomIdx === ZOOMS.length - 1" aria-label="Zoom in" @click="zoomIdx++">
        +
      </button>
    </div>

    <div class="scroller" tabindex="-1">
      <div class="body" :style="gridStyle">
        <!-- axis -->
        <div class="axis">
          <div class="corner">Band</div>
          <div class="corner gut">kHz</div>
          <div class="axis-track">
            <div v-for="t in ticks" :key="t.pct" class="tick" :style="{ left: t.pct + '%' }">
              <b>{{ t.local }}</b>
              <small>{{ t.utc }}</small>
              <i v-if="t.day">{{ t.day }}</i>
            </div>
          </div>
        </div>

        <!-- overlay: night shading + now line -->
        <div class="overlay" aria-hidden="true">
          <div class="ov-track">
            <div
              v-for="(n, i) in nights"
              :key="i"
              class="night"
              :style="{ left: n.left + '%', width: n.width + '%' }"
            />
            <div v-if="nowPct !== undefined" class="now" :style="{ left: nowPct + '%' }">
              <span>now</span>
            </div>
          </div>
        </div>

        <div v-if="loading && !lanes.length" class="empty">Loading schedule…</div>
        <div v-else-if="!lanes.length" class="empty">
          Nothing matches these filters in this window.
        </div>

        <section v-for="l in lanes" :key="l.band.id" class="lane" :class="{ closed: !isOpen(l) }">
          <header class="lane-head">
            <button class="lh-btn" :aria-expanded="isOpen(l)" @click="toggle(l)">
              <span class="chev">{{ isOpen(l) ? "▾" : "▸" }}</span>
              <strong>{{ l.band.label }}</strong>
            </button>
            <div class="lh-meta">{{ rangeText(l.band) }} · {{ l.band.mode }}</div>
            <div class="lh-counts">
              <template v-if="l.band.kind === 'fm'">{{ l.total }} local</template>
              <template v-else>
                <span class="c-likely">{{ l.likely }}</span> likely ·
                <span class="c-possible">{{ l.possible }}</span> poss.
              </template>
            </div>
          </header>

          <div class="lane-body">
            <template v-if="isOpen(l)">
              <div v-if="l.band.kind === 'fm' && !l.rows.length" class="row note">
                <div class="gut" />
                <div class="note-text">{{ fmNote ?? "No FM list for this location yet" }}</div>
              </div>
              <div v-for="r in l.rows" :key="r.key" class="row">
                <div class="gut">
                  {{ r.gutter }}
                  <i v-if="r.measured" class="meas" title="Measured on your radio (imported)" />
                </div>
                <div class="track" :style="{ height: r.height + 'px' }">
                  <button
                    v-if="r.fm"
                    class="blk fm"
                    :class="{ sel: selKey === 'fm:' + r.fm.mhz }"
                    style="left: 0; width: 100%; top: 0"
                    :title="r.fm.note ?? ''"
                    @click="emit('select', { kind: 'fm', station: r.fm })"
                  >
                    <span class="nm">{{ r.fm.mhz.toFixed(1) }} MHz {{ r.fm.name }}</span>
                  </button>
                  <button
                    v-for="b in r.blocks"
                    :key="b.key"
                    v-memo="[b.key, b.bg, selKey === b.key]"
                    class="blk"
                    :class="[b.level, { act: !!b.activity, sel: selKey === b.key }]"
                    :style="{
                      left: b.left + '%',
                      width: b.width + '%',
                      top: b.top + 'px',
                      background: b.bg,
                    }"
                    :title="b.title"
                    @click="
                      emit(
                        'select',
                        b.slot
                          ? { kind: 'slot', slot: b.slot }
                          : { kind: 'activity', activity: b.activity! },
                      )
                    "
                  >
                    <span class="nm">{{ b.text }}</span>
                    <span v-if="b.tag" class="lg">{{ b.tag }}</span>
                  </button>
                </div>
              </div>
            </template>
            <div v-else class="row">
              <div class="gut dim">{{ l.total }}</div>
              <div class="track strip" :style="{ background: l.density }" />
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.meas {
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-left: 3px;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
}
.cal {
  --head-w: 132px;
  --gut-w: 54px;
  --line: var(--vp-c-divider);
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--vp-c-bg);
  min-width: 0;
}
.tools {
  display: flex;
  gap: 6px;
  align-items: center;
  padding: 6px 10px;
  border-bottom: 1px solid var(--line);
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.tools .sp {
  flex: 1;
}
.tools button {
  padding: 2px 9px;
  border: 1px solid var(--line);
  border-radius: 5px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 12px;
  cursor: pointer;
}
.tools button:disabled {
  opacity: 0.4;
  cursor: default;
}
.scroller {
  overflow: auto;
  max-height: calc(100vh - 230px);
  min-height: 260px;
  position: relative;
  container-type: inline-size;
}
.body {
  position: relative;
  width: calc(var(--head-w) + var(--gut-w) + var(--w));
  min-width: 100%;
}
.axis {
  position: sticky;
  top: 0;
  z-index: 6;
  display: flex;
  height: 40px;
  background: var(--vp-c-bg);
  border-bottom: 1px solid var(--line);
}
.corner {
  position: sticky;
  left: 0;
  z-index: 7;
  flex: none;
  width: var(--head-w);
  padding: 4px 8px;
  font-size: 11px;
  color: var(--vp-c-text-3);
  background: var(--vp-c-bg);
}
.corner.gut {
  left: var(--head-w);
  width: var(--gut-w);
  text-align: right;
  border-right: 1px solid var(--line);
}
.axis-track {
  position: relative;
  flex: none;
  width: var(--w);
}
.tick {
  position: absolute;
  top: 0;
  bottom: 0;
  padding-left: 4px;
  border-left: 1px solid var(--line);
  line-height: 1.1;
  display: flex;
  flex-direction: column;
  white-space: nowrap;
}
.tick b {
  font-size: 12px;
  color: var(--vp-c-text-1);
  margin-top: 5px;
}
.tick small {
  font-size: 10px;
  color: var(--vp-c-text-3);
}
.tick i {
  position: absolute;
  top: 3px;
  left: 24px;
  font-style: normal;
  font-size: 10px;
  color: var(--vp-c-brand-1);
}
.overlay {
  position: absolute;
  top: 40px;
  bottom: 0;
  left: calc(var(--head-w) + var(--gut-w));
  width: var(--w);
  pointer-events: none;
  z-index: 3;
}
.ov-track {
  position: relative;
  height: 100%;
}
.night {
  position: absolute;
  top: 0;
  bottom: 0;
  background: var(--ex-night);
}
.now {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 0;
  border-left: 2px solid var(--vp-c-danger-1, #e11d48);
}
.now span {
  position: absolute;
  top: 0;
  left: 3px;
  padding: 0 4px;
  font-size: 10px;
  border-radius: 3px;
  color: #fff;
  background: var(--vp-c-danger-1, #e11d48);
}
.empty {
  padding: 40px 20px;
  text-align: center;
  color: var(--vp-c-text-2);
  position: sticky;
  left: 0;
  max-width: 100vw;
}
.lane {
  display: flex;
  border-bottom: 1px solid var(--line);
}
.lane-head {
  position: sticky;
  left: 0;
  z-index: 5;
  flex: none;
  width: var(--head-w);
  padding: 6px 8px;
  background: var(--vp-c-bg-soft);
  border-right: 1px solid var(--line);
  align-self: stretch;
}
.lane.closed .lane-head {
  opacity: 0.85;
}
.lh-btn {
  display: flex;
  gap: 5px;
  align-items: baseline;
  padding: 0;
  font-size: 13px;
  color: var(--vp-c-text-1);
  cursor: pointer;
  text-align: left;
}
.lh-btn .chev {
  width: 10px;
  color: var(--vp-c-text-3);
}
.lh-meta {
  margin-top: 2px;
  font-size: 10.5px;
  color: var(--vp-c-text-3);
  line-height: 1.25;
}
.lh-counts {
  margin-top: 3px;
  font-size: 11px;
  color: var(--vp-c-text-2);
}
.c-likely {
  color: var(--ex-likely);
  font-weight: 700;
}
.c-possible {
  color: var(--ex-possible);
  font-weight: 700;
}
.lane-body {
  flex: none;
  width: calc(var(--gut-w) + var(--w));
}
.row {
  display: flex;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 50%, transparent);
}
.row:last-child {
  border-bottom: 0;
}
.gut {
  position: sticky;
  left: var(--head-w);
  z-index: 4;
  flex: none;
  width: var(--gut-w);
  padding: 3px 6px 0 0;
  text-align: right;
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg);
  border-right: 1px solid var(--line);
}
.gut.dim {
  color: var(--vp-c-text-3);
}
.track {
  position: relative;
  flex: none;
  width: var(--w);
  height: 24px;
  background-image: linear-gradient(
    to right,
    color-mix(in srgb, var(--line) 70%, transparent) 1px,
    transparent 1px
  );
  background-size: var(--ph) 100%;
  background-position: var(--off) 0;
}
.track.strip {
  height: 14px;
  align-self: center;
  margin: 3px 0;
  border-radius: 3px;
  background-size: 100% 100%;
  background-position: 0 0;
  opacity: 0.9;
}
.note-text {
  padding: 4px 10px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.blk {
  position: absolute;
  z-index: 1;
  height: 20px;
  margin-top: 1px;
  display: flex;
  gap: 4px;
  align-items: center;
  padding: 0 4px 3px 5px;
  overflow: hidden;
  white-space: nowrap;
  border: 1px solid color-mix(in srgb, var(--line) 80%, transparent);
  border-left-width: 3px;
  border-radius: 3px;
  font-size: 11px;
  line-height: 1;
  text-align: left;
  color: var(--vp-c-text-1);
  cursor: pointer;
}
.blk.likely {
  border-left-color: var(--ex-likely);
}
.blk.possible {
  border-left-color: var(--ex-possible);
}
.blk.unlikely {
  border-left-color: var(--ex-unlikely);
}
.blk .nm {
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.blk .lg {
  flex: none;
  padding: 0 3px;
  border-radius: 3px;
  font-size: 9.5px;
  background: color-mix(in srgb, var(--vp-c-bg) 70%, transparent);
  color: var(--vp-c-text-2);
}
.blk.act {
  border-style: dashed;
  background-blend-mode: normal;
  font-style: italic;
}
.blk.act::before {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    135deg,
    transparent 0 5px,
    color-mix(in srgb, var(--vp-c-bg) 60%, transparent) 5px 8px
  );
  pointer-events: none;
}
.blk.act > * {
  position: relative;
}
.blk.fm {
  background: var(--vp-c-brand-soft);
  border-left-color: var(--vp-c-brand-1);
}
.blk.sel,
.blk:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 0;
  z-index: 2;
}
.blk:hover {
  filter: brightness(0.95);
  z-index: 2;
}
@media (max-width: 640px) {
  .cal {
    --head-w: 104px;
    --gut-w: 44px;
  }
  .scroller {
    max-height: 70vh;
  }
}
</style>
