<script setup lang="ts">
// What a mode does to the wave: the same short sound (two bursts with a pause)
// sent in AM, FM, USB and LSB. Three pictures below each other: the sound, the
// wave, and the room it takes on the dial. Everything is computed in
// ../../modulation.ts; the dial is to scale, the carrier is far too slow.
import { computed, ref } from "vue";
import {
  AM_SIDEBAND,
  curvePath,
  SSB_SIDEBAND,
  sidebandPath,
  sound,
  wave,
  type Mode,
} from "../../modulation.ts";
import Segmented from "../scene/segmented.vue";
import LearnFigure from "./learn-figure.vue";

const MODES: readonly { value: Mode; label: string }[] = [
  { value: "AM", label: "AM" },
  { value: "FM", label: "FM" },
  { value: "USB", label: "USB" },
  { value: "LSB", label: "LSB" },
];
const WORDS: Record<Mode, { answer: string; wave: string; room: string }> = {
  AM: {
    answer: "a steady wave gets stronger and weaker with the sound.",
    wave: "goes on in the pause",
    room: "9 kHz: the same sound on both sides of a carrier",
  },
  FM: {
    answer: "the wave keeps its strength and swings faster and slower with the sound.",
    wave: "goes on in the pause",
    room: "200 kHz: more than 14 times the width of this picture",
  },
  USB: {
    answer: "only the upper half of an AM signal, without the carrier.",
    wave: "nothing in the pause",
    room: "3 kHz, above the number on your dial",
  },
  LSB: {
    answer: "only the lower half of an AM signal, without the carrier.",
    wave: "nothing in the pause",
    room: "3 kHz, below the number on your dial",
  },
};

const mode = ref<Mode>("AM");
const words = computed(() => WORDS[mode.value]);

const W = 460;
const soundPath = curvePath(sound, { width: W, at: 25, height: 23, points: 230 });
const wavePath = computed(() =>
  curvePath((t) => wave(mode.value, t), { width: W, at: 40, height: 37, points: 900 }),
);
/** In AM the sound can be seen as the outline of the wave. */
const outline = curvePath((t) => 0.5 + 0.5 * sound(t), {
  width: W,
  at: 40,
  height: 37,
  points: 230,
});

/** The dial: 14 kHz, the tuned frequency in the middle. */
const BASE = 84;
const x = (khz: number) => W / 2 + (khz * W) / 14;
const side = (s: 1 | -1, reach: number) =>
  sidebandPath({ carrier: 0, side: s, reach, x, base: BASE, height: 52 });
const humps = computed(() => {
  if (mode.value === "AM") return [side(-1, AM_SIDEBAND), side(1, AM_SIDEBAND)];
  if (mode.value === "USB") return [side(1, SSB_SIDEBAND)];
  if (mode.value === "LSB") return [side(-1, SSB_SIDEBAND)];
  return [];
});
const span = computed(() => {
  if (mode.value === "AM") return [-AM_SIDEBAND, AM_SIDEBAND];
  return mode.value === "USB" ? [0, SSB_SIDEBAND] : [-SSB_SIDEBAND, 0];
});
const ticks = Array.from({ length: 15 }, (_, i) => i - 7);
</script>

<template>
  <LearnFigure
    stacked
    stage="room"
    caption="The dial is to scale, 14 kHz wide. The wave is not: a real one swings thousands of times while the sound swings once."
  >
    <template #answer>
      <p class="answer"><strong>{{ mode }}:</strong> {{ words.answer }}</p>
    </template>
    <template #switch>
      <Segmented v-model="mode" :options="MODES" label="Mode" />
    </template>

    <div class="rows">
      <p>The sound <span>with a pause in the middle</span></p>
      <svg :viewBox="`0 0 ${W} 50`" aria-hidden="true">
        <path class="line" :d="soundPath" />
      </svg>

      <p>The wave on the air <span>{{ words.wave }}</span></p>
      <svg :viewBox="`0 0 ${W} 80`" aria-hidden="true">
        <path class="wave" :d="wavePath" />
        <path v-if="mode === 'AM'" class="line outline" :d="outline" />
      </svg>

      <p>Its place on the dial <span>{{ words.room }}</span></p>
      <svg :viewBox="`0 0 ${W} 112`" aria-hidden="true">
        <template v-if="mode === 'FM'">
          <rect class="hump" x="0" y="40" :width="W" :height="BASE - 40" />
          <path class="line" d="M42 24H8M15 17L8 24L15 31M418 24H452M445 17L452 24L445 31" />
        </template>
        <path v-for="d in humps" :key="d" class="hump" :d="d" />
        <path v-if="mode === 'AM'" class="carrier" :d="`M${x(0)} ${BASE}V12`" />
        <path v-else-if="mode !== 'FM'" class="line missing" :d="`M${x(0)} ${BASE - 2}V14`" />
        <text v-if="mode === 'AM'" class="label" :x="x(0) + 9" y="21">carrier</text>
        <text
          v-else-if="mode !== 'FM'"
          class="label"
          :x="x(0) + (mode === 'USB' ? -9 : 9)"
          y="24"
          :text-anchor="mode === 'USB' ? 'end' : 'start'"
        >
          no carrier
        </text>
        <path class="line" :d="`M0 ${BASE}H${W}`" />
        <path
          v-for="t in ticks"
          :key="t"
          class="line tick"
          :d="`M${x(t)} ${BASE}v${t % 5 ? 5 : 9}`"
        />
        <path class="pointer" :d="`M${x(0)} ${BASE + 3}l7 13h-14Z`" />
        <path
          v-if="mode !== 'FM'"
          class="line span"
          :d="`M${x(span[0])} 106H${x(span[1])}M${x(span[0])} 101v10M${x(span[1])} 101v10`"
        />
      </svg>
    </div>
  </LearnFigure>
</template>

<style scoped>
.rows {
  display: grid;
  grid-template-columns: 148px minmax(0, 1fr);
  gap: 18px 20px;
  align-items: center;
  padding: 20px;
}
.rows p {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}
.rows span {
  display: block;
  font-size: 13px;
  font-weight: 400;
  line-height: 18px;
  color: var(--vp-c-text-2);
}
.rows svg {
  display: block;
  width: 100%;
  height: auto;
}
.wave {
  fill: none;
  stroke: var(--ex-likely);
  stroke-width: 1.5;
  stroke-linejoin: round;
}
.outline {
  stroke-width: 1.75;
}
.hump {
  fill: var(--ex-likely);
}
.carrier {
  fill: none;
  stroke: var(--vp-c-text-1);
  stroke-width: 3;
  stroke-linecap: round;
}
.missing {
  stroke-dasharray: 3 5;
}
.tick {
  stroke-width: 1.25;
}
.span {
  stroke: var(--vp-c-text-2);
}
.pointer {
  fill: var(--ex-cursor);
}
@media (max-width: 639px) {
  .rows {
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    padding: 16px;
  }
  .rows p:not(:first-child) {
    margin-top: 12px;
  }
  .rows span {
    display: inline;
    margin-left: 4px;
  }
  .label {
    font-size: 18px !important;
  }
  .answer {
    min-height: 2.9em;
  }
}
@media (max-width: 379px) {
  .answer {
    min-height: 4.35em;
  }
}
</style>
