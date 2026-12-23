<script setup lang="ts">
// Seen from above: China Radio International in English, 0700 to 0900 UTC, all
// from Kashgar, on three frequencies for three parts of the world. Only one of
// the beams covers Munich. The places lie in their true direction and distance
// from Kashgar; the width of the beams is a drawing. The scores are the
// Planner's model for the moment of the course's photograph.
import { bearingDeg, distanceKm } from "../../../domain/geo.ts";
import { predictPath } from "../../../domain/propagation.ts";
import RadioSet from "../scene/radio-set.vue";
import TxMast from "../scene/tx-mast.vue";
import LearnFigure from "./learn-figure.vue";

const KASHGAR = { lat: 39.35, lon: 75.77 };
const MUNICH = { lat: 48.137, lon: 11.576 };
const PER_KM = 0.037;
const O = { x: 262, y: 186 };
const n = (v: number) => Number(v.toFixed(1));

/** A point in the picture, `km` from Kashgar in the direction `deg` from north. */
const out = (deg: number, km: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: n(O.x + km * PER_KM * Math.sin(a)), y: n(O.y - km * PER_KM * Math.cos(a)) };
};
const place = (lat: number, lon: number) =>
  out(
    bearingDeg(KASHGAR.lat, KASHGAR.lon, lat, lon),
    distanceKm(KASHGAR.lat, KASHGAR.lon, lat, lon),
  );
/** A beam as a long leaf that starts at the transmitter. */
const beam = (deg: number, km: number, slim: number) => {
  const points: string[] = [];
  for (let t = -90; t <= 90; t += 1.5) {
    const p = out(deg + t, km * Math.cos((t * Math.PI) / 180) ** slim);
    points.push(`${p.x} ${p.y}`);
  }
  return `M${points.join("L")}Z`;
};

const you = place(MUNICH.lat, MUNICH.lon);
const CITIES = [
  { name: "London", ...place(51.5, -0.12), dy: -9 },
  { name: "Cairo", ...place(30.04, 31.24), dy: 18 },
  { name: "Delhi", ...place(28.61, 77.21), dy: 18 },
];

const at = new Date(Date.UTC(2026, 11, 23, 8, 24));
const LINES = [
  {
    khz: 17490,
    tag: "Eu",
    to: "Europe",
    says: "You are inside. Try it first.",
    deg: 309,
    km: 6900,
    slim: 8,
    mark: 2900,
  },
  {
    khz: 17670,
    tag: "NAf",
    to: "North Africa",
    says: "Passes south of you.",
    deg: 276,
    km: 6700,
    slim: 10,
    mark: 5400,
  },
  {
    khz: 15350,
    tag: "SAs",
    to: "South Asia",
    says: "Points away from you.",
    deg: 175,
    km: 3500,
    slim: 4,
    mark: 2500,
  },
].map((l) => ({
  ...l,
  path: beam(l.deg, l.km, l.slim),
  label: out(l.deg, l.mark),
  prediction: predictPath({
    khz: l.khz,
    tx: KASHGAR,
    rx: MUNICH,
    at,
    targetTags: [l.tag],
    beam: l.deg,
    // No live values: the model takes a solar flux of 100 and applies no Kp rule.
    conditions: { fetched: "", errors: [] },
  }),
}));
</script>

<template>
  <LearnFigure stage="room">
    <div class="beams">
      <svg
        viewBox="0 0 340 330"
        role="img"
        aria-label="A map with Kashgar on the right and Munich on the upper left. Three beams leave Kashgar: 17490 to the north-west covers Munich and London, 17670 to the west covers Cairo and passes south of Munich, 15350 goes south over Delhi."
      >
        <path
          v-for="l in LINES"
          :key="l.khz"
          class="beam"
          :class="l.prediction.level"
          :d="l.path"
        />
        <g v-for="c in CITIES" :key="c.name">
          <circle class="city" :cx="c.x" :cy="c.y" r="3" />
          <text class="label" :x="c.x" :y="c.y + c.dy" text-anchor="middle">
            {{ c.name }}
          </text>
        </g>
        <text
          v-for="l in LINES"
          :key="l.khz"
          class="label khz"
          :class="l.prediction.level"
          :x="l.label.x"
          :y="l.label.y + 5"
          text-anchor="middle"
        >
          {{ l.khz }}
        </text>
        <TxMast :x="O.x" :y="O.y + 24" />
        <text class="label strong" :x="O.x + 14" :y="O.y + 5">Kashgar</text>
        <RadioSet :x="you.x + 8" :y="you.y + 14" :scale="1" />
        <text class="label strong" :x="you.x + 30" :y="you.y + 8">you, Munich</text>
      </svg>
      <ul>
        <li v-for="l in LINES" :key="l.khz" :class="l.prediction.level">
          <p class="to"><b>{{ l.khz }}</b> <code>{{ l.tag }}</code> for {{ l.to }}</p>
          <p>{{ l.says }}</p>
          <p class="score">
            Planner: <strong>{{ l.prediction.score }}, {{ l.prediction.level }}</strong>
          </p>
        </li>
      </ul>
    </div>
    <template #caption>
      China Radio International in English at 08:24 UTC, three lines of the schedule. Directions and
      distances from Kashgar are true; the shape of the beams is a drawing, because the schedule
      only names the area.
    </template>
  </LearnFigure>
</template>

<style scoped>
.beams {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
}
@media (min-width: 640px) {
  .beams {
    grid-template-columns: minmax(0, 1.22fr) minmax(0, 1fr);
  }
}
svg {
  display: block;
  width: 100%;
  height: auto;
}
.beam {
  stroke-width: 1.75;
  stroke-linejoin: round;
}
.beam.likely {
  fill: var(--ex-likely-soft);
  stroke: var(--ex-likely);
}
.beam.possible {
  fill: var(--ex-possible-soft);
  stroke: var(--ex-possible);
}
.city {
  fill: var(--vp-c-text-2);
}
/* On a tinted beam: a little darker than elsewhere, in dark mode a little lighter. */
.beams svg .label {
  fill: var(--vp-c-text-1);
}
.beams svg .khz {
  font-weight: 650;
}
.beams svg .khz.likely {
  fill: color-mix(in srgb, var(--ex-likely-text) 75%, var(--vp-c-text-1));
}
.beams svg .khz.possible {
  fill: color-mix(in srgb, var(--ex-possible-text) 75%, var(--vp-c-text-1));
}
.beams ul {
  margin: 0;
  padding: 4px 24px 20px;
  list-style: none;
}
.beams li {
  margin: 0;
  padding: 2px 0 2px 14px;
  border-left: 3px solid;
}
.beams li + li {
  margin-top: 16px;
}
.beams li.likely {
  border-color: var(--ex-likely);
}
.beams li.possible {
  border-color: var(--ex-possible);
}
li p {
  margin: 0;
  font-size: 14.5px;
  line-height: 22px;
  color: var(--vp-c-text-1);
}
.score {
  color: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
}
.score strong {
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.beams code {
  font-size: 13px;
  background: var(--vp-c-bg);
}
</style>
