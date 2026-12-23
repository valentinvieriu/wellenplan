<script setup lang="ts">
// The list: one row per frequency at the selected time, the strongest station
// on it, until when, and the next hours as a strip. Best first in groups, or
// in dial order.
import { computed, nextTick, ref, watch } from "vue";
import type { Activity, FmStation, Level, Place, Slot, Window } from "../../domain/types.ts";
import type { Lane } from "../lanes.ts";
import { fmSummary, PROXIMITY_HINT, PROXIMITY_LABEL } from "../../app/fm.ts";
import { dialKey, type Reading } from "../../app/radio-tune.ts";
import { sampleAt } from "../dial.ts";
import {
  fmColor,
  fmSelKey,
  fmtLocal,
  LEVEL_LABEL,
  LEVEL_RANK,
  plural,
  selectionKey,
  slotKey,
  type Selection,
} from "../helpers.ts";
import { noiseTag, stretchesOf, untilOf, type Row, type SortBy } from "../rows.ts";
import StarButton from "./star-button.vue";
import TimeAxis from "./time-axis.vue";

const props = defineProps<{
  window: Window;
  at: Date;
  place: Place;
  /** Sorted, at any level. */
  rows: readonly Row[];
  /** Every slot by frequency, for the strips. */
  byKhz: ReadonlyMap<number, readonly Slot[]>;
  /** The lowest level to list. */
  minRank: number;
  sort: SortBy;
  activities: readonly Activity[];
  fm: readonly FmStation[];
  /** "on SW2" or "for BBC": ends the group headings. */
  where: string;
  /** A search also lists the frequencies that are silent now: their next entry. */
  later: readonly Slot[];
  /** The band of a row, shown when the list spans several. */
  bandOf?: (khz: number) => Lane | undefined;
  selected?: Selection;
  /** The assistant's picks, as `station@khz`. */
  picks: ReadonlySet<string>;
  /** Frequencies imported from the radio, kHz. */
  measured: readonly number[];
  /** Where the connected radio is, as a `dialKey`. */
  onRadio?: string;
  /** What the radio measured lately, by `dialKey`. */
  readings: ReadonlyMap<string, Reading>;
  inList: (sel: Selection) => boolean;
  langName: (code: string) => string;
}>();
const emit = defineEmits<{
  select: [Selection];
  star: [Selection];
  "update:at": [Date];
  unlikely: [];
}>();

const LEVELS: readonly Level[] = ["likely", "possible", "unlikely"];
/** Rows a group shows before "Show all". */
const FIRST = 60;
const whole = ref(new Set<string>());
watch(
  () => props.where,
  () => (whole.value = new Set()),
);

interface Group {
  id: string;
  level?: Level;
  title: string;
  count: string;
  rows: readonly Row[];
  hidden: number;
}
const groups = computed<Group[]>(() => {
  const cut = (id: string, title: string, rows: readonly Row[], level?: Level): Group => {
    const show = whole.value.has(id) ? rows : rows.slice(0, FIRST);
    return {
      id,
      level,
      title,
      count: plural(rows.length, "frequency", "frequencies"),
      rows: show,
      hidden: rows.length - show.length,
    };
  };
  const shown = LEVELS.slice(0, 3 - props.minRank);
  if (props.sort === "dial") {
    const rows = props.rows.filter((r) => shown.includes(r.top.level));
    return rows.length ? [cut("dial", `On air ${props.where}`, rows)] : [];
  }
  return shown
    .map((l) =>
      cut(
        l,
        `${LEVEL_LABEL[l]} ${props.where}`,
        props.rows.filter((r) => r.top.level === l),
        l,
      ),
    )
    .filter((g) => g.rows.length);
});
const unlikely = computed(() =>
  props.minRank === 1
    ? props.rows.filter((r) => r.top.level === "unlikely").length +
      props.later.filter((s) => s.bestLevel === "unlikely").length
    : 0,
);
const laterShown = computed(() =>
  props.later.filter((s) => LEVEL_RANK[s.bestLevel] >= props.minRank).slice(0, 100),
);
function showAll(id: string) {
  whole.value = new Set([...whole.value, id]);
}

// ----------------------------------------------------------------- strips
const w0 = computed(() => props.window.from.getTime());
const span = computed(() => Math.max(1, props.window.to.getTime() - w0.value));
const pct = (t: number) => ((t - w0.value) / span.value) * 100;
const cur = computed(() => `${Math.min(100, Math.max(0, pct(props.at.getTime())))}%`);

interface Seg {
  left: string;
  width: string;
  level: Level;
  title: string;
}
const strips = new Map<number, Seg[]>();
watch([() => props.byKhz, w0], () => strips.clear());
function stripOf(khz: number): Seg[] {
  let segs = strips.get(khz);
  if (!segs) {
    segs = stretchesOf(props.byKhz.get(khz) ?? [], props.window).map((s) => {
      const b = s.top.slot.broadcast;
      return {
        left: `${pct(s.from)}%`,
        width: `calc(${pct(s.to) - pct(s.from)}% - 1px)`,
        level: s.top.level,
        title: `${fmtLocal(new Date(s.from))} to ${fmtLocal(new Date(s.to))}: ${b.station}, ${props.langName(b.lang)}, ${s.top.level}`,
      };
    });
    strips.set(khz, segs);
  }
  return segs;
}

// ------------------------------------------------------------- activities
const acts = computed(() =>
  props.activities.map((a) => {
    const p = sampleAt(a.samples, props.at.getTime())?.prediction;
    return {
      activity: a,
      key: `act:${a.id}`,
      sel: { kind: "activity", activity: a } as Selection,
      level: p?.level ?? ("unlikely" as Level),
      score: Math.round(p?.score ?? 0),
      khz: a.fromKhz === a.toKhz ? String(a.fromKhz) : `${a.fromKhz}–${a.toKhz}`,
    };
  }),
);

// ------------------------------------------------------------- the radio
const amKey = (khz: number) => dialKey({ khz, mode: "AM" });
const readOn = (khz: number) => props.readings.get(amKey(khz));
const fmKeyOf = (s: FmStation) => dialKey({ khz: s.mhz * 1000, mode: "FM" });
/** The radio's own column beside the forecast, once it has measured something in this list. A dot marks where it is. */
const compared = computed(
  () => props.readings.size > 0 && groups.value.some((g) => g.rows.some((r) => readOn(r.khz))),
);
const columns = computed(() => (compared.value ? 7 : 6));
const readingTitle = (r: Reading) =>
  `Measured on your radio at ${fmtLocal(new Date(r.at))}: SNR ${r.snr} dB, strength ${r.rssi} dBµV${r.snr ? "" : ". Nothing above the noise"}`;

// --------------------------------------------------------------- selection
const here = computed(() => selectionKey(props.selected));
/** The row of the selection: another station on a listed frequency marks the frequency. */
const selKhz = computed(() =>
  props.selected?.kind === "slot" ? props.selected.slot.broadcast.khz : undefined,
);
const ofRow = (r: Row): Selection => ({ kind: "slot", slot: r.top.slot });
const ofFm = (station: FmStation): Selection => ({ kind: "fm", station });
const picked = (r: Row) => props.picks.has(`${r.top.slot.broadcast.station}@${r.khz}`);

const root = ref<HTMLElement>();
const stops = () => [...(root.value?.querySelectorAll<HTMLButtonElement>("button.go") ?? [])];
/** Up and Down walk the rows and open each one in the panel. */
function onKey(e: KeyboardEvent) {
  const to = { ArrowDown: 1, ArrowUp: -1, Home: -Infinity, End: Infinity }[e.key];
  if (to === undefined || !(e.target as HTMLElement).matches("button.go")) return;
  const all = stops();
  const i = all.indexOf(e.target as HTMLButtonElement);
  const next = all[Math.min(all.length - 1, Math.max(0, i + to))];
  e.preventDefault();
  if (!next || next === e.target) return;
  next.focus();
  next.click();
  next.scrollIntoView({ block: "nearest" });
}
/** One Tab stop for the whole list: the selected row, else the first one. */
const firstKey = computed(
  () =>
    groups.value[0]?.rows[0]?.khz ??
    laterShown.value[0]?.broadcast.khz ??
    (props.fm[0] ? fmSelKey(props.fm[0]) : acts.value[0]?.key),
);
const listed = computed(
  () =>
    groups.value.some((g) => g.rows.some((r) => r.khz === selKhz.value)) ||
    laterShown.value.some((s) => s.broadcast.khz === selKhz.value) ||
    props.fm.some((s) => fmSelKey(s) === here.value) ||
    acts.value.some((a) => a.key === here.value),
);
const stop = (key: number | string) =>
  (listed.value ? key === selKhz.value || key === here.value : key === firstKey.value) ? 0 : -1;

watch(
  () => props.selected,
  async () => {
    await nextTick();
    root.value?.querySelector("tr.on")?.scrollIntoView({ block: "nearest" });
  },
);
</script>

<template>
  <div ref="root" class="list" :style="{ '--cur': cur }" @keydown="onKey">
    <table
      v-if="groups.length || laterShown.length || acts.length"
      :class="{ tagged: bandOf, compared }"
    >
      <thead>
        <tr>
          <th class="c-star"><span class="sr">My list</span></th>
          <th scope="col" class="c-khz">kHz</th>
          <th scope="col" class="c-sig">Signal</th>
          <th
            v-if="compared"
            scope="col"
            class="c-snr"
            title="The signal-to-noise your radio measured"
          >
            Radio
          </th>
          <th scope="col">Station</th>
          <th scope="col" class="c-until">Until</th>
          <th scope="col" class="c-strip">
            <span class="sr">The next hours</span>
            <TimeAxis
              :window="window"
              :at="at"
              :place="place"
              :every="3"
              :room="19"
              @update:at="emit('update:at', $event)"
            />
          </th>
        </tr>
      </thead>
      <tbody v-for="g in groups" :key="g.id">
        <tr class="grp">
          <th :colspan="columns" scope="rowgroup">
            <span class="g">
              <i v-if="g.level" class="pl-lvl" :class="g.level" aria-hidden="true" />
              <b>{{ g.title }}</b> <span class="pl-muted">{{ g.count }}</span>
            </span>
          </th>
        </tr>
        <tr
          v-for="r in g.rows"
          :key="r.khz"
          class="row"
          :class="{ on: r.khz === selKhz, pick: picked(r) }"
          @click="emit('select', ofRow(r))"
        >
          <td class="c-star">
            <StarButton
              :on="inList(ofRow(r))"
              :name="`${r.khz} ${r.top.slot.broadcast.station}`"
              :tabindex="stop(r.khz)"
              @click.stop="emit('star', ofRow(r))"
            />
          </td>
          <th scope="row" class="c-khz">
            <button
              type="button"
              class="go pl-mono"
              :tabindex="stop(r.khz)"
              :aria-current="r.khz === selKhz || undefined"
              @click.stop="emit('select', ofRow(r))"
            >
              {{ r.khz }}
            </button>
            <span v-if="bandOf" class="tag">{{ bandOf(r.khz)?.label }}</span>
          </th>
          <td class="c-sig">
            <span
              class="sig"
              :class="r.top.level"
              :title="`${r.top.level}, ${Math.round(r.top.score)} of 100`"
            >
              <span class="m" aria-hidden="true"><i :style="{ width: r.top.score + '%' }" /></span>
              {{ Math.round(r.top.score) }}
            </span>
          </td>
          <td v-if="compared" class="c-snr">
            <i
              v-if="onRadio === amKey(r.khz)"
              class="tuned"
              role="img"
              aria-label="On the radio"
              title="The radio is tuned here"
            />
            <span
              v-if="readOn(r.khz)"
              :class="{ none: !readOn(r.khz)!.snr }"
              :title="readingTitle(readOn(r.khz)!)"
              >{{ readOn(r.khz)!.snr }} dB</span
            >
          </td>
          <td>
            <div class="name">
              <b>{{ r.top.slot.broadcast.station }}</b>
              <span>{{ langName(r.top.slot.broadcast.lang) }}</span>
              <span v-if="noiseTag(r.top.slot.broadcast.service)" class="pl-pill">{{
                noiseTag(r.top.slot.broadcast.service)
              }}</span>
              <span v-if="picked(r)" class="pl-pill ai">pick</span>
              <span
                v-if="r.others"
                class="pl-muted pl-small"
                :title="`${plural(r.others, 'more station')} here${r.close ? '. The top two are within 10 points: the language tells which one you hear' : ''}`"
                >{{ r.close ? "close call" : `+${r.others}` }}</span
              >
              <span
                v-if="measured.some((m) => Math.abs(m - r.khz) <= 1)"
                class="pl-muted pl-small"
                title="Imported from your radio at this place"
                >imported</span
              >
            </div>
          </td>
          <td class="c-until" :class="{ soon: untilOf(r.top.slot, at).soon }">
            {{ untilOf(r.top.slot, at).text }}
          </td>
          <td class="c-strip">
            <div class="strip">
              <i
                v-for="(s, i) in stripOf(r.khz)"
                :key="i"
                :class="s.level"
                :style="{ left: s.left, width: s.width }"
                :title="s.title"
              />
              <span class="cur" />
            </div>
          </td>
        </tr>
        <tr v-if="g.hidden" class="more">
          <td :colspan="columns">
            <button type="button" class="pl-link" @click="showAll(g.id)">
              Show {{ g.hidden }} more
            </button>
          </td>
        </tr>
      </tbody>

      <tbody v-if="laterShown.length">
        <tr class="grp">
          <th :colspan="columns" scope="rowgroup">
            <span class="g">
              <b>Later {{ where }}</b>
              <span class="pl-muted">{{
                plural(laterShown.length, "frequency", "frequencies")
              }}</span>
            </span>
          </th>
        </tr>
        <tr
          v-for="s in laterShown"
          :key="s.broadcast.khz"
          class="row"
          :class="{ on: s.broadcast.khz === selKhz }"
          @click="emit('select', { kind: 'slot', slot: s })"
        >
          <td class="c-star">
            <StarButton
              :on="inList({ kind: 'slot', slot: s })"
              :name="`${s.broadcast.khz} ${s.broadcast.station}`"
              :tabindex="stop(s.broadcast.khz)"
              @click.stop="emit('star', { kind: 'slot', slot: s })"
            />
          </td>
          <th scope="row" class="c-khz">
            <button
              type="button"
              class="go pl-mono"
              :tabindex="stop(s.broadcast.khz)"
              :aria-current="s.broadcast.khz === selKhz || undefined"
              @click.stop="emit('select', { kind: 'slot', slot: s })"
            >
              {{ s.broadcast.khz }}
            </button>
            <span v-if="bandOf" class="tag">{{ bandOf(s.broadcast.khz)?.label }}</span>
          </th>
          <td class="c-sig">
            <span class="sig" :class="s.bestLevel" :title="`At best ${s.bestLevel}`">
              <span class="m" aria-hidden="true"><i :style="{ width: s.best + '%' }" /></span>
              {{ Math.round(s.best) }}
            </span>
          </td>
          <td v-if="compared" class="c-snr" />
          <td>
            <div class="name">
              <b>{{ s.broadcast.station }}</b>
              <span>{{ langName(s.broadcast.lang) }}</span>
              <span class="pl-muted">from {{ fmtLocal(s.from) }}</span>
            </div>
          </td>
          <td class="c-until">{{ untilOf(s, at).text }}</td>
          <td class="c-strip">
            <div class="strip">
              <i
                v-for="(x, i) in stripOf(s.broadcast.khz)"
                :key="i"
                :class="x.level"
                :style="{ left: x.left, width: x.width }"
                :title="x.title"
              />
              <span class="cur" />
            </div>
          </td>
        </tr>
      </tbody>

      <tbody v-if="acts.length">
        <tr class="grp">
          <th :colspan="columns" scope="rowgroup">
            <span class="g">
              <b>Activity, not a schedule</b>
              <span class="pl-muted">you may or may not find someone there</span>
            </span>
          </th>
        </tr>
        <tr
          v-for="a in acts"
          :key="a.key"
          class="row"
          :class="{ on: here === a.key }"
          @click="emit('select', a.sel)"
        >
          <td class="c-star">
            <StarButton
              :on="inList(a.sel)"
              :name="a.activity.label"
              :tabindex="stop(a.key)"
              @click.stop="emit('star', a.sel)"
            />
          </td>
          <th scope="row" class="c-khz">
            <button
              type="button"
              class="go pl-mono"
              :tabindex="stop(a.key)"
              @click.stop="emit('select', a.sel)"
            >
              {{ a.activity.fromKhz }}
            </button>
          </th>
          <td class="c-sig">
            <span class="sig" :class="a.level">
              <span class="m" aria-hidden="true"><i :style="{ width: a.score + '%' }" /></span>
              {{ a.score }}
            </span>
          </td>
          <td v-if="compared" class="c-snr" />
          <td colspan="3">
            <div class="name">
              <b>{{ a.activity.label }}</b>
              <span>{{ a.activity.mode }}</span>
              <span class="pl-muted pl-small">{{ a.khz }} kHz</span>
            </div>
          </td>
        </tr>
      </tbody>
    </table>

    <table v-if="fm.length">
      <thead>
        <tr>
          <th class="c-star"><span class="sr">My list</span></th>
          <th scope="col" class="c-khz">MHz</th>
          <th scope="col" class="c-near">Mast</th>
          <th scope="col">Station</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="s in fm"
          :key="fmSelKey(s)"
          class="row"
          :class="{ on: here === fmSelKey(s) }"
          @click="emit('select', ofFm(s))"
        >
          <td class="c-star">
            <StarButton
              :on="inList(ofFm(s))"
              :name="`${s.mhz.toFixed(1)} ${s.name}`"
              :tabindex="stop(fmSelKey(s))"
              @click.stop="emit('star', ofFm(s))"
            />
          </td>
          <th scope="row" class="c-khz">
            <button
              type="button"
              class="go pl-mono"
              :tabindex="stop(fmSelKey(s))"
              :aria-current="here === fmSelKey(s) || undefined"
              @click.stop="emit('select', ofFm(s))"
            >
              {{ s.mhz.toFixed(1) }}
            </button>
          </th>
          <td class="c-near">
            <span
              class="near"
              :title="s.transmitter ? PROXIMITY_HINT[s.transmitter.proximity] : undefined"
            >
              <i :style="{ background: fmColor(s) }" />{{
                s.transmitter ? PROXIMITY_LABEL[s.transmitter.proximity] : "Not known"
              }}
            </span>
          </td>
          <td>
            <div class="name">
              <b>{{ s.name }}</b> <span class="pl-muted pl-small">{{ fmSummary(s) }}</span>
              <span v-if="onRadio === fmKeyOf(s)" class="pl-pill radio">on the radio</span>
            </div>
          </td>
        </tr>
      </tbody>
    </table>

    <p v-if="unlikely" class="foot">
      {{ plural(unlikely, "more frequency", "more frequencies") }} with an unlikely signal.
      <button type="button" class="pl-link" @click="emit('unlikely')">Show them</button>
    </p>
  </div>
</template>

<style scoped>
.list {
  flex: 1;
  min-height: 0;
  overflow: auto;
}
table {
  display: table;
  width: 100%;
  margin: 0;
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
}
tr,
tr:nth-child(2n) {
  background: none;
  border: 0;
}
th,
td {
  padding: 0 0 0 12px;
  border: 0;
  background: none;
  text-align: left;
  font-size: 14px;
  color: var(--vp-c-text-1);
}
thead th {
  position: sticky;
  z-index: 3;
  top: 0;
  height: 32px;
  border-bottom: 1px solid var(--line);
  background: var(--vp-c-bg);
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-text-2);
}
.c-star {
  width: 40px;
  padding-left: 10px;
}
.c-khz {
  width: 72px;
  padding-left: 4px;
  white-space: nowrap;
}
.tagged .c-khz {
  width: 116px;
}
.c-sig {
  width: 88px;
}
.tuned {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin: 0 5px 1px -13px;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
}
.c-snr {
  width: 62px;
  white-space: nowrap;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
td.c-snr .none {
  font-weight: 400;
  color: var(--vp-c-text-2);
}
.pl-pill.radio {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}
.c-until {
  width: 64px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.c-strip {
  width: 31%;
  padding-right: 18px;
}
.c-near {
  width: 104px;
}
.grp th {
  position: sticky;
  z-index: 2;
  top: 32px;
  height: 30px;
  padding: 0;
  font-size: 13px;
  font-weight: 400;
}
.grp .g {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 30px;
  padding: 0 14px;
  border-bottom: 1px solid var(--line);
  background: var(--soft);
}
.grp b {
  font-weight: 600;
}
.row {
  cursor: pointer;
}
.row > * {
  height: 34px;
  border-bottom: 1px solid var(--vp-c-gutter, var(--line));
  border-bottom-color: color-mix(in srgb, var(--line) 60%, transparent);
}
.row:hover > * {
  background: var(--soft);
}
.row.pick > * {
  background: var(--ex-ai-fill);
}
.row.on > * {
  background: var(--ex-selected);
}
.go {
  padding: 2px 4px;
  margin-left: -4px;
  border-radius: 4px;
  font-size: 15px;
  line-height: 20px;
  cursor: pointer;
}
.tag {
  margin-left: 5px;
  font-size: 12px;
  font-weight: 400;
  color: var(--vp-c-text-2);
}
.sig {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-2);
}
.sig.likely {
  color: var(--ex-likely-text);
}
.sig.possible {
  color: var(--ex-possible-text);
}
.m {
  width: 34px;
  height: 6px;
  border-radius: 3px;
  background: var(--vp-c-divider);
  overflow: hidden;
}
.m i {
  display: block;
  height: 100%;
  background: var(--ex-unlikely);
}
.likely .m i {
  background: var(--ex-likely);
}
.possible .m i {
  background: var(--ex-possible);
}
.name {
  display: flex;
  align-items: baseline;
  gap: 8px;
  overflow: hidden;
  white-space: nowrap;
}
/* Short of room, the language gives way first, then the station; labels stay whole. */
.name > * {
  flex: none;
}
.name > b,
.name > b + span {
  overflow: hidden;
  text-overflow: ellipsis;
}
.name > b {
  flex: 0 1 auto;
  font-weight: 600;
}
.name > b + span {
  flex: 0 9 auto;
}
.soon {
  font-weight: 600;
  color: var(--ex-possible-text);
}
.strip {
  position: relative;
  height: 20px;
  border-bottom: 1px solid var(--line);
}
.strip i {
  position: absolute;
  bottom: 2px;
  height: 14px;
  border-radius: 1px;
  background: var(--ex-likely);
}
.strip i.possible {
  height: 9px;
  background: var(--ex-possible);
}
.strip i.unlikely {
  height: 3px;
  background: var(--ex-unlikely);
}
.cur {
  position: absolute;
  z-index: 1;
  top: -7px;
  bottom: -8px;
  left: var(--cur);
  width: 2px;
  margin-left: -1px;
  background: var(--ex-cursor);
  pointer-events: none;
}
.near {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}
.near i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}
.more td,
.foot {
  padding: 8px 14px !important;
  font-size: 13px;
}
.foot {
  color: var(--vp-c-text-2);
}
@container (max-width: 760px) {
  .c-strip {
    width: 24%;
  }
}
/* The radio's column takes its room from the score's meter, not from the station's name. */
@container (max-width: 620px) {
  .compared .c-sig {
    width: 48px;
  }
  .compared .sig .m {
    display: none;
  }
}
</style>
