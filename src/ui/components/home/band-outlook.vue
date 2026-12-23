<script setup lang="ts">
// The home page's live figure: the configured model's score for one reference
// path on every band, for the next 24 hours. The chart says when a band works,
// the picture above it says why, for the hour picked in the chart. Computed in
// the browser, so the server renders an empty chart and no rays.
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import config from "../../../../wellenplan.config.ts";
import type { Level, Place } from "../../../domain/types.ts";
import type { PathPredictor } from "../../../ports/index.ts";
import { sunTimes } from "../../../domain/sun.ts";
import { createStore } from "../../../app/storage.ts";
import { fmtLocal } from "../../helpers.ts";
import {
  OUTLOOK_HOURS,
  OUTLOOK_KM,
  OUTLOOK_STEP_MIN,
  bandsWith,
  buildOutlook,
  daylightOf,
  floorToStep,
  outlookBands,
  type Fate,
  type Outlook,
} from "../../outlook.ts";
import HopScene from "./hop-scene.vue";
import { MOON, SUN } from "./glyphs.ts";

const HOUR = 3600_000;
const COLS = (OUTLOOK_HOURS * 60) / OUTLOOK_STEP_MIN;
const bands = outlookBands(config.region.bandPlan);

const place = ref<Place>(config.region.defaultPlace);
const now = ref<Date>();
const outlook = shallowRef<Outlook>();
const failed = ref(false);
/** The column of the hour shown in the picture; 0 is now. */
const selected = ref(0);

let predict: PathPredictor | undefined;
let timer: ReturnType<typeof setInterval> | undefined;

async function refresh() {
  const t = new Date();
  now.value = t;
  const from = floorToStep(t);
  const shown = outlook.value?.rows[0].at.getTime();
  if (shown === from.getTime()) return;
  try {
    // No live conditions here: the model then takes a solar flux of 100.
    predict ??= await config.live.ionosphere.prepare({
      place: place.value,
      window: { from, to: new Date(from.getTime() + OUTLOOK_HOURS * HOUR) },
      conditions: { fetched: t.toISOString(), errors: [] },
    });
    outlook.value = buildOutlook({
      predict,
      place: place.value,
      bands,
      targetTags: config.region.targetTags,
      from,
    });
    // The chart moves on with the clock; a picked hour stays the same hour.
    if (shown !== undefined) {
      const steps = Math.round((from.getTime() - shown) / (OUTLOOK_STEP_MIN * 60_000));
      selected.value = Math.max(0, selected.value - steps);
    }
  } catch {
    failed.value = true;
  }
}

onMounted(() => {
  // The place chosen in the Planner, if there is one.
  const saved = createStore(config.storagePrefix).get<Place>("place");
  if (saved && Number.isFinite(saved.lat) && Number.isFinite(saved.lon)) place.value = saved;
  void refresh();
  timer = setInterval(() => void refresh(), 30_000);
});
onBeforeUnmount(() => clearInterval(timer));

/** The place without the planner's "(default)" note. */
const placeName = computed(() => place.value.label.replace(/\s*\(default\)$/, ""));

// ------------------------------------------------------- the picked hour

const row = computed(() => outlook.value?.rows[selected.value]);
const daylight = computed(() => (row.value ? daylightOf(row.value.elevation) : 1));
const phase = computed(() =>
  daylight.value > 0.85 ? "day" : daylight.value > 0.1 ? "dusk" : "night",
);
const fates = computed<Record<Fate, string>>(() => {
  const cells = row.value?.cells ?? [];
  const of = (fate: Fate) => bandsWith(fate, bands, cells);
  return {
    likely: of("likely"),
    possible: of("possible"),
    absorbed: of("absorbed"),
    escapes: of("escapes"),
  };
});
const when = computed(() =>
  !row.value || !now.value
    ? ""
    : selected.value === 0
      ? `Now, ${fmtLocal(now.value)}`
      : fmtLocal(row.value.at),
);
const FATES = [
  ["likely", "Likely"],
  ["possible", "Possible"],
  ["absorbed", "Absorbed"],
  ["escapes", "Escapes"],
] as const;

/** Three hours worth comparing, as columns of the chart. */
const presets = computed(() => {
  const rows = outlook.value?.rows ?? [];
  const at = (hour: number) => rows.findIndex((r) => r.at.getHours() === hour);
  return [
    { label: "Now", col: 0 },
    { label: "Noon", col: at(12) },
    { label: "Midnight", col: at(0) },
  ].filter((p) => p.col >= 0);
});
const activePreset = computed(() => presets.value.findIndex((p) => p.col === selected.value));

// ------------------------------------------------------------- the chart

/** One bar for every stretch of a band that stays likely or possible. */
const bars = computed(() => {
  const list = outlook.value?.rows ?? [];
  const out: { band: number; from: number; span: number; level: Level }[] = [];
  if (!list.length) return out;
  bands.forEach((_, band) => {
    let from = 0;
    for (let c = 1; c <= list.length; c++) {
      const level = list[from].cells[band].level;
      if (c < list.length && list[c].cells[band].level === level) continue;
      if (level !== "unlikely") out.push({ band, from, span: c - from, level });
      from = c;
    }
  });
  return out;
});

/** A label every three hours; phones show every second one. */
const times = computed(() =>
  (outlook.value?.rows ?? []).flatMap((r, c) => {
    const h = r.at.getHours();
    return r.at.getMinutes() === 0 && h % 3 === 0 && c > 0 && c < COLS - 1
      ? [{ c, text: fmtLocal(r.at), minor: h % 6 !== 0 }]
      : [];
  }),
);

/** Night as one gradient: a colour stop at the middle of every column. */
const sky = computed(() => {
  const list = outlook.value?.rows;
  if (!list) return undefined;
  const stops = list.map((r, i) => {
    const night = Math.round((1 - daylightOf(r.elevation)) * 100);
    const pos = (((i + 0.5) / list.length) * 100).toFixed(2);
    return `color-mix(in srgb, var(--strip-night) ${night}%, var(--strip-day)) ${pos}%`;
  });
  return `linear-gradient(to right, ${stops.join(", ")})`;
});

/** The next sunset and sunrise at the place, in the order they come. */
const sunLine = computed(() => {
  const t = now.value;
  if (!t) return "";
  const { lat, lon } = place.value;
  const events: { at: Date; name: string }[] = [];
  for (const day of [-1, 0, 1]) {
    const s = sunTimes(lat, lon, new Date(t.getTime() + day * 24 * HOUR));
    if (s.sunset) events.push({ at: s.sunset, name: "sunset" });
    if (s.sunrise) events.push({ at: s.sunrise, name: "sunrise" });
  }
  const ahead = events.filter((e) => e.at > t).toSorted((a, b) => a.at.getTime() - b.at.getTime());
  return [ahead.find((e) => e.name === "sunset"), ahead.find((e) => e.name === "sunrise")]
    .filter((e) => e !== undefined)
    .toSorted((a, b) => a.at.getTime() - b.at.getTime())
    .map((e) => `${e.name} ${fmtLocal(e.at)}`)
    .join(", ");
});

// -------------------------------------------- picking an hour by pointer

const strip = ref<HTMLElement>();
/** Where a touch began: it picks an hour only once it moves sideways, so the page still scrolls. */
let startX: number | undefined;

function pick(e: PointerEvent | MouseEvent) {
  const box = strip.value?.getBoundingClientRect();
  if (!box || !outlook.value) return;
  const c = Math.floor(((e.clientX - box.left) / box.width) * COLS);
  selected.value = Math.max(0, Math.min(COLS - 1, c));
}
function onDown(e: PointerEvent) {
  startX = e.clientX;
  strip.value?.setPointerCapture(e.pointerId);
  if (e.pointerType === "mouse") pick(e);
}
function onMove(e: PointerEvent) {
  if (startX === undefined) return;
  if (e.pointerType !== "mouse" && Math.abs(e.clientX - startX) < 8) return;
  pick(e);
}
const onUp = () => (startX = undefined);
</script>

<template>
  <figure class="outlook" :style="{ '--cols': COLS, '--rows': bands.length }">
    <div class="top">
      <p class="answer" aria-live="polite">
        <template v-if="row">
          <svg class="icon" viewBox="0 0 16 16" aria-hidden="true">
            <path :d="phase === 'night' ? MOON : SUN" />
          </svg>
          <span>{{ when }} in {{ placeName }}.</span>
          <strong v-if="fates.likely">Likely: {{ fates.likely }}</strong>
          <strong v-else>No band is likely.</strong>
        </template>
        <template v-else-if="failed">The outlook could not be computed in this browser.</template>
        <template v-else>The next {{ OUTLOOK_HOURS }} hours in {{ placeName }}</template>
      </p>
      <div class="presets" role="group" aria-label="Show the path at">
        <button
          v-for="(p, i) in presets"
          :key="p.label"
          type="button"
          :aria-pressed="i === activePreset"
          @click="selected = p.col"
        >
          {{ p.label }}
        </button>
      </div>
    </div>

    <div class="scene sky" :class="phase">
      <HopScene class="wide" :bands="fates" :daylight="daylight" :place-name="placeName" />
      <HopScene class="narrow" narrow :bands="fates" :daylight="daylight" :place-name="placeName" />
    </div>
    <dl class="fates">
      <template v-for="[id, label] in FATES" :key="id">
        <div v-if="fates[id]">
          <dt :class="id">{{ label }}</dt>
          <dd>{{ fates[id] }}</dd>
        </div>
      </template>
    </dl>

    <div class="chart">
      <div class="names" aria-hidden="true">
        <span v-for="b in bands" :key="b.id">{{ b.label }}</span>
      </div>
      <div
        ref="strip"
        class="strip"
        :style="{ backgroundImage: sky }"
        @pointerdown="onDown"
        @pointermove="onMove"
        @pointerup="onUp"
        @pointercancel="onUp"
        @click="pick"
      >
        <input
          v-model.number="selected"
          type="range"
          min="0"
          :max="COLS - 1"
          step="1"
          aria-label="Hour shown in the picture"
          :aria-valuetext="when"
        />
        <div class="plot" aria-hidden="true">
          <b v-for="(b, i) in bands" :key="b.id" :style="{ gridRow: i + 1 }"></b>
          <i
            v-for="(bar, i) in bars"
            :key="i"
            :class="bar.level"
            :style="{ gridRow: bar.band + 1, gridColumn: `${bar.from + 1} / span ${bar.span}` }"
          ></i>
        </div>
        <div v-if="row" class="cursor" aria-hidden="true" :style="{ '--c': selected }">
          <span :class="{ first: selected < 2, last: selected > COLS - 3 }">{{
            selected === 0 ? "now" : fmtLocal(row.at)
          }}</span>
        </div>
      </div>
      <div class="times" aria-hidden="true">
        <span v-for="t in times" :key="t.c" :class="{ minor: t.minor }" :style="{ '--c': t.c }">{{
          t.text
        }}</span>
      </div>
    </div>

    <figcaption>
      <span class="legend">
        <span><i class="likely"></i>likely</span>
        <span><i class="possible"></i>possible</span>
      </span>
      Drag across the hours to see the path change. It is one test signal from
      {{ OUTLOOK_KM.toLocaleString("en-US") }} km away, scored on every band by the Planner's model
      for a moderately active sun. Bands go by wavelength: 49 m is near 6 MHz, 19 m near 15 MHz.
      Distances and heights are to scale.<template v-if="sunLine"> Next {{ sunLine }}.</template>
    </figcaption>
  </figure>
</template>

<style scoped>
.outlook {
  --gutter: 48px;
  --rh: 13px;
  margin: 0;
}
.top {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  align-items: center;
  justify-content: space-between;
  min-height: 36px;
  margin-bottom: 14px;
}
.answer {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 8px;
  align-items: center;
  font-size: 18px;
  line-height: 1.4;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-2);
}
.answer strong {
  font-weight: 650;
  color: var(--vp-c-text-1);
}
.icon {
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
/* The Planner's switch. */
.presets {
  display: inline-flex;
  min-height: 34px;
}
.presets button {
  padding: 0 14px;
  border: 1px solid var(--vp-c-brand-1);
  font-size: 14px;
  font-weight: 500;
  line-height: 32px;
  color: var(--vp-c-text-1);
}
.presets button + button {
  border-left-width: 0;
}
.presets button:first-child {
  border-radius: 6px 0 0 6px;
}
.presets button:last-child {
  border-radius: 0 6px 6px 0;
}
.presets button:hover {
  background: var(--vp-c-brand-soft);
}
.presets button[aria-pressed="true"] {
  background: var(--vp-c-brand-1);
  font-weight: 650;
  color: var(--vp-c-bg);
}
.presets button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.scene {
  overflow: hidden;
  border-radius: 12px;
}
.scene .narrow {
  display: none;
}
.fates {
  display: none;
}

/* ------------------------------------------------------------- chart */
.chart {
  display: grid;
  grid-template-columns: var(--gutter) minmax(0, 1fr);
  margin-top: 30px;
}
.names {
  display: grid;
  grid-template-rows: repeat(var(--rows), var(--rh));
  padding: 6px 10px 6px 0;
  font-size: 11.5px;
  line-height: var(--rh);
  font-variant-numeric: tabular-nums;
  text-align: right;
  white-space: nowrap;
  color: var(--vp-c-text-2);
}
.strip {
  position: relative;
  padding-block: 6px;
  border-radius: 6px;
  background-color: var(--strip-day);
  cursor: ew-resize;
  touch-action: pan-y;
}
/* For the keyboard and screen readers; a pointer picks on the strip itself. */
.strip input {
  position: absolute;
  inset: 0;
  opacity: 0;
  pointer-events: none;
}
.plot {
  display: grid;
  grid-template-rows: repeat(var(--rows), var(--rh));
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
}
/* A faint track for every band, so an empty band still reads as a row. */
.plot b {
  grid-column: 1 / -1;
  align-self: center;
  height: 1px;
  background: rgba(128, 146, 176, 0.35);
}
.plot i {
  z-index: 1;
  margin: 2px 1px;
  border-radius: 2px;
}
.likely {
  --c-level: var(--ex-likely);
}
.possible {
  --c-level: var(--ex-possible);
}
.plot i,
.legend i {
  background: var(--c-level);
}
/* The Planner's red line: the picked hour. Drag it. */
.cursor {
  position: absolute;
  z-index: 2;
  inset-block: 0;
  left: calc((var(--c) + 0.5) / var(--cols) * 100%);
  width: 2px;
  margin-left: -1px;
  background: var(--ex-cursor);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.4);
  pointer-events: none;
}
.cursor span {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  padding: 0 7px;
  border-radius: 4px;
  background: var(--ex-cursor);
  font-size: 12px;
  font-weight: 650;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  color: var(--vp-c-bg);
}
.strip input:focus-visible ~ .cursor span {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.times {
  position: relative;
  grid-column: 2;
  height: 20px;
  font-size: 11.5px;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-2);
}
.times span {
  position: absolute;
  left: calc(var(--c) / var(--cols) * 100%);
  transform: translateX(-50%);
}

figcaption {
  max-width: 78em;
  margin: 8px 0 0 var(--gutter);
}
.legend {
  float: right;
  display: inline-flex;
  gap: 14px;
  margin-left: 32px;
}
.legend span {
  display: inline-flex;
  gap: 6px;
  align-items: center;
}
.legend i {
  width: 10px;
  height: 10px;
  border-radius: 2px;
}

@media (max-width: 899px) {
  .scene .wide {
    display: none;
  }
  .scene .narrow {
    display: block;
  }
  .fates {
    display: grid;
    gap: 4px;
    margin: 12px 0 0;
    font-size: 14px;
    line-height: 1.45;
  }
  .fates > div {
    display: grid;
    grid-template-columns: 7em minmax(0, 1fr);
    gap: 8px;
  }
  .fates dt {
    color: var(--vp-c-text-2);
  }
  .fates dt::before {
    content: "";
    display: inline-block;
    width: 14px;
    height: 3px;
    margin-right: 8px;
    border-radius: 2px;
    background: var(--c-level, var(--ex-unlikely));
    vertical-align: middle;
  }
  .fates dd {
    margin: 0;
    font-weight: 600;
  }
}
@media (max-width: 639px) {
  .outlook {
    --gutter: 44px;
  }
  .names {
    padding-right: 7px;
  }
  .times .minor {
    display: none;
  }
  .answer {
    font-size: 16px;
  }
  figcaption {
    margin-left: 0;
  }
  .legend {
    float: none;
    display: flex;
    margin: 0 0 6px var(--gutter);
  }
}
</style>
