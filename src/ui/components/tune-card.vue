<script setup lang="ts">
// The answer for one frequency at the selected time: every candidate at any
// level, what starts next, and the nearest audible frequencies either side.
import { computed } from "vue";
import type { FmStation, RuntimeSchedule, Slot } from "../../domain/types.ts";
import { bandFor } from "../../domain/bands.ts";
import type { Lanes } from "../lanes.ts";
import PresetTag from "./preset-tag.vue";
import { candidatesAt, isCloseCall } from "../dial.ts";
import { fmSummary } from "../../app/fm.ts";
import { fmColor, fmtLocal, fmtUtc, LEVEL_RANK, type Selection } from "../helpers.ts";

const props = defineProps<{
  /** kHz, FM included. */
  khz: number;
  /** Every broadcast in the window, unfiltered. */
  slots: readonly Slot[];
  fm: readonly FmStation[];
  schedule: RuntimeSchedule;
  /** How frequencies are grouped: the radio's band menu or the broadcast bands. */
  lanes: Lanes;
  at: Date;
  windowEnd: Date;
  langName: (code: string) => string;
  targetName: (code: string) => string;
}>();
const emit = defineEmits<{ close: []; select: [Selection]; tune: [number] }>();

const isFm = computed(() => props.khz >= 87500);
const fmHere = computed(() =>
  props.fm.filter((s) => Math.abs(Math.round(s.mhz * 1000) - props.khz) < 50),
);

const byKhz = computed(() => {
  const m = new Map<number, Slot[]>();
  for (const s of props.slots) {
    const l = m.get(s.broadcast.khz);
    if (l) l.push(s);
    else m.set(s.broadcast.khz, [s]);
  }
  return m;
});
const here = computed(() => byKhz.value.get(props.khz) ?? []);
const cands = computed(() => candidatesAt(here.value, props.at.getTime()));
const close = computed(() => isCloseCall(cands.value));
const band = computed(() => bandFor(props.khz));
/**
 * The two names of a frequency: the radio's preset (tag) and the broadcast band.
 * Which comes first depends on how the planner is grouped. A name that only
 * repeats the other one (FM) is dropped.
 */
const names = computed(() => {
  const l = props.lanes;
  const lane = l.laneOf(props.khz);
  const sec = l.secondaryOf(props.khz);
  const preset = l.by === "receiver" ? lane?.label : sec?.label;
  const bandName = l.by === "receiver" ? sec?.label : (lane?.label ?? band.value?.label);
  return {
    preset: preset && preset.toLowerCase() !== bandName?.toLowerCase() ? preset : undefined,
    band: bandName,
    presetFirst: l.by === "receiver",
  };
});

const rows = computed(() =>
  cands.value.map((c) => {
    const b = c.slot.broadcast;
    const site = b.siteKey ? props.schedule.sites[b.siteKey] : undefined;
    const km = c.slot.samples[0]?.prediction.distanceKm;
    const meta = [
      b.target.key ? `to ${props.targetName(b.target.key)}` : "",
      `until ${fmtLocal(c.slot.to)}${c.slot.to >= props.windowEnd ? "+" : ""}`,
      site ? `${site.name}${km ? `, ${Math.round(km).toLocaleString()} km` : ""}` : "",
    ].filter(Boolean);
    return { ...c, lang: props.langName(b.lang), meta: meta.join(" · ") };
  }),
);

const next = computed(() => {
  const t = props.at.getTime();
  let n: Slot | undefined;
  for (const s of here.value) {
    if (s.from.getTime() > t && (!n || s.from < n.from)) n = s;
  }
  return n;
});

/** The nearest frequency with something audible right now, within 60 kHz. */
function near(dir: -1 | 1) {
  const t = props.at.getTime();
  let best: { khz: number; station: string; level: string } | undefined;
  for (const [khz, slots] of byKhz.value) {
    const d = (khz - props.khz) * dir;
    if (d <= 0 || d > 60) continue;
    if (best && Math.abs(best.khz - props.khz) <= d) continue;
    const top = candidatesAt(slots, t)[0];
    if (top && LEVEL_RANK[top.level] >= 1) {
      best = { khz, station: top.slot.broadcast.station, level: top.level };
    }
  }
  return best;
}
const below = computed(() => near(-1));
const above = computed(() => near(1));
</script>

<template>
  <section class="tcard" aria-label="Tuned frequency">
    <header>
      <b class="k">{{ isFm ? (khz / 1000).toFixed(1) + " MHz" : khz + " kHz" }}</b>
      <!-- Phone: the tag sits right after the frequency and never shrinks. -->
      <PresetTag v-if="names.preset" class="ptm" :label="names.preset" />
      <span class="sub">
        <template v-if="!names.presetFirst">{{ names.band }}</template>
        <template v-if="names.preset">
          <span class="rb">{{ names.presetFirst ? "" : " · " }}Radio band </span
          ><PresetTag class="ptd" :label="names.preset" />
        </template>
        <template v-if="names.presetFirst && names.band"
          ><span v-if="names.preset" class="rb"> · </span>{{ names.band }}</template
        ><span v-if="!isFm" class="at"> · at {{ fmtLocal(at) }}</span>
      </span>
      <span v-if="!isFm" class="steps">
        <button
          v-if="below"
          class="nb"
          :aria-label="`Nearest audible below: ${below.khz} kHz ${below.station} (${below.level})`"
          :title="`Nearest audible below: ${below.khz} kHz ${below.station} (${below.level})`"
          @click="emit('tune', below.khz)"
        >
          &#9666; <b>{{ below.khz }}</b>
          <i class="d" :class="below.level" />
          <span class="nm">{{ below.station }}</span>
        </button>
        <span v-else class="nb none" title="Nothing audible within 60 kHz below"
          >&#9666; &mdash;</span
        >
        <button
          v-if="above"
          class="nb"
          :aria-label="`Nearest audible above: ${above.khz} kHz ${above.station} (${above.level})`"
          :title="`Nearest audible above: ${above.khz} kHz ${above.station} (${above.level})`"
          @click="emit('tune', above.khz)"
        >
          <b>{{ above.khz }}</b>
          <i class="d" :class="above.level" />
          <span class="nm">{{ above.station }}</span> &#9656;
        </button>
        <span v-else class="nb none" title="Nothing audible within 60 kHz above"
          >&mdash; &#9656;</span
        >
      </span>
      <button class="x" aria-label="Close" @click="emit('close')">&times;</button>
    </header>

    <template v-if="isFm">
      <ul v-if="fmHere.length" class="cl">
        <li v-for="(s, i) in fmHere" :key="i">
          <button class="stn" title="Details" @click="emit('select', { kind: 'fm', station: s })">
            {{ s.name }}
          </button>
          <span class="meta"
            ><i class="px" :style="{ background: fmColor(s) }" />{{ fmSummary(s) }}</span
          >
        </li>
      </ul>
      <p v-else><b>No local station is listed on {{ (khz / 1000).toFixed(1) }} MHz.</b></p>
    </template>

    <template v-else>
      <ol v-if="rows.length" class="cl">
        <li v-for="(r, i) in rows" :key="r.slot.broadcast.id">
          <span class="rk">{{ i + 1 }}</span>
          <i class="m" :class="r.level" :style="{ '--s': r.score + '%' }" :title="r.level" />
          <span class="sc">{{ Math.round(r.score) }}</span>
          <button
            class="stn"
            title="Details"
            @click="emit('select', { kind: 'slot', slot: r.slot })"
          >
            {{ r.slot.broadcast.station }}
          </button>
          <span>{{ r.lang }}</span>
          <span class="meta">{{ r.meta }}</span>
        </li>
      </ol>
      <p v-else>
        <b>Nothing is listed on {{ khz }} kHz at {{ fmtLocal(at) }}.</b>
      </p>
      <p v-if="close || next">
        <template v-if="close">
          <b>Close call.</b> The top two are within 10 points; the language you hear settles it.
        </template>
        <template v-if="next">
          <template v-if="close"> </template>Next here: <b>{{ fmtLocal(next.from) }}</b>
          {{ next.broadcast.station }} · {{ langName(next.broadcast.lang) }}
        </template>
      </p>
    </template>
  </section>
</template>

<style scoped>
.tcard {
  --mono: var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  flex: none;
  max-height: 38%;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 8px 12px 10px;
  border-top: 1px solid var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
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
header {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: baseline;
}
.k {
  font: 700 18px/1.1 var(--mono);
}
header .ptm {
  display: none;
}
.sub {
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}
.steps {
  margin-left: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.nb {
  display: inline-flex;
  gap: 5px;
  align-items: center;
  height: 26px;
  padding: 0 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  font-size: 12px;
  color: var(--vp-c-text-2);
  white-space: nowrap;
  cursor: pointer;
}
button.nb:hover {
  border-color: var(--vp-c-brand-1);
}
.nb b {
  font: 700 13px var(--mono);
  color: var(--vp-c-text-1);
}
.nb.none {
  color: var(--vp-c-text-3);
  cursor: default;
}
.nm {
  max-width: 22ch;
  overflow: hidden;
  text-overflow: ellipsis;
}
.d {
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--c);
}
.x {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  font-size: 20px;
  line-height: 1;
  color: var(--vp-c-text-2);
  cursor: pointer;
}
.x:hover {
  background: var(--vp-c-bg);
}
.cl {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.cl li {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 8px;
  align-items: center;
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
}
.rk {
  width: 14px;
  font: 500 11px var(--mono);
  color: var(--vp-c-text-3);
}
.sc {
  width: 22px;
  font: 500 11.5px var(--mono);
  color: var(--vp-c-text-2);
  text-align: right;
}
.m {
  flex: none;
  display: inline-block;
  width: 30px;
  height: 6px;
  border-radius: 3px;
  background: var(--vp-c-divider);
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
.stn {
  font-weight: 600;
  font-size: 13.5px;
  color: var(--vp-c-text-1);
  text-align: left;
  cursor: pointer;
}
.stn:hover {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
}
.meta {
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.px {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 6px;
  border-radius: 50%;
}
p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
p b {
  font-weight: 600;
  color: var(--vp-c-text-1);
}
button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}

@media (max-width: 720px) {
  header {
    flex-wrap: nowrap;
  }
  .at,
  .rb,
  header .ptd {
    display: none;
  }
  header .ptm {
    display: inline-block;
    flex: none;
  }
  .sub {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .k,
  .x {
    flex: none;
  }
  .steps {
    flex-wrap: nowrap;
  }
  .nm,
  .cl .meta {
    display: none;
  }
  .cl li {
    flex-wrap: nowrap;
    min-width: 0;
  }
  .cl .stn {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
