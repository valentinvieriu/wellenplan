<script setup lang="ts">
// One real line of the EiBi schedule, taken apart. Choose a field: it lights up
// in the line, on the screen photographed that morning, and on the signal's
// way from Kashgar to Munich. The three are the same facts.
import { computed, ref } from "vue";
import RadioPicture from "../docs/radio-picture.vue";
import RadioSet from "../scene/radio-set.vue";
import TxMast from "../scene/tx-mast.vue";
import LearnFigure from "./learn-figure.vue";

type Box = readonly [x: number, y: number, w: number, h: number];
interface Field {
  readonly id: "khz" | "hours" | "days" | "home" | "station" | "language" | "target" | "site";
  /** As it stands in the file. */
  readonly raw: string;
  readonly label: string;
  readonly title: string;
  readonly text: string;
  /** Where the screen shows it, in the display's own pixels. */
  readonly on: readonly Box[];
}
const FIELDS: readonly Field[] = [
  {
    id: "khz",
    raw: "17490",
    label: "frequency",
    title: "Tune to 17490 kHz",
    text: "The large digits. This one lies in the 16\u00A0m broadcast band.",
    on: [[97, 32, 143, 55]],
  },
  {
    id: "hours",
    raw: "0700-0900",
    label: "hours, UTC",
    title: "07:00 to 09:00, in UTC",
    text: "Compare the two on the screen: it was 08:24 UTC, so the station was on. In Munich the clock said 09:24.",
    on: [
      [1, 112, 60, 13],
      [240, 90, 76, 11],
    ],
  },
  {
    id: "days",
    raw: "",
    label: "days",
    title: "Every day",
    text: "Nothing between the semicolons means daily. The radio does not check this field, so compare the day yourself.",
    on: [[240, 100, 76, 10]],
  },
  {
    id: "home",
    raw: "CHN",
    label: "home",
    title: "A Chinese broadcaster",
    text: "The home country of the station. Its transmitter can stand in another one.",
    on: [[97, 112, 23, 13]],
  },
  {
    id: "station",
    raw: "China Radio Int.",
    label: "station",
    title: "China Radio International",
    text: "Who should be speaking. Long names are shortened.",
    on: [[121, 112, 99, 13]],
  },
  {
    id: "language",
    raw: "E",
    label: "language",
    title: "In English",
    text: "The first thing your ear can check: is this the language you hear?",
    on: [[269, 112, 14, 13]],
  },
  {
    id: "target",
    raw: "Eu",
    label: "for",
    title: "Aimed at Europe",
    text: "The area the transmitter's antenna points to. Munich is in it.",
    on: [[293, 112, 21, 13]],
  },
  {
    id: "site",
    raw: "ka",
    label: "from",
    title: "Sent from Kashgar",
    text: "The code of the transmitter site, here in the far west of China. On the screen it is the small orange text above the digits.",
    on: [[149, 23, 20, 14]],
  },
];
const chosen = ref<Field["id"]>("site");
const field = computed(() => FIELDS.find((f) => f.id === chosen.value) ?? FIELDS[0]);
const veil = computed(
  () =>
    "M0 0H320V170H0Z" +
    field.value.on.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h-${w}Z`).join(""),
);

/** The way of the signal, seen from the side: a wide form, and a narrow one for phones. */
const MAST = 1.15;
const n = (v: number) => Number(v.toFixed(1));
function scene(size: "wide" | "narrow") {
  const wide = size === "wide";
  const [w, h, inset] = wide ? [688, 146, 62] : [342, 164, 50];
  const bow = (x: number) => 1 - ((x - w / 2) / (w / 2)) ** 2;
  const ground = (x: number) => 114 - 15 * bow(x);
  const layer = (x: number) => 42 - 17 * bow(x);
  /** The parabola f from edge to edge, as one curve. */
  const arc = (f: (x: number) => number) =>
    `M0 ${n(f(0))}Q${w / 2} ${n(2 * f(w / 2) - f(0))} ${w} ${n(f(w))}`;
  const tx = { x: inset, y: n(ground(inset) + 1) };
  const rx = { x: w - inset, y: n(ground(w - inset) + 1) };
  const from = { x: tx.x, y: tx.y - 24 * MAST };
  const to = { x: rx.x - 8.5 * MAST, y: rx.y - 26 * MAST };
  const mid = { x: w / 2, y: ground(w / 2) };
  const hop = (a: typeof mid, b: typeof mid) => {
    const v = { x: (a.x + b.x) / 2, y: layer((a.x + b.x) / 2) - 16 };
    const on = (p: typeof mid) => `${n(p.x + (v.x - p.x) * 0.76)} ${n(p.y + (v.y - p.y) * 0.76)}`;
    return `L${on(a)}Q${n(v.x)} ${n(v.y)} ${on(b)}L${n(b.x)} ${n(b.y)}`;
  };
  const edge = w - 2 * inset + 4;
  return {
    size,
    w,
    h,
    mid: w / 2,
    tx,
    rx,
    /** Baselines: the names of the two ends, the distance, the station. */
    rows: wide ? [136, 52, 136] : [136, 136, 155],
    /** Where the names of the ends start and stop. */
    names: wide ? [14, 674] : [9, 333],
    horizon: arc(ground),
    ground: `${arc(ground)}V${h}H0Z`,
    layer: arc((x) => layer(x) - 6),
    ray: `M${from.x} ${n(from.y)}${hop(from, mid)}${hop(mid, to)}`,
    area: `M${edge} ${n(ground(edge))}Q${rx.x} ${n(rx.y - 2.5)} ${w} ${n(ground(w))}`,
  };
}
const scenes = [scene("wide"), scene("narrow")];
</script>

<template>
  <LearnFigure>
    <div class="parts">
      <div class="line-of-text" role="group" aria-label="The fields of the schedule line">
        <span v-for="f in FIELDS" :key="f.id" class="field">
          <button type="button" :aria-pressed="f.id === chosen" @click="chosen = f.id">
            <span class="raw" :class="{ empty: !f.raw }">{{ f.raw }}</span>
            <span class="what">{{ f.label }}</span>
          </button>
          <span class="semi" aria-hidden="true">;</span>
        </span>
        <span class="rest" aria-hidden="true">0;;</span>
      </div>

      <div class="says" aria-live="polite">
        <p class="title">{{ field.title }}</p>
        <p>{{ field.text }}</p>
      </div>

      <div class="screen">
        <RadioPicture
          src="/receivers/ats-mini-berndt/screens/learn-17490.png"
          alt="The radio on 17490 kHz in AM. Above the digits a small orange ka, on the right 08:24 UTC and 23.12.2026-4, below them an orange line: 0700-0900 CHN China Radio Int. E Eu."
        />
        <svg viewBox="0 0 320 170" aria-hidden="true">
          <path class="veil" fill-rule="evenodd" :d="veil" />
          <rect
            v-for="([x, y, w, h], i) in field.on"
            :key="i"
            class="ring"
            :x="x"
            :y="y"
            :width="w"
            :height="h"
            rx="3"
          />
        </svg>
      </div>

      <div
        class="way sky day"
        role="img"
        aria-label="The signal's way: from the transmitter in Kashgar, China, over 5,095 km and by way of the layer high above to a radio in Munich, Europe."
      >
        <svg
          v-for="s in scenes"
          :key="s.size"
          :class="[s.size, chosen]"
          :viewBox="`0 0 ${s.w} ${s.h}`"
          aria-hidden="true"
        >
          <path class="layer" :d="s.layer" />
          <path class="earth" :d="s.ground" />
          <path class="horizon" :d="s.horizon" />
          <path class="area" :d="s.area" />
          <path class="ray likely" :d="s.ray" />
          <g class="tx"><TxMast :x="s.tx.x" :y="s.tx.y" :scale="MAST" /></g>
          <RadioSet :x="s.rx.x" :y="s.rx.y + 1" :scale="MAST" />
          <text class="label" :x="s.mid" :y="s.rows[1]" text-anchor="middle">5,095 km</text>
          <text class="label" :x="s.names[0]" :y="s.rows[0]">
            <tspan class="t-site">Kashgar</tspan>, <tspan class="t-home">China</tspan>
          </text>
          <text class="label" :x="s.names[1]" :y="s.rows[0]" text-anchor="end">
            you, in <tspan class="t-target">Europe</tspan>
          </text>
          <text class="label" :x="s.mid" :y="s.rows[2]" text-anchor="middle">
            <tspan class="t-station">China Radio Int.</tspan>,
            <tspan class="t-khz">17490 kHz</tspan>,
            <tspan class="t-language">English</tspan>
          </text>
        </svg>
      </div>
    </div>
    <template #caption>
      A real line of the schedule, the radio on 23 December 2026, and the way of the signal (not to
      scale).
    </template>
  </LearnFigure>
</template>

<style scoped>
.parts {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}
@media (min-width: 640px) {
  .parts {
    grid-template-columns: 322px minmax(0, 1fr);
    grid-template-areas: "line line" "screen says" "way way";
    gap: 18px 24px;
  }
  .line-of-text {
    grid-area: line;
  }
  .says {
    grid-area: says;
    align-self: center;
  }
  .screen {
    grid-area: screen;
    align-self: center;
  }
  .way {
    grid-area: way;
  }
}

/* The line as in the file, every field a button with its meaning below. */
.line-of-text {
  display: flex;
  flex-wrap: wrap;
  row-gap: 4px;
  padding: 10px 6px 8px;
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  font-size: 13.5px;
}
.field {
  display: inline-flex;
}
button {
  display: grid;
  gap: 2px;
  justify-items: center;
  padding: 5px 4px 4px;
  border-radius: 6px;
  line-height: 20px;
  color: var(--vp-c-text-1);
}
button:hover {
  background: var(--vp-c-brand-soft);
}
button[aria-pressed="true"] {
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
}
.raw,
.semi,
.rest {
  font-family: var(--mono);
  line-height: 20px;
  white-space: nowrap;
}
.raw {
  font-weight: 600;
}
.raw.empty {
  width: 22px;
  height: 14px;
  margin: 3px 0;
  border: 1.5px dashed currentcolor;
  border-radius: 3px;
  opacity: 0.6;
}
.what {
  font-size: 12px;
  line-height: 16px;
  color: var(--vp-c-text-2);
}
[aria-pressed="true"] .what {
  color: inherit;
}
.semi,
.rest {
  padding-top: 5px;
  color: var(--vp-c-text-2);
}

.says p {
  margin: 0;
  font-size: 15.5px;
  line-height: 1.5;
  color: var(--vp-c-text-1);
}
/* Room for the longest text, so that the screen below stays where it is. */
@media (max-width: 639px) {
  .says {
    min-height: 100px;
  }
}
.says .title {
  margin-bottom: 4px;
  font-size: 18px;
  font-weight: 650;
  line-height: 26px;
}

.screen {
  position: relative;
  max-width: 322px;
}
.screen svg {
  position: absolute;
  inset: 1px;
  width: calc(100% - 2px);
  height: calc(100% - 2px);
  border-radius: 7px;
}
.veil {
  fill: #000;
  fill-opacity: 0.62;
}
.ring {
  fill: none;
  stroke: #2dd4bf;
  stroke-width: 2;
}

.way {
  overflow: hidden;
  border-radius: 12px;
}
.layer {
  fill: none;
  stroke: var(--layer-f2);
  stroke-width: 13;
  opacity: 0.45;
}
.earth {
  stroke: none;
}
.horizon {
  fill: none;
  stroke: var(--earth-line);
}
.area {
  fill: none;
  stroke: var(--sky-ink-2);
  stroke-width: 3;
  stroke-dasharray: 5 5;
  opacity: 0.55;
}
.t-station,
.t-khz,
.t-language,
.t-site,
.t-home,
.t-target {
  fill: var(--sky-ink);
  font-weight: 600;
}
/* The chosen field, in the picture: dark enough for the ground it stands on. */
.way {
  --chosen: #115e59;
}
.dark .way {
  --chosen: var(--vp-c-brand-1);
}
.station .t-station,
.khz .t-khz,
.language .t-language,
.site .t-site,
.home .t-home,
.target .t-target {
  fill: var(--chosen);
  font-weight: 700;
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 3px;
}
.site .tx {
  --sky-ink: var(--vp-c-brand-1);
}
.target .area {
  stroke: var(--vp-c-brand-1);
  stroke-width: 5;
  stroke-dasharray: none;
  opacity: 1;
}
.wide {
  display: none !important;
}
@media (min-width: 640px) {
  .wide {
    display: block !important;
  }
  .narrow {
    display: none !important;
  }
}
</style>
