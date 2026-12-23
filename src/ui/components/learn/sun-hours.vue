<script setup lang="ts">
// The centrepiece of the lesson on day and night: move the hour, and see which
// bands reach you, and why. The picture shows the path at that hour, the chart
// the whole day: the bands stand in order of frequency, so the MUF is a line
// that rises and falls with the sun. Date, place and path are fixed.
import { computed, ref } from "vue";
import {
  DAY_BANDS,
  DAY_STEPS,
  SEASONS,
  bandDay,
  bandPosition,
  dayWords,
  isAtLimit,
  type Season,
} from "../../band-day.ts";
import { OUTLOOK_KM, daylightOf, fateOf, type Fate } from "../../outlook.ts";
import HopScene from "../scene/hop-scene.vue";
import Segmented from "../scene/segmented.vue";
import LabSlider from "./lab-slider.vue";
import LearnFigure from "./learn-figure.vue";

const ROWS = DAY_BANDS.length;
/** The highest band stands on top. */
const names = DAY_BANDS.map((b) => b.label).toReversed();
const days = { winter: bandDay("winter"), summer: bandDay("summer") };
const switches = (["winter", "summer"] as const).map((value) => ({
  value,
  label: SEASONS[value].label,
}));

const season = ref<Season>("winter");
/** Half hours since midnight; the first picture is the evening. */
const step = ref(40);

const rows = computed(() => days[season.value]);
const row = computed(() => rows.value[step.value]);
const words = computed(() => dayWords(row.value));
const fates = computed<Record<Fate, string>>(() => ({
  likely: words.value.likely,
  possible: [words.value.weakened, words.value.atLimit].filter(Boolean).join(", "),
  absorbed: "",
  escapes: words.value.escapes,
}));
/** What happens to each band at the chosen hour, the highest band first. */
const now = computed(() =>
  row.value.cells
    .map((p) => {
      const fate = fateOf(p);
      const word = fate !== "possible" ? fate : isAtLimit(p) ? "at the limit" : "weakened";
      return { fate, word };
    })
    .toReversed(),
);
const alt = computed(() =>
  [
    ["Likely", fates.value.likely],
    ["Possible", fates.value.possible],
    ["Escapes into space", fates.value.escapes],
  ]
    .filter(([, bands]) => bands)
    .map(([fate, bands]) => `${fate}: ${bands}.`)
    .join(" "),
);
const daylight = computed(() => daylightOf(row.value.elevation));
const phase = computed(() =>
  daylight.value > 0.85 ? "day" : daylight.value > 0.1 ? "dusk" : "night",
);

const clock = (halfHours: number) => {
  const h = Math.floor(halfHours / 2);
  return `${String(h).padStart(2, "0")}:${halfHours % 2 ? "30" : "00"}`;
};
const local = computed(() => clock(step.value));
const utc = computed(() =>
  clock((step.value - 2 * SEASONS[season.value].ahead + DAY_STEPS) % DAY_STEPS),
);
const muf = computed(() => (row.value.mufKhz / 1000).toFixed(0));

// ------------------------------------------------------------- the chart

/** One bar for every stretch of a band that stays likely or possible. */
const bars = computed(() => {
  const out: { row: number; from: number; to: number; level: string }[] = [];
  DAY_BANDS.forEach((_, band) => {
    let from = 0;
    for (let i = 1; i <= DAY_STEPS + 1; i++) {
      const level = rows.value[from].cells[band].level;
      if (i <= DAY_STEPS && rows.value[i].cells[band].level === level) continue;
      if (level !== "unlikely") {
        // A half hour reaches a quarter of an hour to either side of its mark.
        const [a, b] = [Math.max(0, from - 0.5), Math.min(DAY_STEPS, i - 0.5)];
        out.push({ row: ROWS - 1 - band, from: a, to: b, level });
      }
      from = i;
    }
  });
  return out;
});
const mufLine = computed(
  () =>
    "M" +
    rows.value.map((r, i) => `${i} ${(ROWS - 0.5 - bandPosition(r.mufKhz)).toFixed(2)}`).join("L"),
);
/** Night as one gradient behind the bars. */
const sky = computed(() => {
  const stops = rows.value.map((r, i) => {
    const night = Math.round((1 - daylightOf(r.elevation)) * 100);
    return `color-mix(in srgb, var(--strip-night) ${night}%, var(--strip-day)) ${((i / DAY_STEPS) * 100).toFixed(1)}%`;
  });
  return `linear-gradient(to right, ${stops.join(", ")})`;
});

/** A click or a drag on the chart picks the hour; the slider does the same for the keyboard. */
function pick(e: MouseEvent) {
  if (e.type === "pointermove" && !e.buttons) return;
  const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
  const i = Math.round(((e.clientX - box.left) / box.width) * DAY_STEPS);
  step.value = Math.max(0, Math.min(DAY_STEPS, i));
}
</script>

<template>
  <LearnFigure class="hours" :stage="`sky ${phase}`" :style="{ '--rows': ROWS }">
    <template #answer>
      <p class="answer">{{ local }} in Munich. <strong>Likely: {{ words.likely }}</strong></p>
    </template>
    <template #switch>
      <Segmented v-model="season" :options="switches" label="Day of the year" />
    </template>

    <div class="scene" role="img" :aria-label="alt">
      <HopScene narrow :bands="fates" :daylight="daylight" place-name="Munich" />
      <!-- Which bands each ray stands for; the chart below says the same in words. -->
      <div aria-hidden="true">
        <span v-if="fates.escapes" class="ray-name up">{{ fates.escapes }}</span>
        <span v-if="fates.likely" class="ray-name down">{{ fates.likely }}</span>
        <span v-if="fates.possible" class="ray-name low">{{ fates.possible }}</span>
      </div>
    </div>

    <template #controls>
      <div class="chart">
        <div class="names" aria-hidden="true">
          <span v-for="n in names" :key="n">{{ n }}</span>
        </div>
        <div
          class="strip"
          aria-hidden="true"
          :style="{ backgroundImage: sky }"
          @click="pick"
          @pointermove="pick"
        >
          <i
            v-for="(b, i) in bars"
            :key="i"
            :class="b.level"
            :style="{
              top: `calc(${b.row} * var(--rh))`,
              left: `${(b.from / DAY_STEPS) * 100}%`,
              width: `${((b.to - b.from) / DAY_STEPS) * 100}%`,
            }"
          ></i>
          <svg :viewBox="`0 0 ${DAY_STEPS} ${ROWS}`" preserveAspectRatio="none">
            <path class="muf" :d="mufLine" />
          </svg>
          <span class="muf-name">MUF</span>
          <b class="cursor" :style="{ left: `${(step / DAY_STEPS) * 100}%` }"></b>
        </div>
        <div class="fates" aria-hidden="true">
          <span v-for="(f, i) in now" :key="i" :class="f.fate">{{ f.word }}</span>
        </div>
        <LabSlider
          v-model="step"
          class="time"
          label="Time"
          :min="0"
          :max="DAY_STEPS"
          :text="`${local} (${utc} UTC)`"
          :marks="[0, 12, 24, 36, 48].map((at) => ({ at, label: clock(at) }))"
        />
      </div>
    </template>
    <template #caption>
      Above the MUF line, now at about {{ muf }} MHz, a band escapes into space. Amber is possible:
      weakened by the D layer, or close to the MUF. Calculated with the Planner's model for a
      station {{ OUTLOOK_KM.toLocaleString("en-US") }} km to the south that aims at Munich, at a
      solar flux of 100.
    </template>
  </LearnFigure>
</template>

<style scoped>
.hours {
  --rh: 19px;
}
.scene {
  position: relative;
}
.ray-name {
  position: absolute;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  white-space: nowrap;
  color: var(--sky-ink);
}
.up {
  top: 3%;
  left: 47%;
}
.down {
  top: 25%;
  left: 64%;
}
.low {
  top: 38%;
  left: 50%;
  transform: translateX(-50%);
}
@media (max-width: 639px) {
  .ray-name {
    font-size: 11.5px;
    line-height: 16px;
  }
  .low {
    top: 39.5%;
  }
}
.chart {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) 92px;
}
.names,
.fates {
  display: grid;
  grid-template-rows: repeat(var(--rows), var(--rh));
  font-size: 12.5px;
  line-height: var(--rh);
  white-space: nowrap;
}
.names {
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-2);
}
.strip {
  position: relative;
  height: calc(var(--rows) * var(--rh));
  border-radius: 4px;
  cursor: ew-resize;
  user-select: none;
  touch-action: pan-y;
}
.strip i {
  position: absolute;
  height: calc(var(--rh) - 4px);
  margin-top: 2px;
  border-radius: 2px;
  background: var(--c-level);
}
.likely {
  --c-level: var(--ex-likely);
}
.possible {
  --c-level: var(--ex-possible);
}
.strip svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.muf {
  fill: none;
  stroke: #8fa3c7;
  stroke-width: 2;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}
.muf-name {
  position: absolute;
  left: 8px;
  top: calc(3.6 * var(--rh));
  line-height: var(--rh);
  font-size: 12px;
  color: #dbe4f5;
}
.cursor {
  position: absolute;
  inset-block: -4px;
  width: 2px;
  margin-left: -1px;
  background: var(--ex-cursor);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.4);
}
.fates {
  padding-left: 10px;
  color: var(--vp-c-text-2);
}
.fates span::before {
  content: "";
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 6px;
  border-radius: 2px;
  background: var(--c-level, var(--vp-c-divider));
}
.fates .likely {
  font-weight: 600;
  color: var(--vp-c-text-1);
}
/* The thumb's middle stands under the red line. */
.time {
  grid-column: 2;
  margin: 8px -10px 0;
}
.time :deep(output) {
  white-space: nowrap;
}
</style>
