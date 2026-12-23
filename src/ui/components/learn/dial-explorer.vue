<script setup lang="ts">
// The dial of the lesson "Frequency and bands": the receiver's black display
// with one scale from longwave to FM. Drag the red pointer and read who lives
// there, how far a signal comes, and how long one wave is, drawn to scale below.
import { computed, onBeforeUnmount, ref } from "vue";
import {
  NEIGHBOURS,
  SHORTWAVE_BANDS,
  asShown,
  channelStep,
  inOtherUnit,
  khzAt,
  lengthLike,
  lengthText,
  placeOnDial,
  spotAt,
  toChannel,
  waveMetres,
} from "../../spectrum.ts";
import Segmented from "../scene/segmented.vue";
import DialWave from "./dial-wave.vue";
import LearnFigure from "./learn-figure.vue";

const PLACES = [
  { value: 225, label: "LW" },
  { value: 999, label: "MW" },
  { value: 6070, label: "49 m" },
  { value: 17_490, label: "16 m" },
  { value: 94_500, label: "FM" },
] as const;
/** The scale's own lines, in MHz; the numbered ones are long. */
const NUMBERS = [0.2, 0.5, 1, 2, 5, 10, 20, 50, 100];
const LINES = [150, 300, 400, 600, 700, 800, 900, 3000, 4000, 6000, 7000, 8000, 9000, 15_000]
  .concat([30_000, 40_000, 60_000, 70_000, 80_000, 90_000])
  .map(placeOnDial);
const RANGES = [
  { name: "LW", from: 148, to: 283 },
  { name: "MW", from: 526, to: 1606 },
  { name: "SW", from: 1607, to: 30_000 },
  { name: "FM", from: 87_500, to: 108_000 },
].map((r) => ({ name: r.name, ...span(r.from, r.to) }));
/** The coloured line at the bottom edge, as on the radio. */
const USERS = [
  { user: "broadcast", fromKhz: 148, toKhz: 283 },
  { user: "broadcast", fromKhz: 526, toKhz: 1606 },
  ...SHORTWAVE_BANDS.map((b) => ({ user: "broadcast", fromKhz: b.fromKhz, toKhz: b.toKhz })),
  ...NEIGHBOURS.filter((n) => n.user !== "service"),
  { user: "broadcast", fromKhz: 87_500, toKhz: 108_000 },
].map((u) => ({ user: u.user, ...span(u.fromKhz, u.toKhz) }));

function span(from: number, to: number) {
  const at = Math.max(0, placeOnDial(from));
  return { "--at": at, "--wide": placeOnDial(to) - at };
}

/** The range input's steps: about two for every unit of the picture's width. */
const STEPS = 1200;

/** The frequency chosen, and where the pointer is on its way there (0 to 1). */
const khz = ref(17_490);
const place = ref(placeOnDial(khz.value));
const seen = computed(() =>
  place.value === placeOnDial(khz.value) ? khz.value : toChannel(khzAt(place.value)),
);
const metres = computed(() => waveMetres(khzAt(place.value)));

const chosen = computed(() => {
  const shown = asShown(khz.value);
  const wave = waveMetres(khz.value);
  return {
    text: `${shown.digits} ${shown.unit}`,
    other: inOtherUnit(khz.value),
    length: lengthText(wave),
    like: lengthLike(wave),
    spot: spotAt(khz.value),
  };
});
const display = computed(() => ({ ...asShown(seen.value), spot: spotAt(seen.value) }));

let frame = 0;
function set(to: number) {
  cancelAnimationFrame(frame);
  khz.value = to;
  place.value = placeOnDial(to);
}
const drag = (e: Event) =>
  set(toChannel(khzAt(Number((e.target as HTMLInputElement).value) / STEPS)));
const KEYS: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
/** An arrow key moves at least one channel, also where channels are further apart than the steps. */
function nudge(e: KeyboardEvent) {
  const way = KEYS[e.key];
  if (!way) return;
  e.preventDefault();
  const to = toChannel(khzAt(place.value + way / STEPS));
  set(to === khz.value ? toChannel(to + way * channelStep(to)) : to);
}
/** To a named place the pointer turns across the dial, so you see the wave grow or shrink. */
function go(to: number | undefined) {
  if (to === undefined) return;
  cancelAnimationFrame(frame);
  khz.value = to;
  const from = place.value;
  const goal = placeOnDial(to);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    place.value = goal;
    return;
  }
  const start = performance.now();
  const move = (now: number) => {
    const t = Math.min(1, Math.max(0, now - start) / 900);
    const eased = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2;
    place.value = t === 1 ? goal : from + (goal - from) * eased;
    if (t < 1) frame = requestAnimationFrame(move);
  };
  frame = requestAnimationFrame(move);
}
onBeforeUnmount(() => cancelAnimationFrame(frame));
</script>

<template>
  <LearnFigure>
    <template #answer>
      <p class="answer">
        <strong>{{ chosen.text }}</strong> is {{ chosen.other }}. One wave is
        <strong>{{ chosen.length }}</strong> long, {{ chosen.like }}.
      </p>
    </template>

    <div class="display dial">
      <div class="read">
        <span class="range">{{ display.spot.range || "\u00a0" }}</span>
        <span class="digits">{{ display.digits }}<small>{{ display.unit }}</small></span>
        <span class="who" :class="display.spot.user">{{ display.spot.name }}</span>
      </div>
      <div class="scale">
        <div class="marks" aria-hidden="true">
          <span v-for="r in RANGES" :key="r.name" class="name" :style="r">{{ r.name }}</span>
          <i v-for="l in LINES" :key="l" :style="{ '--at': l }"></i>
          <template v-for="n in NUMBERS" :key="n">
            <i class="long" :style="{ '--at': placeOnDial(n * 1000) }"></i>
            <span class="number" :style="{ '--at': placeOnDial(n * 1000) }">{{ n }}</span>
          </template>
          <b v-for="(u, i) in USERS" :key="i" :class="u.user" :style="u"></b>
        </div>
        <input
          type="range"
          min="0"
          :max="STEPS"
          step="1"
          :value="Math.round(place * STEPS)"
          aria-label="Frequency"
          :aria-valuetext="`${chosen.text}, ${chosen.spot.name}`"
          @input="drag"
          @keydown="nudge"
        />
      </div>
    </div>
    <div class="sky day street">
      <DialWave class="wide" :metres="metres" />
      <DialWave class="narrow" narrow :metres="metres" />
    </div>

    <template #controls>
      <Segmented
        :model-value="khz"
        :options="PLACES"
        label="Go to a place on the dial"
        @update:model-value="go"
      />
      <dl class="facts">
        <div>
          <dt>Who is there</dt>
          <dd>{{ chosen.spot.who }}</dd>
        </div>
        <div>
          <dt>How far it comes</dt>
          <dd>{{ chosen.spot.reach }}</dd>
        </div>
      </dl>
    </template>
    <template #caption>
      Drag the red pointer. The scale is in MHz and squeezed: each step from 1 to 10 to 100 takes
      the same room. The wave and the things beside it are to one scale, with typical sizes.
    </template>
  </LearnFigure>
</template>

<style scoped>
/* Room for the longest answer, so that nothing below it moves while you drag. */
.answer {
  min-height: 2.9em;
}
.facts dd {
  min-height: 48px;
}
.dial {
  --thumb: 28px;
  padding: 14px 10px 0;
}
.read {
  display: grid;
  justify-items: center;
  font-variant-numeric: tabular-nums;
}
.range {
  font-size: 17px;
  font-weight: 600;
  line-height: 22px;
}
.digits {
  position: relative;
  font: 700 52px/56px var(--mono);
  letter-spacing: 1px;
}
.digits small {
  position: absolute;
  bottom: 9px;
  left: calc(100% + 8px);
  font: 500 15px/20px var(--vp-font-family-base);
  letter-spacing: 0;
  color: var(--display-dim);
}
.who {
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
  color: var(--display-dim);
}
.broadcast {
  --user: var(--display-green);
}
.amateur {
  --user: #ff86d0;
}
.cb {
  --user: #7da2ff;
}
.who.broadcast,
.who.amateur,
.who.cb {
  color: var(--user);
}

/* The scale: names, numbers, lines, and the coloured line at the bottom edge. */
.scale {
  position: relative;
  height: 92px;
  margin-top: 6px;
}
.marks {
  position: absolute;
  inset: 0 calc(var(--thumb) / 2);
}
.marks > * {
  position: absolute;
  left: calc(var(--at) * 100%);
}
.marks .name {
  top: 0;
  width: calc(var(--wide) * 100%);
  border-bottom: 1.5px solid var(--display-dim);
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
  text-align: center;
}
.marks .number {
  top: 30px;
  font-size: 13px;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
  transform: translateX(-50%);
}
.marks i {
  bottom: 6px;
  width: 1.5px;
  height: 14px;
  margin-left: -0.75px;
  background: #b4b9c2;
}
.marks i.long {
  height: 28px;
  background: #fff;
}
.marks b {
  bottom: 0;
  width: max(1.5px, calc(var(--wide) * 100%));
  height: 4px;
  background: var(--user);
}

/* The red pointer is the slider's handle. */
input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  appearance: none;
  background: none;
  cursor: ew-resize;
  touch-action: pan-y;
}
input::-webkit-slider-runnable-track {
  height: 92px;
}
input::-webkit-slider-thumb {
  width: var(--thumb);
  height: 92px;
  appearance: none;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 28 92'%3E%3Cpath fill='%23ff2a2a' d='M12.9 24h2.2v54L23 92H5l7.9-14Z'/%3E%3C/svg%3E");
}
input::-moz-range-thumb {
  width: var(--thumb);
  height: 92px;
  border: 0;
  border-radius: 0;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 28 92'%3E%3Cpath fill='%23ff2a2a' d='M12.9 24h2.2v54L23 92H5l7.9-14Z'/%3E%3C/svg%3E");
}
.learn input:focus-visible {
  outline: 2px solid #2dd4bf;
  outline-offset: -2px;
  border-radius: 6px;
}

.street .narrow {
  display: none;
}
@media (max-width: 519px) {
  .street .wide {
    display: none;
  }
  .street .narrow {
    display: block;
  }
  .answer {
    min-height: 4.35em;
  }
  .facts dd {
    min-height: 72px;
  }
  .digits {
    font-size: 44px;
    line-height: 50px;
  }
}
@media (max-width: 379px) {
  .facts dd {
    min-height: 96px;
  }
}
</style>
