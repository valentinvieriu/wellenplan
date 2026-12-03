<script setup lang="ts">
// The size to set the listener's antenna to for one frequency: a picker, the
// advice in sentences and, past the probe limit, the calculated level by size.
import { computed, ref, useId } from "vue";
import { withBase } from "vitepress";
import { adviseAntenna, FLOOR_DB, type AntennaInput } from "../../domain/antenna.ts";
import { adviceText, fmtSize, MAX_CM, MIN_CM } from "../../app/antenna.ts";
import type { AntennaSetup } from "../composables/use-antenna.ts";

const props = defineProps<{
  setup: AntennaSetup;
  khz: number;
  /** The receiver's antenna socket, if its profile says. */
  input?: AntennaInput;
}>();

const SOCKETS: Record<AntennaInput, string> = {
  "high-impedance": "High-impedance",
  matched: "Matched, 50 to 75 ohms",
};
/** The socket to calculate for: the listener's choice, else the profile's. */
const socket = computed<AntennaInput>(() => props.setup.input ?? props.input ?? "matched");
function plug(e: Event) {
  const v = (e.target as HTMLSelectElement).value as AntennaInput;
  props.setup.setInput(v === props.input ? undefined : v);
}

const antenna = computed(() => props.setup.selected!);
const design = computed(() => antenna.value.design);
const advice = computed(() => adviseAntenna(antenna.value, props.khz, socket.value));
const text = computed(() => adviceText(antenna.value, advice.value, props.khz));
const sweet = computed(() => design.value.hasSweetSpot(socket.value));

function pick(e: Event) {
  props.setup.select((e.target as HTMLSelectElement).value);
}
function resize(e: Event) {
  const v = (e.target as HTMLInputElement).valueAsNumber;
  props.setup.setSize(antenna.value.id, Number.isFinite(v) ? v : undefined);
}

// ------------------------------------------------------------------ chart
// x: size in cm, y: calculated level against the tuned size, Y_MIN to 0 dB
// with a sweet spot, to Y_RISE dB where the level rises with the size.
const W = 360;
const H = 128;
const L = 34;
const R = 350;
const T = 16;
const B = 98;
const Y_MIN = -15;
const Y_RISE = 10;
const clip = useId();

const dbAt = (cm: number) => design.value.levelDb(cm, props.khz, socket.value);
const minus = (n: number) => String(n).replace("-", "−");
const signed = (db: number) => (db > 0.05 ? "+" : "") + minus(Number(db.toFixed(1)));

const chart = computed(() => {
  const a = advice.value;
  if (a.regime === "probe") return undefined;
  const full = antenna.value.maxCm;
  const xMax = Math.min(design.value.curveMaxCm(props.khz), Math.max(a.tunedCm * 1.3, full * 1.12));
  const x = (cm: number) => L + (cm / xMax) * (R - L);
  const yMax = sweet.value ? 0 : Y_RISE;
  const y = (db: number) => T + ((yMax - Math.max(db, Y_MIN - 3)) / (yMax - Y_MIN)) * (B - T);
  const grid: number[] = [];
  for (let db = yMax; db >= Y_MIN; db -= 5) grid.push(db);
  const N = 90;
  const line = Array.from({ length: N + 1 }, (_, i) => {
    const cm = (xMax * (i + 0.5)) / (N + 0.5);
    return `${i ? "L" : "M"}${x(cm).toFixed(1)} ${y(dbAt(cm)).toFixed(1)}`;
  }).join("");
  const inView = full <= xMax;
  const fullDb = dbAt(full);
  // Tick labels: the tuned size first, then the others where they do not collide.
  const ticks: { x: number; label: string }[] = [];
  for (const cm of [a.tunedCm, ...(inView ? [full] : []), a.probeBelowCm, 0]) {
    const px = x(cm);
    if (ticks.every((t) => Math.abs(t.x - px) >= 34))
      ticks.push({ x: px, label: String(Math.round(cm)) });
  }
  const last = ticks.reduce((m, t) => (t.x > m.x ? t : m));
  last.label += " cm";
  return {
    xMax,
    line,
    ticks,
    grid: grid.map((db) => ({ db, y: y(db) })),
    probeX: x(a.probeBelowCm),
    tunedX: x(a.tunedCm),
    full: inView ? { x: x(full), y: y(fullDb), on: fullDb >= Y_MIN } : undefined,
    reachX: x(Math.min(full, xMax)),
    x,
    y,
  };
});

/** The size under the pointer, cm. */
const hoverCm = ref<number>();
function move(e: PointerEvent) {
  const c = chart.value;
  if (!c) return;
  const box = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
  const px = ((e.clientX - box.left) / box.width) * W;
  const cm = ((px - L) / (R - L)) * c.xMax;
  hoverCm.value = cm >= 1 && cm <= c.xMax ? cm : undefined;
}
const hover = computed(() => {
  const c = chart.value;
  const cm = hoverCm.value;
  if (!c || cm === undefined) return undefined;
  const db = dbAt(cm);
  return {
    x: c.x(cm),
    y: c.y(db),
    on: db >= Y_MIN,
    label: `${Math.round(cm)} cm: ${db <= FLOOR_DB ? `below ${minus(FLOOR_DB)}` : signed(db)} dB`,
  };
});

const summary = computed(
  () =>
    `Calculated level by size, against the tuned size. Tuned at ${fmtSize(advice.value.tunedCm)}, a capacitive probe below ${fmtSize(advice.value.probeBelowCm)}, this antenna reaches ${fmtSize(antenna.value.maxCm)}.`,
);
</script>

<template>
  <div class="ant">
    <div class="pick">
      <label v-if="setup.antennas.length > 1">
        Yours
        <select :value="antenna.id" @change="pick">
          <option v-for="a in setup.antennas" :key="a.id" :value="a.id">{{ a.label }}</option>
        </select>
      </label>
      <label>
        {{ design.sizeLabel }}
        <input
          type="number"
          inputmode="numeric"
          :min="MIN_CM"
          :max="MAX_CM"
          :value="antenna.maxCm"
          @change="resize"
        />
        cm
      </label>
      <button v-if="setup.isCustom(antenna.id)" @click="setup.setSize(antenna.id, undefined)">
        Reset
      </button>
      <label v-if="design.direct">
        Socket
        <select :value="socket" @change="plug">
          <option v-for="(label, id) in SOCKETS" :key="id" :value="id">
            {{ label }}{{ id === input ? " (this radio)" : "" }}
          </option>
        </select>
      </label>
    </div>

    <p class="set"><b>{{ text.set }}</b> {{ text.why }}</p>

    <figure v-if="chart">
      <svg
        :viewBox="`0 0 ${W} ${H}`"
        role="img"
        :aria-label="summary"
        @pointermove="move"
        @pointerdown="move"
        @pointerleave="hoverCm = undefined"
      >
        <defs>
          <clipPath :id="`${clip}p`">
            <rect :x="L" :y="T - 6" :width="R - L" :height="B - T + 6" />
          </clipPath>
          <clipPath :id="`${clip}r`">
            <rect :x="L" :y="T - 6" :width="chart.reachX - L" :height="B - T + 6" />
          </clipPath>
        </defs>

        <rect class="probe" :x="L" :y="T" :width="chart.probeX - L" :height="B - T" />
        <text
          v-if="chart.probeX - L > 40"
          class="zone"
          :x="(L + chart.probeX) / 2"
          :y="T + 11"
          text-anchor="middle"
        >
          {{ chart.probeX - L > 84 ? "capacitive probe" : "probe" }}
        </text>

        <g v-for="g in chart.grid" :key="g.db">
          <line
            class="grid"
            :class="{ base: g.db === Y_MIN }"
            :x1="L"
            :x2="R"
            :y1="g.y"
            :y2="g.y"
          />
          <text v-if="g.db > Y_MIN" class="tick" :x="L - 5" :y="g.y + 3" text-anchor="end">
            {{ g.db > 0 ? "+" : "" }}{{ minus(g.db) }}
          </text>
        </g>
        <text class="tick" :x="L - 5" :y="T - 8" text-anchor="end">dB</text>

        <!-- the whole curve faintly, the part this antenna reaches in full -->
        <path class="curve far" :d="chart.line" :clip-path="`url(#${clip}p)`" />
        <g :clip-path="`url(#${clip}p)`">
          <path class="curve" :d="chart.line" :clip-path="`url(#${clip}r)`" />
        </g>

        <g v-if="chart.full">
          <line class="reach" :x1="chart.full.x" :x2="chart.full.x" :y1="T" :y2="B" />
          <circle
            v-if="chart.full.on"
            class="dot open"
            :cx="chart.full.x"
            :cy="chart.full.y"
            r="4"
          />
        </g>
        <circle class="dot" :cx="chart.tunedX" :cy="chart.y(0)" r="4.5" />

        <text
          v-for="t in chart.ticks"
          :key="t.label"
          class="tick"
          :x="t.x"
          :y="B + 13"
          text-anchor="middle"
        >
          {{ t.label }}
        </text>

        <g v-if="hover">
          <line class="cross" :x1="hover.x" :x2="hover.x" :y1="T" :y2="B" />
          <circle v-if="hover.on" class="dot at" :cx="hover.x" :cy="hover.y" r="3.5" />
          <text class="read" :x="R" :y="T - 6" text-anchor="end">{{ hover.label }}</text>
        </g>
      </svg>
      <figcaption>
        <span class="key"><i class="k-dot" /> tuned size</span>
        <span v-if="chart.full" class="key"><i class="k-open" /> {{ design.fullWord }}</span>
        <span class="key"><i class="k-probe" /> only a capacitive probe</span>
        <span class="key"><i class="k-far" /> out of reach</span>
        <span class="note">
          <template v-if="sweet">
            Level against the tuned size, calculated for a matched socket.
          </template>
          <template v-else>
            Voltage against the tuned size, calculated for a high-impedance socket and an ideal
            ground.
          </template>
          Not measured.
          <a :href="withBase('/planner/how-we-calculate#antenna-size')">How this is calculated</a>
        </span>
      </figcaption>
    </figure>
    <p v-else class="hint">
      <a :href="withBase('/planner/how-we-calculate#antenna-size')">How this is calculated</a>
    </p>
  </div>
</template>

<style scoped>
.pick {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
  align-items: center;
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.pick select,
.pick input,
.pick button {
  padding: 1px 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  font-size: 12.5px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
.pick select {
  max-width: 190px;
  appearance: auto;
}
.pick input {
  width: 62px;
}
.pick button {
  cursor: pointer;
  background: var(--vp-c-bg-soft);
}
p {
  margin: 6px 0 4px;
  font-size: 13px;
  line-height: 1.5;
}
.set b {
  font-weight: 600;
}
figure {
  margin: 8px 0 0;
}
svg {
  display: block;
  width: 100%;
  height: auto;
  touch-action: pan-y;
}
.probe {
  fill: var(--ex-unlikely-soft);
}
.zone,
.tick {
  font-size: 9.5px;
  fill: var(--vp-c-text-3);
}
.grid {
  stroke: var(--vp-c-divider);
  stroke-width: 1;
  stroke-dasharray: 2 3;
}
.grid.base {
  stroke-dasharray: none;
}
.curve {
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-width: 2;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.curve.far {
  stroke: var(--vp-c-text-3);
  stroke-width: 1.5;
  stroke-dasharray: 1 4;
}
.reach,
.cross {
  stroke: var(--vp-c-text-3);
  stroke-width: 1;
}
.reach {
  stroke-dasharray: 3 3;
}
.dot {
  fill: var(--vp-c-brand-1);
  stroke: var(--vp-c-bg);
  stroke-width: 2;
}
.dot.open {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-brand-1);
}
.dot.at {
  fill: var(--vp-c-text-1);
}
.read {
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
  fill: var(--vp-c-text-1);
}
figcaption {
  margin-top: 2px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--vp-c-text-3);
}
.key {
  margin-right: 10px;
  white-space: nowrap;
}
.key i {
  display: inline-block;
  width: 9px;
  height: 9px;
  margin-right: 3px;
  vertical-align: -1px;
  border-radius: 50%;
  box-sizing: border-box;
}
.k-dot {
  background: var(--vp-c-brand-1);
}
.k-open {
  border: 2px solid var(--vp-c-brand-1);
}
.key .k-probe {
  border-radius: 2px;
  background: var(--ex-unlikely-soft);
  border: 1px solid var(--vp-c-divider);
}
.key .k-far {
  width: 14px;
  height: 0;
  vertical-align: 3px;
  border-radius: 0;
  border-top: 2px dotted var(--vp-c-text-3);
}
.note {
  display: block;
}
.hint {
  font-size: 12px;
}
a {
  color: var(--vp-c-brand-1);
}
button:focus-visible,
input:focus-visible,
select:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
</style>
