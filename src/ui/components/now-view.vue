<script setup lang="ts">
// On air now: one row per frequency for the selected moment, in dial order.
// A shared frequency stays one row, its candidates ranked by audibility.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { Activity, Band, FmStation, Level, Slot, Window } from "../../domain/types.ts";
import type { Lane, Lanes, Secondary } from "../lanes.ts";
import PresetTag from "./preset-tag.vue";
import { candidatesAt, isCloseCall, rangeLabel, sampleAt, type Candidate } from "../dial.ts";
import { fmSummary, PROXIMITY_HINT, PROXIMITY_LABEL } from "../../app/fm.ts";
import {
  fmSelKey,
  fmTier,
  fmtLocal,
  LEVEL_RANK,
  modeGroup,
  selectionKey,
  slotKey,
  type Selection,
} from "../helpers.ts";

const props = defineProps<{
  window: Window;
  /** How frequencies are grouped: the radio's band menu or the broadcast bands. */
  lanes: Lanes;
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
/** Slots by frequency. */
const index = computed(() => {
  const out = new Map<number, Slot[]>();
  for (const s of props.slots) {
    const l = out.get(s.broadcast.khz);
    if (l) l.push(s);
    else out.set(s.broadcast.khz, [s]);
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
// The window on one frequency: who wins when. Rebuilt only when the slots change.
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
  /** The strongest candidate is "likely"; the runner-up is audible too. */
  isLikely?: boolean;
  isShared?: boolean;
}
interface Group {
  lane: Lane;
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
  const { lanes } = props;
  const out = new Map<string, Group>(
    lanes.groups.map((lane) => [lane.id, { lane, rows: [], likely: 0, shared: 0 }]),
  );
  // A row is listed under every group that holds its frequency: its band
  // ("bands") or every preset whose range contains it ("receiver").
  // Bands: the band's own mode decides. Receiver groups: each row's mode.
  const add = (row: Row, mode: "AM" | "FM" | "USB" | "LSB", band?: Band) => {
    for (const lane of lanes.membersOf(row.khz, band)) {
      if (!props.modes[modeGroup(lane.kind === "band" ? lane.mode! : mode)]) continue;
      out.get(lane.id)!.rows.push(row);
    }
  };
  props.fm.forEach((st, i) => {
    const khz = Math.round(st.mhz * 1000);
    add(
      { ...blank, key: `fm${st.mhz}:${i}`, khz, kind: "fm", until: "all day", strip: [], fm: st },
      "FM",
    );
  });
  for (const [khz, slots] of index.value) {
    const c = candidatesAt(slots, t);
    if (!c.length || LEVEL_RANK[c[0].level] < props.minRank) continue;
    const named: Candidate[] = [];
    const rest: Candidate[] = [];
    for (const x of c.slice(1)) {
      (LEVEL_RANK[x.level] >= props.minRank && named.length < 2 ? named : rest).push(x);
    }
    add(
      {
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
        isLikely: c[0].level === "likely",
        isShared: c.length > 1 && LEVEL_RANK[c[1].level] >= 1,
      },
      slots[0].band.mode,
      slots[0].band,
    );
  }
  for (const a of props.activities) {
    const level = sampleAt(a.samples, t)?.prediction.level ?? "unlikely";
    if (LEVEL_RANK[level] < props.minRank) continue;
    add(
      { ...blank, key: `act${a.id}`, khz: a.fromKhz, kind: "act", strip: [], activity: a, level },
      a.mode,
      a.band,
    );
  }
  const list: Group[] = [];
  for (const g of out.values()) {
    g.rows.sort((a, b) => a.khz - b.khz);
    g.likely = g.rows.filter((r) => r.isLikely).length;
    g.shared = g.rows.filter((r) => r.isShared).length;
    list.push(g);
  }
  return list;
});

/**
 * A group's rows with a slim sub-header wherever the secondary label changes:
 * the radio's preset in "bands" mode, the broadcast band in "receiver" mode.
 */
type Item = { kind: "row"; row: Row } | { kind: "sub"; key: string; sec: Secondary; count: number };
interface View {
  group: Group;
  /** Set when every row has the same secondary label: shown in the group header. */
  sec?: Secondary;
  items: Item[];
}
const secOf = (r: Row): Secondary | undefined =>
  props.lanes.secondaryOf(r.khz, r.top?.slot.band ?? r.activity?.band);
function viewOf(group: Group): View {
  const ss = group.rows.map(secOf);
  const first = ss[0];
  if (first && ss.every((x) => x?.key === first.key)) {
    return { group, sec: first, items: group.rows.map((row) => ({ kind: "row", row })) };
  }
  const items: Item[] = [];
  let run: (Item & { kind: "sub" }) | undefined;
  group.rows.forEach((row, i) => {
    const x = ss[i];
    if (x && x.key !== run?.sec.key) {
      run = { kind: "sub", key: `${group.lane.id}:${x.key}:${row.khz}`, sec: x, count: 0 };
      items.push(run);
    }
    if (x && run) run.count++;
    items.push({ kind: "row", row });
  });
  return { group, items };
}

// ------------------------------------------------------------------ band
/** "all", a band id, or undefined until the first data picks the band with the most to hear. */
const band = ref<string>();
/** With a catch-all preset ("ALL" on the radio) there is no separate "All bands" chip. */
const catchAll = computed(() => props.lanes.groups.find((l) => l.catchAll));
/** Where "all bands" lives: the catch-all preset ("ALL"), or the separate "all" chip. */
const allId = computed(() => catchAll.value?.id ?? "all");
/**
 * The selected group: "all", or a lane id. Before the first pick the catch-all,
 * if there is one. A band that a filter (a language, say) has emptied falls back
 * to all bands; the choice is kept, so the band returns when the filter is cleared.
 */
const sel = computed(() => {
  const want = band.value ?? allId.value;
  if (want === "all") return want;
  return groups.value.some((g) => g.lane.id === want && g.rows.length) ? want : allId.value;
});
watch(
  groups,
  (g) => {
    if (band.value !== undefined || !props.slots.length) return;
    // The group (by narrowest band) with the most "likely" rows.
    const likely = new Map<string, number>();
    for (const x of g) {
      for (const r of x.rows) {
        if (r.isLikely && props.lanes.laneOf(r.khz, r.top?.slot.band)?.id === x.lane.id) {
          likely.set(x.lane.id, (likely.get(x.lane.id) ?? 0) + 1);
        }
      }
    }
    let best: Group | undefined;
    for (const x of g) {
      const l = x.lane;
      const eligible = l.kind === "band" ? l.bandKind === "sw" : !l.fm && !l.catchAll;
      if (eligible && (likely.get(l.id) ?? 0) > (likely.get(best?.lane.id ?? "") ?? 0)) best = x;
    }
    band.value = best ? best.lane.id : (catchAll.value?.id ?? "all");
  },
  { immediate: true },
);
const chips = computed(() => groups.value.filter((g) => g.rows.length || g.lane.id === sel.value));
/** The group with its rows cut down to `rows`. */
const slice = (g: Group, rows: Row[]): Group => ({
  ...g,
  rows,
  likely: rows.filter((r) => r.isLikely).length,
  shared: rows.filter((r) => r.isShared).length,
});
const shown = computed<View[]>(() => {
  if (sel.value !== "all") {
    return groups.value.filter((g) => g.lane.id === sel.value).map(viewOf);
  }
  // "All bands": every row once, under its narrowest group.
  const { lanes } = props;
  return groups.value
    .map((g) =>
      lanes.by === "receiver"
        ? slice(
            g,
            g.rows.filter((r) => lanes.laneOf(r.khz, r.top?.slot.band)?.id === g.lane.id),
          )
        : g,
    )
    .filter((g) => g.rows.length)
    .map(viewOf);
});
const total = computed(() => new Set(groups.value.flatMap((g) => g.rows.map((r) => r.key))).size);
const summary = computed(() => {
  const rows = shown.value.reduce((n, v) => n + v.group.rows.length, 0);
  const shared = shown.value.reduce((n, v) => n + v.group.shared, 0);
  return `On air at ${fmtLocal(props.at)} · ${rows} ${rows === 1 ? "frequency" : "frequencies"}${shared ? `, ${shared} shared` : ""}`;
});

const selKey = computed(() => selectionKey(props.selected));
const isTuned = (khz: number) =>
  props.tuned !== undefined && Math.abs(khz - props.tuned.khz) < 0.05;
const rowSelected = (r: Row) =>
  r.kind === "slot"
    ? selKey.value === slotKey(r.top!.slot)
    : r.kind === "fm"
      ? selKey.value === fmSelKey(r.fm!)
      : selKey.value === `act:${r.activity!.id}`;

const list = ref<HTMLElement>();
watch(
  () => props.tuned,
  (t) => {
    if (!t) return;
    // Follow the tuned frequency to its band, unless every band is shown anyway.
    if (sel.value !== "all") {
      if (props.lanes.by === "receiver") {
        // Inside the selected preset's range (e.g. while ALL is selected): stay.
        const cur = props.lanes.groups.find((l) => l.id === sel.value);
        if (!cur || t.khz < cur.fromKhz || t.khz > cur.toKhz) {
          const home = props.lanes.laneOf(t.khz);
          if (home) band.value = home.id;
        }
      } else {
        const g = groups.value.find((x) => x.rows.some((r) => isTuned(r.khz)));
        const l = props.lanes.laneOf(t.khz);
        const home = g?.lane ?? (l && l.id !== "sw-other" ? l : undefined);
        if (home) band.value = home.id;
      }
    }
    void nextTick(() => list.value?.querySelector(".row.hit")?.scrollIntoView({ block: "center" }));
  },
  { immediate: true },
);

// The preset sub-header sticks right below the band header, whose height varies
// when it wraps on a narrow screen: measure it and expose it as --bh.
const bhH = ref(28);
let ro: ResizeObserver | undefined;
function measureBh() {
  const h = list.value?.querySelector<HTMLElement>(".bh")?.offsetHeight;
  if (h) bhH.value = h;
}
onMounted(() => {
  if (list.value && typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(measureBh);
    ro.observe(list.value);
  }
});
onBeforeUnmount(() => ro?.disconnect());
watch(
  () => [shown.value, props.lanes],
  () => void nextTick(measureBh),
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
/** Presets are shown the way the radio does: kHz (MHz only for FM). */
function presetRange(from: number, to: number): string {
  return to > 30000 ? `${from / 1000}–${to / 1000} MHz` : `${from}–${to} kHz`;
}
function laneRange(l: Lane): string {
  if (l.kind === "band") {
    return l.fm ? "87.5–108 MHz · FM" : `${rangeLabel(l.fromKhz, l.toKhz)} · ${l.mode}`;
  }
  return presetRange(l.fromKhz, l.toKhz);
}
const sameLabel = (x: Secondary, l: Lane) => x.label.toLowerCase() === l.label.toLowerCase();
/** "5900–6200 kHz · 12 on air", or just the count when the label has no range. */
function subText(x: Secondary, count: number, l: Lane): string {
  if (x.catchAll) return "no narrower band on the radio";
  const range =
    x.fromKhz === undefined || x.toKhz === undefined ? "" : presetRange(x.fromKhz, x.toKhz);
  return [range, `${count} ${l.fm ? "in reach" : "on air"}`].filter(Boolean).join(" · ");
}
/** FM rows of a group whose transmitter is nearby. */
const nearCount = (g: Group) =>
  g.rows.filter((r) => r.fm?.transmitter?.proximity === "near").length;
/** "Nearby: transmitter within 30 km", or why a station has no tier. */
function tierTitle(st: FmStation): string {
  const p = st.transmitter?.proximity;
  return p ? `${PROXIMITY_LABEL[p]}: ${PROXIMITY_HINT[p].toLowerCase()}` : "Transmitter not known";
}
const pickSlot = (slot: Slot) => emit("select", { kind: "slot", slot });
</script>

<template>
  <div class="nview" :style="{ '--cur': cur }">
    <nav class="bands" aria-label="Band">
      <button v-if="!catchAll" class="chip" :class="{ on: sel === 'all' }" @click="pickBand('all')">
        All bands <small>{{ total }}</small>
      </button>
      <button
        v-for="g in chips"
        :key="g.lane.id"
        class="chip"
        :class="{ on: sel === g.lane.id }"
        @click="pickBand(g.lane.id)"
      >
        {{ g.lane.label }} <small>{{ g.rows.length }}</small>
      </button>
    </nav>

    <div ref="list" class="list" :style="{ '--bh': bhH + 'px' }">
      <div class="cols">
        <div class="c-k">kHz</div>
        <div>{{ summary }}</div>
        <div>until</div>
        <div class="c-next">then</div>
        <div class="c-strip">next hours</div>
      </div>

      <p v-if="loading && !slots.length" class="empty">Loading schedule…</p>
      <p v-else-if="!shown.length" class="empty">
        Nothing matches these filters at {{ fmtLocal(at) }}.
      </p>

      <section v-for="{ group: g, sec, items } in shown" :key="g.lane.id">
        <h3 class="bh">
          <b>{{ g.lane.label }}</b>
          <span>{{ laneRange(g.lane) }}</span>
          <template v-if="sec && !sameLabel(sec, g.lane)">
            <span v-if="sec.tag" class="rb">Radio band <PresetTag :label="sec.label" /></span>
            <span v-else class="rb">{{ sec.label }}</span>
          </template>
          <span class="cnt">
            {{ g.rows.length }} {{ g.lane.fm ? "in reach" : "on air"
            }}<template v-if="g.lane.fm && nearCount(g)"> · {{ nearCount(g) }} nearby</template
            ><template v-if="g.shared"> · {{ g.shared }} shared</template>
          </span>
        </h3>
        <p v-if="g.lane.fm && !g.rows.length" class="empty">
          {{ fmNote ?? "No FM list for this location yet" }}
        </p>
        <p v-else-if="!g.rows.length" class="empty">
          Nothing at this level on {{ g.lane.label }} at {{ fmtLocal(at) }}. Try "All", another
          band, or move the time.
        </p>

        <template v-for="it in items" :key="it.kind === 'row' ? it.row.key : it.key">
          <div v-if="it.kind === 'sub'" class="sub">
            <PresetTag v-if="it.sec.tag" :label="it.sec.label" />
            <b v-else class="sn">{{ it.sec.label }}</b>
            {{ subText(it.sec, it.count, g.lane) }}
          </div>
          <div v-else class="row" :class="{ hit: isTuned(it.row.khz), sel: rowSelected(it.row) }">
            <template v-if="it.row.kind === 'slot' && it.row.top">
              <button
                class="k"
                :title="`Everything on ${it.row.khz} kHz`"
                @click="emit('tune', it.row.khz)"
              >
                {{ it.row.khz
                }}<i
                  v-if="it.row.measured"
                  class="meas"
                  title="Measured on your radio (imported)"
                />
              </button>
              <div class="who">
                <div class="p1">
                  <i
                    class="m"
                    :class="it.row.top.level"
                    :style="{ '--s': it.row.top.score + '%' }"
                    :title="`${it.row.top.level} (${Math.round(it.row.top.score)} of 100)`"
                  />
                  <button class="stn" title="Details" @click="pickSlot(it.row.top.slot)">
                    {{ it.row.top.slot.broadcast.station }}
                  </button>
                  <span class="lang">{{ langName(it.row.top.slot.broadcast.lang) }}</span>
                  <span v-if="it.row.top.slot.broadcast.target.key" class="tgt">
                    to {{ targetName(it.row.top.slot.broadcast.target.key) }}
                  </span>
                  <span
                    v-if="it.row.close"
                    class="tag"
                    title="The top two are within 10 points: the language you hear settles it"
                    >close call</span
                  >
                </div>
                <div v-if="it.row.named.length || it.row.rest.length" class="alts">
                  <span>also here</span>
                  <span v-for="x in it.row.named" :key="slotKey(x.slot)" class="alt">
                    <i
                      class="dot"
                      :class="x.level"
                      :title="`${x.level} (${Math.round(x.score)})`"
                    />
                    <button class="stn" title="Details" @click="pickSlot(x.slot)">
                      {{ x.slot.broadcast.station }}
                    </button>
                    <span>{{ langName(x.slot.broadcast.lang) }}</span>
                  </span>
                  <button
                    v-if="it.row.rest.length"
                    class="more"
                    :title="
                      it.row.rest.map((x) => `${x.slot.broadcast.station} (${x.level})`).join(', ')
                    "
                    @click="emit('tune', it.row.khz)"
                  >
                    +{{ it.row.rest.length }} {{ it.row.named.length ? "more" : "weaker" }}
                  </button>
                </div>
              </div>
              <div class="until">{{ it.row.until }}</div>
              <div class="next">{{ it.row.after }}</div>
              <div class="strip" title="Click to move the time" @click="onStrip">
                <i
                  v-for="(s, i) in it.row.strip"
                  :key="i"
                  class="sg"
                  :class="[s.level, { sh: s.shared }]"
                  :style="{ left: s.left, width: s.width }"
                  :title="s.title"
                />
              </div>
            </template>

            <template v-else-if="it.row.fm">
              <div class="k plain">{{ it.row.fm.mhz.toFixed(1) }}</div>
              <div class="who">
                <div class="p1">
                  <button
                    class="stn"
                    title="Details"
                    @click="emit('select', { kind: 'fm', station: it.row.fm })"
                  >
                    {{ it.row.fm.name }}
                  </button>
                  <span class="tgt" :title="it.row.fm.note">
                    <i class="px" :class="fmTier(it.row.fm)" :title="tierTitle(it.row.fm)" />{{
                      fmSummary(it.row.fm)
                    }}
                  </span>
                </div>
              </div>
              <div class="until">{{ it.row.until }}</div>
              <div class="next" />
              <div class="strip plain" :title="tierTitle(it.row.fm)">
                <i class="sg fm" :class="fmTier(it.row.fm)" style="left: 0; width: 100%" />
              </div>
            </template>

            <template v-else-if="it.row.activity">
              <div
                class="k plain"
                :title="`${it.row.activity.fromKhz}–${it.row.activity.toKhz} kHz`"
              >
                {{ it.row.activity.fromKhz }}
              </div>
              <div class="who">
                <div class="p1">
                  <i class="dot" :class="it.row.level" :title="it.row.level" />
                  <button
                    class="stn act"
                    title="Details"
                    @click="emit('select', { kind: 'activity', activity: it.row.activity })"
                  >
                    {{ it.row.activity.label }}
                  </button>
                  <span class="lang"
                    >{{ it.row.activity.mode }}, {{ it.row.activity.fromKhz }}–{{
                      it.row.activity.toKhz
                    }}
                    kHz</span
                  >
                  <span class="tag plain">activity, not a schedule</span>
                </div>
              </div>
              <div class="until" />
              <div class="next" />
              <div class="strip plain" />
            </template>
          </div>
        </template>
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
.bh .rb {
  display: inline-flex;
  gap: 5px;
  align-items: baseline;
}
.sub .sn {
  font-weight: 600;
  color: var(--vp-c-text-2);
}
.sub {
  position: sticky;
  top: calc(28px + var(--bh, 28px));
  z-index: 1;
  background: var(--vp-c-bg);
  display: flex;
  gap: 8px;
  align-items: baseline;
  padding: 2px 12px;
  border-bottom: 1px solid var(--line2);
  font-size: 11px;
  line-height: 18px;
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
/* FM: no audibility over time, the colour says how far the transmitter is. */
.sg.fm {
  background-color: var(--vp-c-text-3);
  opacity: 0.25;
}
.sg.fm.near {
  background-color: var(--ex-fm-near);
  opacity: 0.85;
}
.sg.fm.regional {
  background-color: var(--ex-fm-regional);
  opacity: 1;
}
.sg.fm.distant {
  background-color: var(--ex-fm-distant);
  opacity: 0.4;
}
.px {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 6px;
  border-radius: 50%;
  border: 1px solid var(--vp-c-text-3);
}
.px.near {
  border-color: var(--ex-fm-near);
  background: var(--ex-fm-near);
}
.px.regional {
  border-color: var(--ex-fm-regional);
  background: var(--ex-fm-regional);
}
.px.distant {
  border-color: var(--ex-fm-distant);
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
