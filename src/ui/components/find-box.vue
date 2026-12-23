<script setup lang="ts">
// The one box to find things. A number is a frequency: what is on it and what
// is audible next to it. Anything else is looked up in stations, languages,
// countries and target areas: on air now, later, or on another day.
import { computed, nextTick, ref, useId, watch } from "vue";
import type { FmStation, Level, RuntimeSchedule, Slot, Window } from "../../domain/types.ts";
import { fmSummary } from "../../app/fm.ts";
import { candidatesAt, isCloseCall, type Candidate } from "../dial.ts";
import { findText, isFmKhz, nearestAudible, nextAirings, parseFrequency } from "../find.ts";
import { fmtKhz, fmtLocal, plural, unitOf, type Selection } from "../helpers.ts";
import { noiseTag, untilText } from "../rows.ts";

const props = defineProps<{
  slots: readonly Slot[];
  fm: readonly FmStation[];
  schedule?: RuntimeSchedule;
  window: Window;
  at: Date;
  /** The text the list is filtered by, if any. */
  applied: string;
  langName: (code: string) => string;
  targetName: (code: string) => string;
}>();
const emit = defineEmits<{
  select: [Selection];
  /** An airing outside the hours shown. */
  jump: [{ khz: number; station: string; lang: string; at: Date }];
  /** Filter the list by this text; "" clears it. */
  apply: [string];
}>();

const text = ref("");
const open = ref(false);
const active = ref(-1);
const input = ref<HTMLInputElement>();
const box = ref<HTMLElement>();
const id = useId();
watch(
  () => props.applied,
  (t) => (text.value = t),
);

interface Option {
  key: string;
  khz: string;
  name: string;
  lang?: string;
  meta: string;
  score?: number;
  level?: Level;
  run: () => void;
}
interface Section {
  head: string;
  options: Option[];
}

const t = computed(() => props.at.getTime());
const khz = computed(() => parseFrequency(text.value));

function ofSlot(s: Slot, meta: string, c?: Candidate): Option {
  const b = s.broadcast;
  const noise = noiseTag(b.service);
  return {
    key: `${b.id}@${s.from.getTime()}`,
    khz: fmtKhz(b.khz),
    name: b.station,
    lang: props.langName(b.lang),
    meta: noise ? `${noise}, ${meta}` : meta,
    score: c && !noise ? Math.round(c.score) : undefined,
    level: c?.level,
    run: () => emit("select", { kind: "slot", slot: s }),
  };
}
const beam = (s: Slot) =>
  s.broadcast.target.key ? `to ${props.targetName(s.broadcast.target.key)}, ` : "";
const onAir = (c: Candidate, before = "") =>
  ofSlot(c.slot, `${before || beam(c.slot)}${untilText(c.slot)}`, c);
const ofFm = (st: FmStation): Option => ({
  key: `fm${st.mhz}${st.name}`,
  khz: st.mhz.toFixed(1),
  name: st.name,
  meta: fmSummary(st),
  run: () => emit("select", { kind: "fm", station: st }),
});

const sections = computed<Section[]>(() => {
  const q = text.value.trim();
  if (!open.value || !q || !props.schedule) return [];
  const out: Section[] = [];
  const f = khz.value;
  if (f !== undefined) {
    const name = `${fmtKhz(f)} ${unitOf(f)}`;
    if (isFmKhz(f)) {
      const near = [...props.fm]
        .map((s) => ({ s, by: Math.abs(s.mhz * 1000 - f) }))
        .filter((x) => x.by <= 400)
        .toSorted((a, b) => a.by - b.by);
      out.push({
        head: `On ${name}`,
        options: near.filter((x) => x.by < 50).map((x) => ofFm(x.s)),
      });
      out.push({
        head: "Next to it",
        options: near
          .filter((x) => x.by >= 50)
          .slice(0, 4)
          .map((x) => ofFm(x.s)),
      });
    } else {
      const here = candidatesAt(
        props.slots.filter((s) => s.broadcast.khz === f),
        t.value,
      );
      const close = isCloseCall(here) ? ": a close call, the language settles it" : "";
      out.push({
        head: `On ${name} at ${fmtLocal(props.at)}${close}`,
        options: here.length
          ? here.slice(0, 5).map((c) => onAir(c))
          : [
              {
                key: "khz",
                khz: fmtKhz(f),
                name: "Nothing on air here",
                meta: "Show the frequency and its neighbours",
                run: () => emit("select", { kind: "khz", khz: f }),
              },
            ],
      });
      const { below, above } = nearestAudible(props.slots, f, t.value);
      out.push({
        head: "Nearest audible",
        options: [below, above]
          .filter((n) => !!n)
          .map((n) => onAir(n.top, `${n.by} kHz ${n.khz < f ? "down" : "up"}, `)),
      });
    }
    return out.filter((s) => s.options.length);
  }

  const hits = findText(q, props.slots, props.fm, props.schedule.labels, t.value);
  out.push({
    head: `On air at ${fmtLocal(props.at)}`,
    options: hits.now.slice(0, 6).map((c) => onAir(c)),
  });
  out.push({
    head: `Later, until ${fmtLocal(props.window.to)}`,
    options: hits.later
      .slice(0, hits.now.length ? 3 : 6)
      .map((s) => ofSlot(s, `from ${fmtLocal(s.from)}, ${s.bestLevel}`)),
  });
  out.push({ head: "FM", options: hits.fm.slice(0, 4).map(ofFm) });
  if (!hits.total && !hits.fm.length) {
    out.push({
      head: "Not in these hours. Next airings",
      options: nextAirings(q, props.schedule, props.window.to).map((a) => ({
        key: `${a.khz}${a.from.getTime()}${a.lang}`,
        khz: fmtKhz(a.khz),
        name: a.station,
        lang: props.langName(a.lang),
        meta: a.from.toLocaleString("en-GB", {
          weekday: "short",
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        }),
        run: () => emit("jump", { khz: a.khz, station: a.station, lang: a.lang, at: a.from }),
      })),
    });
  }
  return out.filter((s) => s.options.length);
});
const options = computed(() => sections.value.flatMap((s) => s.options));
const total = computed(() =>
  khz.value === undefined && props.schedule && open.value && text.value.trim()
    ? findText(text.value, props.slots, props.fm, props.schedule.labels, t.value).total
    : 0,
);
const shown = computed(() => open.value && !!text.value.trim() && !!props.schedule);
watch(text, () => (active.value = -1));

function run(o: Option) {
  open.value = false;
  active.value = -1;
  o.run();
}
function apply() {
  open.value = false;
  emit("apply", text.value.trim());
}
function clear() {
  text.value = "";
  open.value = false;
  if (props.applied) emit("apply", "");
  input.value?.focus();
}
async function onKey(e: KeyboardEvent) {
  const n = options.value.length;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    open.value = true;
    if (!n) return;
    active.value = (active.value + (e.key === "ArrowDown" ? 1 : active.value < 0 ? 0 : -1) + n) % n;
    await nextTick();
    document.getElementById(`${id}-${active.value}`)?.scrollIntoView({ block: "nearest" });
  } else if (e.key === "Enter") {
    e.preventDefault();
    const o = options.value[active.value] ?? (total.value ? undefined : options.value[0]);
    if (o) run(o);
    else if (text.value.trim() || props.applied) apply();
  } else if (e.key === "Escape") {
    e.stopPropagation();
    if (shown.value) open.value = false;
    else if (text.value) clear();
  }
}
function onBlur(e: FocusEvent) {
  if (!box.value?.contains(e.relatedTarget as Node)) open.value = false;
}
defineExpose({ focus: () => input.value?.focus() });
</script>

<template>
  <div ref="box" class="find" @focusout="onBlur">
    <input
      ref="input"
      v-model="text"
      type="text"
      role="combobox"
      autocomplete="off"
      spellcheck="false"
      aria-autocomplete="list"
      :aria-expanded="shown"
      :aria-controls="`${id}-list`"
      :aria-activedescendant="active >= 0 ? `${id}-${active}` : undefined"
      aria-label="Find a station, language or frequency"
      placeholder="Station, language or a frequency such as 6070"
      @focus="open = true"
      @input="open = true"
      @click="open = true"
      @keydown="onKey"
    />
    <button v-if="text" type="button" class="x" aria-label="Clear the search" @click="clear">
      &times;
    </button>
    <div v-if="shown" :id="`${id}-list`" class="pop" role="listbox" aria-label="Found">
      <div v-for="(s, si) in sections" :key="s.head" role="group" :aria-labelledby="`${id}-h${si}`">
        <div :id="`${id}-h${si}`" class="hd">{{ s.head }}</div>
        <div
          v-for="o in s.options"
          :id="`${id}-${options.indexOf(o)}`"
          :key="o.key"
          class="opt"
          :class="{ hi: options.indexOf(o) === active }"
          role="option"
          :aria-selected="options.indexOf(o) === active"
          @mousedown.prevent
          @click="run(o)"
        >
          <span class="k pl-mono">{{ o.khz }}</span>
          <span class="what">
            <b>{{ o.name }}</b> {{ o.lang }}
            <small>{{ o.meta }}</small>
          </span>
          <b v-if="o.score !== undefined" class="score" :class="o.level">{{ o.score }}</b>
        </div>
      </div>
      <p v-if="!options.length" class="none">
        No station, language or country in the schedule contains “{{ text.trim() }}”.
      </p>
      <button v-if="total" type="button" class="pl-link all" @mousedown.prevent @click="apply">
        {{ total === 1 ? "Show it" : `Show all ${plural(total, "frequency", "frequencies")}` }} in
        the list
      </button>
    </div>
  </div>
</template>

<style scoped>
.find {
  position: relative;
  flex: 1;
  min-width: 0;
}
input {
  width: 100%;
  height: 36px;
  padding: 0 34px 0 12px;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 14px;
}
.x {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 28px;
  height: 28px;
  border-radius: 5px;
  font-size: 18px;
  line-height: 1;
  color: var(--vp-c-text-2);
  cursor: pointer;
}
.x:hover {
  background: var(--soft);
}
.pop {
  position: absolute;
  z-index: 40;
  top: calc(100% + 5px);
  left: 0;
  width: 100%;
  min-width: 420px;
  max-height: 70vh;
  padding: 6px 0;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--vp-c-bg);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
  overflow: auto;
}
.hd {
  padding: 8px 14px 4px;
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-2);
}
.opt {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 42px;
  padding: 3px 14px;
  font-size: 14px;
  cursor: pointer;
}
.opt:hover,
.opt.hi {
  background: var(--ex-selected);
}
.k {
  flex: 0 0 56px;
  font-size: 15px;
}
.what {
  flex: 1;
  min-width: 0;
  line-height: 1.3;
}
.what b {
  font-weight: 600;
}
small {
  display: block;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.score {
  font-variant-numeric: tabular-nums;
}
.score.likely {
  color: var(--ex-likely-text);
}
.score.possible {
  color: var(--ex-possible-text);
}
.none {
  padding: 8px 14px;
}
.all {
  display: block;
  width: 100%;
  margin-top: 6px;
  padding: 9px 14px 5px;
  border-top: 1px solid var(--line);
}
</style>
