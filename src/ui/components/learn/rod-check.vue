<script setup lang="ts">
// "Then check it on the radio": a change made and undone, on a plot in the look
// of the receiver's. The switch shows what it looks like when the change
// helped, when the station was only fading, and when only noise came in.
// Invented curves, labelled as examples.
import { computed, ref } from "vue";
import Segmented from "../scene/segmented.vue";
import LearnFigure from "./learn-figure.vue";

type Point = readonly [at: number, strength: number, snr: number];
interface Case {
  readonly label: string;
  readonly steps: readonly [string, string, string];
  readonly verdict: string;
  readonly why: string;
  /** Where the curves pass; `at` counts in steps, 0 to 3. */
  readonly points: readonly Point[];
}
const CASES = {
  helped: {
    label: "It helped",
    steps: ["On the table", "In your hand", "Back on the table"],
    verdict: "Keep it.",
    why: "The second number rises with the change and falls when you undo it.",
    points: [
      [0, 34, 8],
      [0.97, 34, 8],
      [1.05, 41, 15],
      [1.97, 41, 15],
      [2.05, 34, 8],
      [3, 34, 8],
    ],
  },
  fading: {
    label: "Only fading",
    steps: ["On the table", "In your hand", "Back on the table"],
    verdict: "That was not you.",
    why: "Both numbers swing all the time, whatever you do.",
    points: [
      [0, 41, 17],
      [0.5, 29, 6],
      [0.95, 40, 16],
      [1.2, 32, 9],
      [1.52, 43, 19],
      [2.02, 30, 7],
      [2.5, 42, 18],
      [2.85, 32, 9],
      [3, 35, 12],
    ],
  },
  noise: {
    label: "Only noise",
    steps: ["On battery", "Charger plugged in", "Unplugged again"],
    verdict: "Undo it.",
    why: "Only the first number rises. What came in was noise.",
    points: [
      [0, 34, 15],
      [0.97, 34, 15],
      [1.05, 42, 6],
      [1.97, 42, 6],
      [2.05, 34, 15],
      [3, 34, 15],
    ],
  },
} as const satisfies Record<string, Case>;
type Id = keyof typeof CASES;
const OPTIONS = (Object.keys(CASES) as Id[]).map((value) => ({ value, label: CASES[value].label }));

const id = ref<Id>("helped");
const now = computed<Case>(() => CASES[id.value]);

/** The value of one curve at a moment, eased between the points it passes. */
function valueAt(points: readonly Point[], at: number, which: 1 | 2): number {
  const i = Math.max(
    1,
    points.findIndex((p) => p[0] >= at),
  );
  const [a, b] = [points[i - 1]!, points[i]!];
  const t = (1 - Math.cos((Math.PI * (at - a[0])) / (b[0] - a[0]))) / 2;
  return a[which] + (b[which] - a[which]) * t;
}
/** A small, always equal unrest on top. */
const unrest = (i: number, which: number) =>
  Math.sin(i * 1.7 + which) * 0.7 + Math.sin(i * 0.61 + which * 2.1) * 0.9;

const STEPS = 180;
const curve = (which: 1 | 2) =>
  `M${Array.from({ length: STEPS + 1 }, (_, i) => {
    const value = valueAt(now.value.points, (i * 3) / STEPS, which) + unrest(i, which);
    return `${((i * 300) / STEPS).toFixed(1)} ${(60 - Math.max(0, value)).toFixed(1)}`;
  }).join("L")}`;
const two = (v: number) => String(Math.round(v)).padStart(2, "0");
const reads = computed(() =>
  now.value.steps.map((step, i) => ({
    step,
    strength: two(valueAt(now.value.points, i + 0.5, 1)),
    snr: two(valueAt(now.value.points, i + 0.5, 2)),
  })),
);
</script>

<template>
  <LearnFigure stage="display" stacked>
    <template #answer>
      <p class="answer"><strong>{{ now.verdict }}</strong> {{ now.why }}</p>
    </template>
    <template #switch>
      <Segmented v-model="id" :options="OPTIONS" label="What the plot shows" />
    </template>

    <ol class="reads">
      <li v-for="(r, i) in reads" :key="i">
        <span class="step">{{ r.step }}</span>
        <span class="signal"
          ><span class="word">SIGNAL:</span><b>{{ r.strength }}</b>/<b class="snr">{{
            r.snr
          }}</b></span
        >
      </li>
    </ol>
    <div class="plot">
      <svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">
        <path class="dots" d="M0 30H300" />
        <path class="dots low" d="M0 48H300" />
        <path class="change" d="M100 0V60M200 0V60" />
        <path class="strength" :d="curve(1)" />
        <path class="snr" :d="curve(2)" />
      </svg>
    </div>

    <template #caption>
      <span class="key"><i /> Strength, the first number</span>
      <span class="key"><i class="snr" /> Clearness (SNR), the second number</span>
      <span class="note">Drawn examples, about a minute for each step.</span>
    </template>
  </LearnFigure>
</template>

<style scoped>
.reads {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
}
.reads > li {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  margin: 0;
  padding: 14px 16px 12px;
}
.reads > li + li {
  border-left: 1px solid #4b5563;
}
.step {
  display: block;
  font-size: 13px;
  line-height: 20px;
  color: var(--display-dim);
}
.signal {
  font: 700 20px/28px var(--mono);
}
.word {
  font-size: 14px;
  font-weight: 500;
}
.signal b {
  font-weight: 700;
  color: var(--display-green);
}
.signal .snr {
  color: var(--display-yellow);
}
.plot {
  background: #06330d;
}
.plot svg {
  display: block;
  width: 100%;
  height: 168px;
}
.plot path {
  fill: none;
  stroke-width: 2;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}
.dots {
  stroke: #9ca3af;
  stroke-dasharray: 0.1 9;
  stroke-linecap: round;
}
.dots.low {
  stroke: var(--display-orange);
}
.plot .change {
  stroke: #fff;
  stroke-width: 1;
  stroke-opacity: 0.55;
}
.strength {
  stroke: var(--display-green);
}
.plot .snr {
  stroke: var(--display-yellow);
}
.key {
  margin-right: 20px;
  white-space: nowrap;
}
.note {
  display: block;
}
/* A piece of the plot, in its own colours: yellow on white would be too faint. */
.key i {
  display: inline-block;
  width: 24px;
  height: 14px;
  margin-right: 4px;
  vertical-align: -2px;
  border-radius: 3px;
  background: linear-gradient(#22e02b, #22e02b) center / 16px 2.5px no-repeat #06330d;
}
.key .snr {
  background-image: linear-gradient(#f5e611, #f5e611);
}
@media (max-width: 639px) {
  .answer {
    min-height: 2.9em;
  }
}
@media (max-width: 519px) {
  .reads > li {
    padding: 10px 6px 10px 10px;
  }
  .step {
    font-size: 12px;
    line-height: 16px;
  }
  .word {
    display: none;
  }
  .plot svg {
    height: 140px;
  }
  .key {
    display: block;
  }
}
</style>
