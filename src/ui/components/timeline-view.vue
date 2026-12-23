<script setup lang="ts">
// The timeline: the same frequencies as the list, with the hours running to
// the right. A block is a transmission; its fill follows the forecast.
import { computed, ref, watch } from "vue";
import type { Place, Slot, Window } from "../../domain/types.ts";
import type { Lane } from "../lanes.ts";
import { dialKey } from "../../app/radio-tune.ts";
import { layoutLanes } from "../dial.ts";
import {
  fmtLocal,
  LEVEL_RANK,
  levelGradient,
  nightSpans,
  slotKey,
  type Selection,
} from "../helpers.ts";
import TimeAxis from "./time-axis.vue";

const props = defineProps<{
  /** The hours shown; may be a part of the plan. */
  window: Window;
  at: Date;
  place: Place;
  /** The filtered entries of the band, by frequency. */
  byKhz: ReadonlyMap<number, readonly Slot[]>;
  minRank: number;
  bandOf?: (khz: number) => Lane | undefined;
  selected?: Selection;
  picks: ReadonlySet<string>;
  /** Where the connected radio is, as a `dialKey`. */
  onRadio?: string;
  langName: (code: string) => string;
}>();
const emit = defineEmits<{ select: [Selection]; "update:at": [Date] }>();

const w0 = computed(() => props.window.from.getTime());
const w1 = computed(() => props.window.to.getTime());
const pct = (t: number) => ((t - w0.value) / Math.max(1, w1.value - w0.value)) * 100;
const cur = computed(() => `${Math.min(100, Math.max(0, pct(props.at.getTime())))}%`);
const hours = computed(() => Math.round((w1.value - w0.value) / 3_600_000));
const nights = computed(() => nightSpans(props.place.lat, props.place.lon, props.window));

interface Block {
  key: string;
  slot: Slot;
  lane: number;
  left: string;
  width: string;
  bg: string;
  title: string;
  pick: boolean;
}
const rows = computed(() =>
  [...props.byKhz]
    .map(([khz, all]) => {
      const inView = all.filter((s) => s.from.getTime() < w1.value && s.to.getTime() > w0.value);
      const l = layoutLanes(inView, props.minRank);
      const blocks: Block[] = l.placed.map(({ slot, lane }) => {
        const from = new Date(Math.max(slot.from.getTime(), w0.value));
        const to = new Date(Math.min(slot.to.getTime(), w1.value));
        const b = slot.broadcast;
        return {
          key: slotKey(slot),
          slot,
          lane,
          left: `${pct(from.getTime())}%`,
          width: `calc(${pct(to.getTime()) - pct(from.getTime())}% - 2px)`,
          bg: levelGradient(slot.samples, from, to, "right"),
          title: `${khz} kHz, ${fmtLocal(slot.from)} to ${fmtLocal(slot.end ?? slot.to)}: ${b.station}, ${props.langName(b.lang)}, ${slot.bestLevel}`,
          pick: props.picks.has(`${b.station}@${khz}`),
        };
      });
      const weaker = l.marks.filter((s) => LEVEL_RANK[s.bestLevel] >= props.minRank).length;
      return { khz, lanes: l.lanes, blocks, weaker };
    })
    .filter((r) => r.blocks.length)
    .toSorted((a, b) => a.khz - b.khz),
);

const here = computed(() =>
  props.selected?.kind === "slot" ? slotKey(props.selected.slot) : undefined,
);
const selKhz = computed(() =>
  props.selected?.kind === "slot" ? props.selected.slot.broadcast.khz : undefined,
);
const onAir = (s: Slot) => s.from <= props.at && props.at < s.to;

const root = ref<HTMLElement>();
/** Left and Right walk one frequency; Up and Down go to the next one. */
function onKey(e: KeyboardEvent) {
  const el = e.target as HTMLElement;
  if (!el.matches(".blk")) return;
  const row = el.closest(".tr")!;
  let next: HTMLElement | null | undefined;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    const all = [...row.querySelectorAll<HTMLElement>(".blk")].toSorted(
      (a, b) => a.offsetLeft - b.offsetLeft,
    );
    next = all[all.indexOf(el) + (e.key === "ArrowRight" ? 1 : -1)];
  } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    const to = e.key === "ArrowDown" ? row.nextElementSibling : row.previousElementSibling;
    next = to?.querySelector<HTMLElement>(".blk.now") ?? to?.querySelector<HTMLElement>(".blk");
  } else return;
  e.preventDefault();
  next?.focus();
  next?.click();
  next?.scrollIntoView({ block: "nearest" });
}
const firstKey = computed(() => rows.value[0]?.blocks[0]?.key);
const isListed = computed(() => rows.value.some((r) => r.blocks.some((b) => b.key === here.value)));
const stop = (key: string) => (key === (isListed.value ? here.value : firstKey.value) ? 0 : -1);

/** A switch to this view, or a jump from the panel, brings the selection into sight. */
watch(
  [selKhz, root],
  () => root.value?.querySelector(".tr.on")?.scrollIntoView({ block: "nearest" }),
  { flush: "post" },
);
</script>

<template>
  <div ref="root" class="tl" :style="{ '--cur': cur }" @keydown="onKey">
    <div class="top">
      <span class="k">kHz</span>
      <TimeAxis
        class="axis"
        :window="window"
        :at="at"
        :place="place"
        :every="hours > 8 ? 2 : 1"
        :room="6"
        @update:at="emit('update:at', $event)"
      />
    </div>
    <div class="body">
      <div class="back" aria-hidden="true">
        <i
          v-for="(n, i) in nights"
          :key="i"
          class="night"
          :style="{ left: n.a * 100 + '%', width: (n.b - n.a) * 100 + '%' }"
        />
      </div>
      <div class="back over" aria-hidden="true"><i class="cur" /></div>
      <div
        v-for="r in rows"
        :key="r.khz"
        class="tr"
        :class="{ on: r.khz === selKhz }"
        :style="{ height: r.lanes * 32 + 3 + 'px' }"
        role="group"
        :aria-label="`${r.khz} kHz`"
      >
        <div class="k">
          <span class="pl-mono">{{ r.khz }}</span>
          <i
            v-if="onRadio === dialKey({ khz: r.khz, mode: 'AM' })"
            class="tuned"
            role="img"
            aria-label="On the radio"
            title="On the radio"
          />
          <small v-if="bandOf">{{ bandOf(r.khz)?.label }}</small>
          <small v-else-if="r.weaker" :title="`${r.weaker} more on this frequency`"
            >+{{ r.weaker }}</small
          >
        </div>
        <div class="cells">
          <button
            v-for="b in r.blocks"
            :key="b.key"
            type="button"
            class="blk"
            :class="[b.slot.bestLevel, { now: onAir(b.slot), sel: b.key === here, pick: b.pick }]"
            :style="{ left: b.left, width: b.width, top: b.lane * 32 + 2 + 'px', background: b.bg }"
            :title="b.title"
            :aria-label="b.title"
            :aria-pressed="b.key === here"
            :tabindex="stop(b.key)"
            @click="emit('select', { kind: 'slot', slot: b.slot })"
          >
            <span><b>{{ b.slot.broadcast.station }}</b> {{ langName(b.slot.broadcast.lang) }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tl {
  flex: 1;
  min-height: 0;
  overflow: auto;
}
.top {
  position: sticky;
  z-index: 3;
  top: 0;
  display: flex;
  align-items: center;
  height: 34px;
  padding-right: 14px;
  border-bottom: 1px solid var(--line);
  background: var(--vp-c-bg);
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.axis {
  flex: 1;
}
.k {
  display: flex;
  flex: 0 0 92px;
  align-items: baseline;
  gap: 5px;
  padding-left: 14px;
}
.k .pl-mono {
  font-size: 15px;
}
.tuned {
  align-self: center;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--vp-c-brand-1);
}
.k small {
  font-size: 12px;
  color: var(--vp-c-text-2);
  white-space: nowrap;
}
.body {
  position: relative;
}
.back {
  position: absolute;
  z-index: 0;
  inset: 0 14px 0 92px;
  pointer-events: none;
}
.back.over {
  z-index: 1;
}
.night,
.cur {
  position: absolute;
  top: 0;
  bottom: 0;
}
.night {
  background: var(--ex-night);
}
.cur {
  left: var(--cur);
  width: 2px;
  margin-left: -1px;
  background: var(--ex-cursor);
  opacity: 0.6;
}
.tr {
  position: relative;
  z-index: 0;
  display: flex;
  align-items: center;
  padding-right: 14px;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 60%, transparent);
  content-visibility: auto;
  contain-intrinsic-height: auto 35px;
}
.tr.on {
  background: var(--ex-selected);
}
.cells {
  position: relative;
  flex: 1;
  align-self: stretch;
  overflow-x: clip;
}
.blk {
  position: absolute;
  height: 29px;
  padding: 0 6px;
  border: 1px solid transparent;
  border-left: 4px solid var(--ex-likely);
  border-radius: 4px;
  font-size: 12.5px;
  text-align: left;
  color: var(--vp-c-text-1);
  cursor: pointer;
  overflow: hidden;
  container-type: inline-size;
}
.blk span {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.blk b {
  font-weight: 500;
}
/* Too short for a name: the title and the details have it. */
@container (max-width: 26px) {
  .blk span {
    display: none;
  }
}
.blk.likely b {
  font-weight: 650;
}
.blk.possible {
  border-left-color: var(--ex-possible);
}
.blk.unlikely {
  border-left-color: var(--ex-unlikely);
  color: var(--vp-c-text-2);
}
.blk.now {
  border-top-color: var(--vp-c-text-3);
  border-right-color: var(--vp-c-text-3);
  border-bottom-color: var(--vp-c-text-3);
}
.blk.pick {
  border-left-color: var(--ex-ai);
}
.blk:hover,
.blk.sel {
  border-color: var(--vp-c-brand-1);
}
.blk.sel {
  box-shadow: 0 0 0 1px var(--vp-c-brand-1);
}
</style>
