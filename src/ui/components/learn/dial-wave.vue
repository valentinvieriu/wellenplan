<script setup lang="ts">
// One wave drawn to scale in a street: it always fills half of the picture, and
// the things beside it grow or shrink instead, from the rod of a radio to a
// television tower. So a frequency becomes a length you can see.
import { computed } from "vue";
import { lengthText } from "../../spectrum.ts";

const props = defineProps<{ metres: number; narrow?: boolean }>();

const width = props.narrow ? 342 : 672;
const ground = props.narrow ? 180 : 246;
const height = ground + (props.narrow ? 30 : 36);
/** The first crest, and one wave from there on. */
const x0 = props.narrow ? 22 : 44;
const wave = props.narrow ? 168 : 330;
const swing = props.narrow ? 32 : 42;
const mid = props.narrow ? 72 : 82;
/** Units per metre. */
const scale = computed(() => wave / props.metres);

/** Middle, half its width and height, in metres. Typical sizes; paths are in metres too. */
const THINGS = [
  {
    says: "a car, 4.5 m",
    at: 7.8,
    half: 2.25,
    tall: 1.5,
    d: "M-2.25 .3V.8Q-2.2 .95 -1.6 1L-.9 1.5H.8L1.5 1L2.1 .85Q2.25 .8 2.25 .6V.3Z",
    more: "M-1.75 .3A.33 .33 0 0 1 -1.09 .3A.33 .33 0 0 1 -1.75 .3M1 .3A.33 .33 0 0 1 1.66 .3A.33 .33 0 0 1 1 .3",
  },
  {
    says: "a house, 9 m",
    at: 20,
    half: 5.6,
    tall: 9,
    d: "M-5 0V5.6H-5.6L0 9L5.6 5.6H5V0Z",
    more: "M-.6 0V2.1H.6V0M-3.6 3.4H-2.4V4.6H-3.6ZM2.4 3.4H3.6V4.6H2.4ZM-3.6 .9H-2.4V2.1H-3.6ZM2.4 .9H3.6V2.1H2.4Z",
  },
  {
    says: "a church, 24 m",
    at: 54,
    half: 12,
    tall: 24,
    d: "M-12 0V14H-12.4L-9 24L-5.6 14H-6V9H-6.4L12 9L10 0Z",
    more: "M-6 9V0M-10 11H-8M2 0V4M-2 0V4M6 0V4",
  },
  {
    says: "a high-rise, 100 m",
    at: 172,
    half: 15,
    tall: 100,
    d: "M-15 0V100H15V0Z",
    more: "M-8 84H8M-8 68H8M-8 52H8M-8 36H8M-8 20H8",
  },
  {
    says: "a TV tower, 290 m",
    at: 520,
    half: 16,
    tall: 290,
    d: "M-7 0L-3 180H-13V205H13V180H3L7 0ZM-1.5 205V290H1.5V205Z",
    more: "",
  },
] as const;

/** A thing is in the picture when all of it fits and it is more than a speck. */
const things = computed(() =>
  THINGS.map((t) => {
    const x = x0 + t.at * scale.value;
    const tall = t.tall * scale.value;
    return {
      ...t,
      x,
      tall,
      shown: tall > 4 && tall < ground - 34 && x + t.half * scale.value < width - 6,
      line: Math.min(1.75, Math.max(0.6, tall / 26)),
    };
  }),
);
const you = computed(() => x0 + 0.95 * scale.value);

/** Names under the largest thing, you, and the rest; one that would touch another is left out. */
const names = computed(() => {
  const taken: [number, number][] = [];
  const out: { x: number; says: string }[] = [];
  const all: { x: number; says: string; tall: number }[] = things.value
    .filter((t) => t.shown)
    .toReversed();
  const says = scale.value > 45 ? "you, 1.75 m, with a rod of 50 cm" : "you, 1.75 m";
  all.splice(1, 0, { x: you.value, says, tall: 1.75 * scale.value });
  for (const t of all) {
    if (t.tall < 10) continue;
    const half = t.says.length * 3.5;
    const x = Math.min(width - half - 6, Math.max(half + 6, t.x));
    if (taken.some(([a, b]) => x + half > a - 10 && x - half < b + 10)) continue;
    taken.push([x - half, x + half]);
    out.push({ x, says: t.says });
  }
  return out;
});

/** The curve from crest to crest, and its faint neighbours on both sides. */
function curve(from: number, to: number) {
  let d = "";
  for (let x = from; x <= to; x += 3) {
    const y = mid - swing * Math.cos(((x - x0) / wave) * 2 * Math.PI);
    d += `${d ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}
const one = curve(x0, x0 + wave + 0.1);
const before = curve(-2, x0 + 1);
const after = curve(x0 + wave, width + 3);
const top = mid - swing;
const rule = top - 14;
const ruler = `M${x0} ${rule - 6}V${top - 4}M${x0 + wave} ${rule - 6}V${top - 4}M${x0} ${rule}H${x0 + wave}`;
</script>

<template>
  <svg :viewBox="`0 0 ${width} ${height}`" aria-hidden="true">
    <path class="earth" :d="`M-2 ${ground}H${width + 2}V${height + 2}H-2Z`" />

    <g
      v-for="t in things"
      :key="t.says"
      class="thing-here"
      :class="{ away: !t.shown }"
      :transform="`translate(${t.x} ${ground}) scale(${scale} ${-scale})`"
      :style="{ '--line': t.line }"
    >
      <path class="solid" :d="t.d" />
      <path v-if="t.tall > 26" class="detail" :d="t.more" />
    </g>

    <g :transform="`translate(${you} ${ground}) scale(${scale} ${-scale})`">
      <circle class="ink" cx="0" cy="1.62" r="0.13" />
      <path class="limb leg" d="M-.08 .08L-.06 .8M.08 .08L.06 .8" />
      <path class="limb body" d="M0 .88V1.28" />
      <path class="limb arm" d="M-.15 1.32L-.2 .85M.14 1.32L.2 1.04L.4 1.12" />
      <path class="limb rod" d="M.5 1.16V1.66" />
      <rect class="set-body" x="0.38" y="1.08" width="0.2" height="0.12" rx="0.02" />
    </g>

    <path class="wave faint" :d="before" />
    <path class="wave faint" :d="after" />
    <path class="wave" :d="one" />
    <path class="ruler" :d="ruler" />
    <text class="length" :x="x0 + wave / 2" :y="rule + 5" text-anchor="middle">
      one wave, {{ lengthText(metres) }}
    </text>

    <text
      v-for="n in names"
      :key="n.says"
      class="word"
      :x="n.x"
      :y="ground + 20"
      text-anchor="middle"
    >
      {{ n.says }}
    </text>
  </svg>
</template>

<style scoped>
.wave {
  fill: none;
  stroke: var(--likely);
  stroke-width: 3.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.wave.faint {
  stroke-width: 2;
  opacity: 0.35;
}
.ruler {
  fill: none;
  stroke: var(--sky-ink);
  stroke-width: 1.5;
}
/* The length stands on its line: a halo in the sky's colour opens a gap. */
.length {
  font-size: 15px;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  fill: var(--sky-ink);
  stroke: var(--sky-top);
  stroke-width: 10px;
  paint-order: stroke;
}
.word {
  font-size: 13px;
  fill: var(--sky-ink-2);
}
@media (min-width: 520px) and (max-width: 639px) {
  .word {
    font-size: 15px;
  }
}
.solid,
.detail {
  fill: var(--sky-low);
  stroke: var(--sky-ink);
  stroke-width: var(--line);
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}
.detail {
  fill: none;
  stroke-linecap: round;
}
.thing-here {
  transition: opacity 0.25s;
}
.away {
  opacity: 0;
}
.ink {
  fill: var(--sky-ink);
}
.limb {
  fill: none;
  stroke: var(--sky-ink);
  stroke-linecap: round;
  stroke-linejoin: round;
}
.leg {
  stroke-width: 0.13;
}
.body {
  stroke-width: 0.32;
}
.arm {
  stroke-width: 0.09;
}
.rod {
  stroke: var(--set, #0f766e);
  stroke-width: 2px;
  vector-effect: non-scaling-stroke;
}
@media (prefers-reduced-motion: reduce) {
  .thing-here {
    transition: none;
  }
}
</style>
