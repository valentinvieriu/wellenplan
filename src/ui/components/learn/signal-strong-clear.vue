<script setup lang="ts">
// Strong is not clear: two pairs of real readings, cut from photographs of the
// radio's display, and beside each a drawn curve as tall as the first number
// and as clean as the second one. In both pairs the strengths are close and
// the clearness decides.
import { withBase } from "vitepress";
import LearnFigure from "./learn-figure.vue";

const SHOTS = "/receivers/ats-mini-berndt/";
const PAIRS = [
  {
    station: "17490 kHz, three minutes apart",
    readings: [
      {
        src: "screens/learn-17490.png",
        strength: 39,
        clearness: 7,
        says: "strong, words come and go",
      },
      {
        src: "screens/learn-17490-faded.png",
        strength: 31,
        clearness: 0,
        says: "still strong, no words",
      },
    ],
  },
  {
    station: "94.5 MHz (FM), two USB cables",
    readings: [
      {
        src: "screen-fm-94-5.png",
        strength: 28,
        clearness: 4,
        says: "stronger, barely a station",
      },
      {
        src: "screen-fm-94-5-cable2.png",
        strength: 26,
        clearness: 12,
        says: "weaker, and clearer",
      },
    ],
  },
] as const;

const W = 168;
const H = 92;
/** A tone plus noise with the reading's ratio; the height follows the strength. */
function curve(strength: number, clearness: number): string {
  let seed = strength * 100 + clearness;
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const noise = 10 ** (-clearness / 20);
  const scale = (0.5 * strength) / Math.hypot(1, noise);
  const points: string[] = [];
  for (let x = 0; x <= W; x++) {
    // Both parts have the same power at a ratio of 0 dB.
    const tone = Math.SQRT2 * Math.sin((x / W) * Math.PI * 9);
    const hash = noise * Math.sqrt(3) * (2 * random() - 1);
    points.push(`${x} ${(H / 2 - scale * (tone + hash)).toFixed(1)}`);
  }
  return `M${points.join("L")}`;
}
const pairs = PAIRS.map((p) => ({
  ...p,
  readings: p.readings.map((r) => ({
    ...r,
    text: `${r.strength}/${String(r.clearness).padStart(2, "0")}`,
    path: curve(r.strength, r.clearness),
  })),
}));
</script>

<template>
  <LearnFigure>
    <div class="pairs">
      <section v-for="p in pairs" :key="p.station">
        <p class="station">{{ p.station }}</p>
        <div v-for="r in p.readings" :key="r.text" class="reading">
          <div class="crop">
            <img :src="withBase(SHOTS + r.src)" :alt="`The display shows SIGNAL:${r.text}.`" />
          </div>
          <svg class="curve room" :viewBox="`0 0 ${W} ${H}`" aria-hidden="true">
            <path :d="r.path" />
          </svg>
          <p class="says"><strong>{{ r.text }}</strong> {{ r.says }}</p>
        </div>
      </section>
    </div>
    <template #caption>
      Real readings of one radio. The curves beside them are not the radio's plot. They are drawn to
      show the sound: a tone as tall as the first number, with as much hiss as the second one says.
    </template>
  </LearnFigure>
</template>

<style scoped>
.pairs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  gap: 20px 24px;
}
.station,
.says {
  margin: 0;
  font-size: 15px;
  line-height: 24px;
}
.station {
  margin-bottom: 6px;
  font-weight: 600;
}
.reading {
  display: grid;
  grid-template-columns: minmax(0, 160fr) minmax(0, 168fr);
  gap: 6px 4px;
}
.reading + .reading {
  margin-top: 14px;
}
/* The signal corner of the display, at twice its size: x 239 to 319, y 45 to 91. */
.crop {
  position: relative;
  overflow: hidden;
  aspect-ratio: 160 / 92;
  border-radius: 8px 2px 2px 8px;
  background: #000;
}
.crop img {
  position: absolute;
  top: calc(-45 / 46 * 100%);
  left: calc(-239 / 80 * 100%);
  width: 400%;
  max-width: none;
  height: auto;
  margin: 0;
  image-rendering: pixelated;
}
.curve {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 2px 8px 8px 2px;
}
.curve path {
  fill: none;
  stroke: var(--vp-c-text-1);
  stroke-width: 1.25;
  stroke-linejoin: round;
}
.says {
  grid-column: 1 / -1;
  color: var(--vp-c-text-2);
}
.says strong {
  margin-right: 4px;
  font-family: var(--mono);
  font-weight: 650;
  color: var(--vp-c-text-1);
}
</style>
