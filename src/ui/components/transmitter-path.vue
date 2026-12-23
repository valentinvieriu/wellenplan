<script setup lang="ts">
// The transmitter of a broadcast, seen from the listener: a globe with the way
// of the signal between the ground and the ionosphere, then the site, power and
// beam, and services that say more about this path. globe.ts has the geometry.
import { computed, onMounted, shallowRef, useId } from "vue";
import type { Place, Prediction, RuntimeSchedule, Slot } from "../../domain/types.ts";
import type { RegionConfig } from "../../ports/index.ts";
import { aimAt, beamText } from "../../domain/beam.ts";
import { bearingDeg, distanceKm, gridSquare, pathPoints } from "../../domain/geo.ts";
import { codeName, powerText, shortName } from "../../domain/schedule.ts";
import { solarElevationDeg, sunOverhead } from "../../domain/sun.ts";
import { globe, hopsFor, type PackedLine, type Way, type XY } from "../globe.ts";
import { compass } from "../helpers.ts";

const props = defineProps<{
  slot: Slot;
  /** The score at `at`. */
  prediction?: Prediction;
  schedule: RuntimeSchedule;
  place: Place;
  at: Date;
  webReceivers?: RegionConfig["webReceivers"];
}>();

const W = 320;
const uid = useId();

const b = computed(() => props.slot.broadcast);
const site = computed(() => (b.value.siteKey ? props.schedule.sites[b.value.siteKey] : undefined));
/** "Emirler, Turkey"; for a position averaged over a country, only the country. */
const siteText = computed(() => {
  const s = site.value;
  if (!s) return "";
  const country = shortName(codeName(props.schedule.labels.country, s.country));
  const name = s.name.replace(/\s*\d+\s*kW\b/u, "");
  return /centroid/u.test(name) ? `Somewhere in ${country}` : `${name}, ${country}`;
});
/** The site without remarks: "Kloosterzande (Radio Europa)", "Tiganesti 300kW". */
const shortSite = computed(() =>
  b.value.siteGuessed
    ? "Transmitter?"
    : (site.value?.name ?? "").replace(/\s*(?:\(.*|\/.*|\d+\s*kW.*)$/u, "").slice(0, 22) ||
      "Transmitter",
);

const path = computed(() => {
  const s = site.value;
  if (!s) return undefined;
  const { lat, lon } = props.place;
  return { km: distanceKm(lat, lon, s.lat, s.lon), deg: bearingDeg(lat, lon, s.lat, s.lon) };
});
const aim = computed(() =>
  site.value && b.value.beam !== undefined
    ? aimAt(b.value.beam, site.value, props.place)
    : undefined,
);
const power = computed(() => powerText(b.value, props.schedule));
const strength = computed(() => {
  const kw = b.value.powerKw;
  if (kw === undefined) return "Often a small station, so the signal may be too weak.";
  return kw >= 100 ? "A strong transmitter." : kw >= 20 ? "Medium strength." : "A small station.";
});

// ------------------------------------------------------------- the sun
type Sky = "day" | "twilight" | "dark";
const skyAt = (p: { lat: number; lon: number }): Sky => {
  const elevation = solarElevationDeg(p.lat, p.lon, props.at);
  return elevation > 0 ? "day" : elevation > -6 ? "twilight" : "dark";
};
/** From the transmitter to the listener. */
const sky = computed(() => (site.value ? pathPoints(site.value, props.place, 13).map(skyAt) : []));
const SKY_WORD: Record<Sky, string> = { day: "daylight", twilight: "twilight", dark: "dark" };
const sunText = computed(() => {
  const all = sky.value;
  const [first, last] = [all[0], all[all.length - 1]];
  if (all.every((s) => s === "day")) return "Daylight the whole way.";
  if (all.every((s) => s === "dark")) return "Dark the whole way.";
  return first === last
    ? `${last === "day" ? "Daylight" : "Dark"} at both ends, not all the way.`
    : `${SKY_WORD[last][0].toUpperCase()}${SKY_WORD[last].slice(1)} here, ${SKY_WORD[first]} at the transmitter.`;
});

// ------------------------------------------------------------- the globe
const codes = computed(() => new Set(props.prediction?.reasons.map((r) => r.code)));
const way = computed<Way>(() => {
  if (codes.value.has("groundwave")) return "ground";
  if (codes.value.has("above-muf")) return "escape";
  if (codes.value.has("skip-zone")) return "skip";
  return codes.value.has("day-absorption-mw") ? "absorbed" : "bounce";
});
const level = computed(() => props.prediction?.level ?? "unlikely");
const wayText = computed(() => {
  const p = path.value;
  if (!p) return "";
  if (way.value === "ground") return "Along the ground, without the sky.";
  if (way.value === "escape") return "Through the ionosphere into space.";
  if (way.value === "absorbed") return "Lost in the lowest layer while the sun is up.";
  if (way.value === "skip") {
    const km = Math.round((props.prediction?.skipKm ?? p.km) / 50) * 50;
    return `Over your head: it first comes down about ${km.toLocaleString("en")} km from the transmitter.`;
  }
  const hops = hopsFor(p.km, b.value.khz);
  return hops === 1
    ? "One bounce off the ionosphere."
    : `About ${hops} bounces off the ionosphere.`;
});

/** Coastlines and borders: loaded with the first station, the rest works without them. */
const world = shallowRef<{ land: PackedLine[]; borders: PackedLine[] }>();
onMounted(async () => {
  world.value = await import("../world.json").then(
    (m) => m.default,
    () => undefined,
  );
});

const view = computed(() => {
  const s = site.value;
  if (!s) return undefined;
  const g = globe({
    tx: s,
    rx: props.place,
    khz: b.value.khz,
    way: way.value,
    skipKm: props.prediction?.skipKm,
    beam: b.value.beam,
    sun: sunOverhead(props.at),
    width: W,
  });
  const points = g.path(sky.value.length - 1);
  /** Names stand under the two ends, turned away from each other when these are close. */
  const close = Math.abs(g.tx.x - g.you.x) < 110;
  const label = (p: XY, other: XY) => {
    const left = p.x < other.x;
    if (close) return { x: p.x + (left ? -10 : 10), y: p.y + 5, anchor: left ? "end" : "start" };
    return { x: p.x, y: p.y + 21, anchor: p.x < 84 ? "start" : p.x > W - 84 ? "end" : "middle" };
  };
  const shift = (l: { x: number; y: number; anchor: string }) =>
    close || l.anchor === "middle" ? l : { ...l, x: l.anchor === "start" ? 10 : W - 10 };
  return {
    ...g,
    ground: points.slice(1).map((to, i) => ({ from: points[i], to, sky: sky.value[i] })),
    youLabel: shift(label(g.you, g.tx)),
    txLabel: shift(label(g.tx, g.you)),
  };
});
const land = computed(() => (view.value && world.value ? view.value.land(world.value.land) : ""));
const borders = computed(() =>
  view.value && world.value ? view.value.borders(world.value.borders) : "",
);

// ------------------------------------------------------------- the words
const where = computed(() =>
  path.value
    ? `${Math.round(path.value.km).toLocaleString("en")} km ${compass(path.value.deg)} of you`
    : "",
);
const summary = computed(() =>
  [
    `The transmitter is ${where.value}.`,
    wayText.value,
    aim.value ? beamText(aim.value) : "",
    sunText.value,
  ]
    .filter(Boolean)
    .join(" "),
);
const mapUrl = computed(() => {
  const s = site.value;
  return s
    ? `https://www.openstreetmap.org/?mlat=${s.lat}&mlon=${s.lon}#map=6/${s.lat}/${s.lon}`
    : undefined;
});
/** Public receivers, tuned to this station. */
const nearby = computed(() =>
  (props.webReceivers ?? []).map((r) => ({
    label: r.label,
    href: r.url(b.value.khz),
    km: Math.round(distanceKm(props.place.lat, props.place.lon, r.lat, r.lon)),
  })),
);
/** KC2G reads both ends from the link and draws the usable frequencies of the next 24 hours. */
const windowUrl = computed(() =>
  site.value && b.value.khz >= 1710
    ? `https://prop.kc2g.com/ptp/#from_grid=${gridSquare(site.value)}&to_grid=${gridSquare(props.place)}&path=short`
    : undefined,
);
</script>

<template>
  <section class="tp">
    <h3>Transmitter</h3>
    <template v-if="site && view">
      <svg :viewBox="`0 0 ${W} ${view.height}`" role="img" :aria-label="summary">
        <defs>
          <clipPath :id="`${uid}-planet`">
            <circle :cx="view.planet.x" :cy="view.planet.y" :r="view.planet.r" />
          </clipPath>
        </defs>
        <circle class="air" :cx="view.planet.x" :cy="view.planet.y" :r="view.planet.r + 3" />
        <g :clip-path="`url(#${uid}-planet)`">
          <circle class="sea" :cx="view.planet.x" :cy="view.planet.y" :r="view.planet.r" />
          <path class="land" :d="land" />
          <path class="border" :d="borders" />
          <path class="night" :d="view.night" />
          <path
            v-if="aim"
            class="beam"
            :class="[aim.hits, { all: aim.beam === 'all' }]"
            :d="view.beam"
          />
        </g>
        <path class="layer" :d="view.layer" />
        <line
          v-for="(s, i) in view.ground"
          :key="i"
          class="way"
          :class="s.sky"
          :x1="s.from.x"
          :y1="s.from.y"
          :x2="s.to.x"
          :y2="s.to.y"
        />
        <path class="ray" :class="[level, way]" :d="view.ray" />
        <circle
          v-for="(t, i) in view.touches"
          :key="i"
          class="touch"
          :class="level"
          :cx="t.x"
          :cy="t.y"
          r="3"
        />
        <path
          v-if="way === 'escape'"
          class="head"
          :class="level"
          d="M7 0L-3 -5V5Z"
          :transform="`translate(${view.tip.x} ${view.tip.y}) rotate(${view.tipDeg})`"
        />
        <path
          v-if="way === 'absorbed'"
          class="lost"
          :d="`M${view.tip.x - 4} ${view.tip.y - 4}l8 8m0 -8l-8 8`"
        />
        <path class="mast" :d="`M${view.tx.x} ${view.tx.y - 9}l6 13h-12z`" />
        <circle class="you" :cx="view.you.x" :cy="view.you.y" r="5" />
        <text :x="view.txLabel.x" :y="view.txLabel.y" :text-anchor="view.txLabel.anchor">
          {{ shortSite }}
        </text>
        <text
          class="me"
          :x="view.youLabel.x"
          :y="view.youLabel.y"
          :text-anchor="view.youLabel.anchor"
        >
          You
        </text>
        <g class="north" :transform="`translate(${W - 16} 18)`">
          <path :transform="`rotate(${view.northDeg})`" d="M0 -9l4 9h-8z" />
          <text y="13" text-anchor="middle">N</text>
        </g>
        <text class="note" :x="view.layerName.x" :y="view.layerName.y">ionosphere</text>
      </svg>
      <dl>
        <dt>Where</dt>
        <dd>
          {{ where }}
          <small>
            {{ siteText }}
            <a :href="mapUrl" target="_blank" rel="noopener">Map</a>
          </small>
          <small v-if="b.siteGuessed">
            The schedule does not name the site: this is a best guess.
          </small>
        </dd>
        <template v-if="power">
          <dt>Power</dt>
          <dd>
            {{ power === "power not registered" ? "not registered" : power }}
            <small>{{ strength }}</small>
          </dd>
        </template>
        <template v-if="aim">
          <dt>Beam</dt>
          <dd v-if="aim.beam === 'all'">all directions</dd>
          <dd v-else>
            {{ aim.beam }}° {{ compass(aim.beam) }}
            <small>{{ beamText(aim) }}</small>
          </dd>
        </template>
        <dt>Way</dt>
        <dd>
          {{ wayText }}
          <small>{{ sunText }}</small>
        </dd>
        <template v-if="windowUrl || nearby.length">
          <dt>Check</dt>
          <dd class="links">
            <a v-if="windowUrl" :href="windowUrl" target="_blank" rel="noopener noreferrer">
              Usable frequencies on this path
            </a>
            <a
              v-for="r in nearby"
              :key="r.href"
              :href="r.href"
              target="_blank"
              rel="noopener noreferrer"
            >
              Listen in {{ r.label }}, {{ r.km }} km
            </a>
          </dd>
        </template>
      </dl>
    </template>
    <p v-else class="pl-note">
      The schedule does not say where this transmitter is, so its distance and direction are not
      known.
    </p>
  </section>
</template>

<style scoped>
.tp {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
h3 {
  font-size: 13px;
  font-weight: 600;
}
/* The same night sky in both themes: the planet carries the light. */
svg {
  display: block;
  width: 100%;
  border-radius: 6px;
  background: #0d1626;
}
text {
  fill: #f1f5f9;
  font-size: 12px;
  paint-order: stroke;
  stroke: #0d1626;
  stroke-width: 3px;
  stroke-linejoin: round;
}
.me {
  font-weight: 600;
}
.note {
  fill: #a9b8cf;
  font-size: 11px;
}
.air {
  fill: #7fb2e8;
  opacity: 0.35;
}
.sea {
  fill: #2a5d8c;
}
.land {
  fill: #6f9468;
}
.border {
  fill: none;
  stroke: #e8f0e4;
  stroke-opacity: 0.45;
  stroke-width: 0.7;
}
.night {
  fill: #060c18;
  opacity: 0.58;
}
.beam {
  fill: #5eead4;
  fill-opacity: 0.28;
}
.beam.away,
.beam.beside {
  fill: #cbd5e1;
}
.beam.all {
  fill: none;
  stroke: #5eead4;
  stroke-opacity: 0.7;
}
.layer {
  fill: none;
  stroke: #a9b8cf;
  stroke-width: 1.5;
  stroke-dasharray: 1 5;
  stroke-linecap: round;
}
.way {
  stroke-width: 2.5;
}
.way.day {
  stroke: #f6cf6b;
}
.way.twilight {
  stroke: #c79a72;
}
.way.dark {
  stroke: #8595ad;
}
.ray {
  fill: none;
  stroke-width: 2.5;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.likely {
  --ray: #4ade80;
}
.possible {
  --ray: #fbbf24;
}
.unlikely {
  --ray: #f0a3a3;
}
.ray {
  stroke: var(--ray);
}
.touch,
.head {
  fill: var(--ray);
}
.lost {
  stroke: #f0a3a3;
  stroke-width: 2.5;
}
.mast {
  fill: #f1f5f9;
  stroke: #0d1626;
}
.you {
  fill: #5eead4;
  stroke: #0d1626;
  stroke-width: 2;
}
.north path {
  fill: #a9b8cf;
}
.north text {
  fill: #a9b8cf;
  font-size: 10px;
}
.links a {
  display: block;
  margin: 0;
}
dl {
  display: grid;
  grid-template-columns: 54px 1fr;
  gap: 5px 10px;
  margin: 0;
}
dt {
  color: var(--vp-c-text-2);
}
dd {
  margin: 0;
}
small {
  display: block;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
a {
  margin-left: 6px;
  color: var(--vp-c-brand-1);
}
a:hover {
  text-decoration: underline;
}
</style>
