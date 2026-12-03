<script setup lang="ts">
// The home page's live figure: the configured model's score for one reference
// path on every band, for the next 24 hours, as one bar per band on the day
// and night at the listener's place. Computed in the browser, so the server
// renders an empty chart.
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
  buildOutlook,
  daylightOf,
  floorToStep,
  likelyBands,
  outlookBands,
  type Outlook,
} from "../../outlook.ts";

const HOUR = 3600_000;
const ROWS = (OUTLOOK_HOURS * 60) / OUTLOOK_STEP_MIN;
const bands = outlookBands(config.region.bandPlan);

const place = ref<Place>(config.region.defaultPlace);
const now = ref<Date>();
const outlook = shallowRef<Outlook>();
const failed = ref(false);

let predict: PathPredictor | undefined;
let timer: ReturnType<typeof setInterval> | undefined;

async function refresh() {
  const t = new Date();
  now.value = t;
  const from = floorToStep(t);
  if (outlook.value?.rows[0].at.getTime() === from.getTime()) return;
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

/** "49 m" becomes "49"; "MW" stays. */
const short = (label: string) => label.replace(/\s*m$/, "");

/** One bar for every stretch of a band that stays likely or possible. */
const bars = computed(() => {
  const list = outlook.value?.rows ?? [];
  const out: { c: number; from: number; span: number; level: Level }[] = [];
  bands.forEach((_, c) => {
    let from = 0;
    for (let r = 1; r <= list.length; r++) {
      const level = list[from].cells[c].level;
      if (r < list.length && list[r].cells[c].level === level) continue;
      if (level !== "unlikely") out.push({ c, from, span: r - from, level });
      from = r;
    }
  });
  return out;
});

/** A label every six hours, and "now" at the top. */
const times = computed(() =>
  (outlook.value?.rows ?? []).flatMap((row, r) => {
    if (r === 0) return [{ r, text: "now" }];
    const onMark = row.at.getMinutes() === 0 && row.at.getHours() % 6 === 0;
    return onMark && r > 1 ? [{ r, text: fmtLocal(row.at) }] : [];
  }),
);

/** Night as one gradient of the shade: a colour stop at the middle of every row. */
const sky = computed(() => {
  const list = outlook.value?.rows;
  if (!list) return undefined;
  const stops = list.map((row, i) => {
    const night = Math.round((1 - daylightOf(row.elevation)) * 100);
    const pos = (((i + 0.5) / list.length) * 100).toFixed(2);
    return `color-mix(in srgb, var(--ex-night-fill) ${night}%, transparent) ${pos}%`;
  });
  return `linear-gradient(to bottom, ${stops.join(", ")})`;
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

const nowLikely = computed(() => {
  const first = outlook.value?.rows[0];
  return first ? likelyBands(bands, first.cells) : "";
});

const summary = computed(() =>
  outlook.value
    ? `Band outlook for ${placeName.value}, the next ${OUTLOOK_HOURS} hours. ${
        nowLikely.value
          ? `Likely right now: ${nowLikely.value}.`
          : "Nothing scores likely right now."
      }`
    : "Band outlook, loading.",
);
</script>

<template>
  <figure class="outlook" :style="{ '--cols': bands.length, '--rows': ROWS }">
    <p class="title">
      The next {{ OUTLOOK_HOURS }} hours in {{ placeName }}
      <span v-if="now" class="clock">{{ fmtLocal(now) }}</span>
    </p>

    <div class="chart">
      <div class="heads" aria-hidden="true">
        <span v-for="b in bands" :key="b.id">{{ short(b.label) }}</span>
      </div>
      <div class="times" aria-hidden="true">
        <span v-for="t in times" :key="t.r" :class="{ now: t.r === 0 }" :style="{ '--r': t.r }">{{
          t.text
        }}</span>
      </div>
      <div class="sky" :style="{ backgroundImage: sky }" role="img" :aria-label="summary">
        <div class="plot">
          <b v-for="(b, c) in bands" :key="b.id" :style="{ gridColumn: c + 1 }"></b>
          <i
            v-for="(bar, i) in bars"
            :key="i"
            :class="bar.level"
            :style="{ gridColumn: bar.c + 1, gridRow: `${bar.from + 1} / span ${bar.span}` }"
          ></i>
        </div>
      </div>
    </div>

    <figcaption>
      <p class="answer">
        <template v-if="outlook && nowLikely">
          Likely right now: <strong>{{ nowLikely }}</strong>
        </template>
        <template v-else-if="outlook">Nothing scores likely right now.</template>
        <template v-else-if="failed">The outlook could not be computed in this browser.</template>
        <template v-else>&nbsp;</template>
        <span class="legend" aria-hidden="true">
          <span><i class="likely"></i>likely</span>
          <span><i class="possible"></i>possible</span>
        </span>
      </p>
      <p class="note">
        One broadcast aimed at {{ config.region.label }} from
        {{ OUTLOOK_KM.toLocaleString("en-US") }} km away, scored on every band by the Planner's
        model. The shaded hours are night<template v-if="sunLine">: {{ sunLine }}</template>.
      </p>
    </figcaption>
  </figure>
</template>

<style scoped>
.outlook {
  --mono: var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  --gutter: 44px;
  --rh: 12px;
  --pad: 10px;
  --now: var(--vp-c-danger-1, #e11d48);
  margin: 0;
}
.title {
  display: flex;
  gap: 12px;
  align-items: baseline;
  justify-content: space-between;
  margin: 0 0 10px var(--gutter);
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.clock {
  font: 500 12px/1.4 var(--mono);
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-2);
}

.chart {
  display: grid;
  grid-template-columns: var(--gutter) minmax(0, 1fr);
  grid-template-areas:
    ". heads"
    "times sky";
}
.heads {
  grid-area: heads;
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  padding: 0 var(--pad) 6px;
  font: 500 11px/1.3 var(--mono);
  text-align: center;
  color: var(--vp-c-text-2);
}
.times {
  grid-area: times;
  position: relative;
  margin-top: var(--pad);
  font: 500 11px/1 var(--mono);
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-2);
}
.times span {
  position: absolute;
  right: 10px;
  top: calc(var(--r) * var(--rh));
  transform: translateY(-40%);
}
.times .now {
  font-weight: 700;
  color: var(--now);
}

.sky {
  grid-area: sky;
  position: relative;
  padding: var(--pad);
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background-color: var(--vp-c-bg);
}
/* The Planner's red line: the chart starts at the present. */
.sky::before {
  content: "";
  position: absolute;
  inset: var(--pad) 0 auto;
  height: 2px;
  margin-top: -1px;
  background: var(--now);
}
.plot {
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  grid-template-rows: repeat(var(--rows), var(--rh));
}
/* A faint track for every band, so an empty band still reads as a column. */
.plot b {
  grid-row: 1 / -1;
  margin-inline: 24%;
  border-radius: 3px;
  background: var(--ex-unlikely-soft);
}
.plot i {
  margin: 1px 24%;
  border-radius: 3px;
  animation: grow 0.6s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}
.plot .likely {
  background: var(--ex-likely);
}
.plot .possible {
  background: var(--ex-possible);
}
figcaption {
  margin: 14px 0 0 var(--gutter);
}
.answer {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  align-items: baseline;
  font-size: 15px;
  line-height: 1.4;
  color: var(--vp-c-text-2);
}
.answer strong {
  font-weight: 650;
  color: var(--vp-c-text-1);
}
.legend {
  display: inline-flex;
  gap: 14px;
  margin-left: auto;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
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
.legend .likely {
  background: var(--ex-likely);
}
.legend .possible {
  background: var(--ex-possible);
}
.note {
  margin-top: 6px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}

@keyframes grow {
  from {
    opacity: 0;
    transform: scaleY(0.6);
  }
}
@media (prefers-reduced-motion: reduce) {
  .plot i {
    animation: none;
  }
}
@media (max-width: 480px) {
  .outlook {
    --gutter: 40px;
    --pad: 8px;
  }
  .heads {
    font-size: 9.5px;
  }
  .plot b,
  .plot i {
    margin-inline: 14%;
  }
}
</style>
