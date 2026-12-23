<script setup lang="ts">
// Why the tuning step matters: a stretch of Europe's mediumwave, once with
// step 9 and once with step 10. Every channel is a
// green line; a click on it is a full dot, a click beside it a ring.
import LearnFigure from "./learn-figure.vue";

const FROM = 540;
const TO = 630;
const grid = (step: number) =>
  Array.from({ length: (TO - FROM) / step + 1 }, (_, i) => FROM + i * step);
const CHANNELS = grid(9);
const ROWS = [9, 10].map((step) => {
  const clicks = grid(step).map((khz) => {
    const off = Math.min(...CHANNELS.map((c) => Math.abs(c - khz)));
    return { khz, off };
  });
  const hits = clicks.filter((c) => c.off === 0).length;
  return { step, clicks, hits };
});
const FORMS = [
  { id: "wide", width: 672, inset: 34, r: 7 },
  { id: "narrow", width: 342, inset: 18, r: 6 },
].map((f) => ({
  ...f,
  x: (khz: number) => f.inset + ((khz - FROM) / (TO - FROM)) * (f.width - 2 * f.inset),
}));
/** The two rows' heights in the picture: the channels' names stand between them. */
const Y = [54, 148];
</script>

<template>
  <LearnFigure stage="room">
    <svg
      v-for="f in FORMS"
      :key="f.id"
      :class="f.id"
      :viewBox="`0 0 ${f.width} 194`"
      role="img"
      aria-label="Mediumwave from 540 to 630 kHz with a channel every 9 kHz. With step 9 all eleven clicks land on a channel. With step 10 only the first and the last do, the others are 1 to 4 kHz off."
    >
      <g v-for="(row, i) in ROWS" :key="row.step">
        <text class="label strong" :x="f.x(FROM) - f.r" :y="Y[i] - 28">
          Step {{ row.step }} kHz
        </text>
        <text class="label" :x="f.width - f.inset + f.r" :y="Y[i] - 28" text-anchor="end">
          {{ row.hits }} of {{ row.clicks.length }} clicks on a channel
        </text>
        <path v-for="c in CHANNELS" :key="c" class="channel" :d="`M${f.x(c)} ${Y[i] - 16}v32`" />
        <text v-if="i" class="num" :x="f.x(FROM) - f.r" :y="Y[i] + 33">off by</text>
        <g v-for="c in row.clicks" :key="c.khz">
          <circle class="click" :class="{ off: c.off }" :cx="f.x(c.khz)" :cy="Y[i]" :r="f.r" />
          <text v-if="c.off" class="num" :x="f.x(c.khz)" :y="Y[i] + 33" text-anchor="middle">
            {{ c.off }}
          </text>
        </g>
      </g>
      <text
        v-for="c in CHANNELS"
        :key="c"
        class="num"
        :x="f.x(c)"
        :y="Y[0] + 33"
        text-anchor="middle"
      >
        {{ c }}
      </text>
    </svg>
    <template #caption>
      Mediumwave in Europe: the green lines are the channels, the dots are clicks of the knob. A
      ring is a click that lands beside a channel, off by the number of kHz below it.
    </template>
  </LearnFigure>
</template>

<style scoped>
.channel {
  fill: none;
  stroke: var(--ex-likely);
  stroke-width: 2;
  stroke-linecap: round;
}
.click {
  fill: var(--vp-c-brand-1);
  stroke: var(--vp-c-brand-1);
  stroke-width: 2;
}
.click.off {
  fill: var(--vp-c-bg-soft);
  stroke: var(--vp-c-text-2);
}
.num {
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  fill: var(--vp-c-text-2);
}
.learn-figure .narrow {
  display: none;
}
@media (min-width: 520px) and (max-width: 639px) {
  .wide .label {
    font-size: 15px;
  }
  .wide .num {
    font-size: 14px;
  }
}
.narrow .num {
  font-size: 12.5px;
}
@media (max-width: 519px) {
  .learn-figure .wide {
    display: none;
  }
  .learn-figure .narrow {
    display: block;
  }
}
</style>
