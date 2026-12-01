<script setup lang="ts">
// Why low bands work at night and high bands by day: two side views of the
// ionosphere, after the drawing in the guide (radio-basics-daynight.svg).
// Drawn in the Planner's colours: green arrives, grey is lost, night is the
// shaded half. Everything that differs between the two views is data, so the
// template has no branches.
import { MOON, SUN } from "./glyphs.ts";

const scenes = [
  {
    id: "day",
    title: "Day",
    icon: SUN,
    f2: "F2 layer: dense",
    d: "D: absorbs",
    // 49 m ends in the D layer; 19 m bounces off the F2 layer.
    lost: {
      label: "49 m absorbed",
      ray: "M70 200 L190 143",
      end: "M186.9 136.7 L193.1 149.3",
      x: 178,
      y: 182,
    },
    arrives: "19 m arrives",
    caption:
      "The low bands are absorbed on the way up. The high bands get through and bounce back.",
    alt: "Side view by day. A 49 metre signal is absorbed in the D layer. A 19 metre signal passes it, bounces off the dense F2 layer and reaches the listener.",
  },
  {
    id: "night",
    title: "Night",
    icon: MOON,
    f2: "F2 layer: thin",
    d: "D: gone",
    // 19 m passes through the thin layer; 49 m bounces off it.
    lost: {
      label: "19 m escapes",
      ray: "M70 200 L149.2 10",
      end: "M142 15.5 L150 8 L150.4 19",
      x: 162,
      y: 20,
    },
    arrives: "49 m arrives",
    caption:
      "The D layer is gone, so the low bands bounce back. The high bands pass through the thin F2 layer.",
    alt: "Side view at night. The D layer is gone. A 49 metre signal bounces off the F2 layer and reaches the listener. A 19 metre signal passes through the thin layer and escapes.",
  },
] as const;
</script>

<template>
  <figure class="daynight">
    <div class="frame">
      <section v-for="s in scenes" :key="s.id" class="scene" :class="s.id">
        <p class="when">
          <svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path :d="s.icon" /></svg>
          {{ s.title }}
        </p>
        <svg class="view" viewBox="0 0 520 256" role="img" :aria-label="s.alt">
          <!-- F2 layer: dense by day, thin at night -->
          <rect class="f2" x="0.5" y="30" width="519" height="22" rx="3" />
          <text class="layer" x="508" y="45" text-anchor="end">{{ s.f2 }}</text>

          <!-- D layer: there by day only -->
          <rect class="d" x="0.5" y="136" width="519" height="14" rx="3" />
          <text class="layer" x="508" y="147" text-anchor="end">{{ s.d }}</text>

          <!-- the band that is lost, then the band that arrives -->
          <path class="ray lost" :d="s.lost.ray" />
          <path class="end" :d="s.lost.end" />
          <text class="band lost-text" :x="s.lost.x" :y="s.lost.y">{{ s.lost.label }}</text>
          <path class="ray arrives" d="M70 200 L262 52 L457 190" />
          <text class="band" x="342" y="104">{{ s.arrives }}</text>

          <!-- ground, transmitter, listener -->
          <path class="ground" d="M0 222.5 H520" />
          <path class="glyph" d="M70 222 V200" />
          <path class="glyph" d="M63.6 193.6 A9 9 0 0 0 63.6 206.4" />
          <path class="glyph" d="M76.4 193.6 A9 9 0 0 1 76.4 206.4" />
          <circle class="dot" cx="70" cy="200" r="3" />
          <rect class="glyph box" x="434" y="204" width="32" height="18" rx="3.5" />
          <path class="glyph" d="M439 204 L457 190" />
          <circle class="glyph" cx="443.5" cy="213" r="3.4" />
          <path class="glyph" d="M452 210.5 H460 M452 215.5 H460" />
          <text class="foot" x="70" y="246" text-anchor="middle">transmitter</text>
          <text class="foot" x="450" y="246" text-anchor="middle">you</text>
        </svg>
        <p class="says">{{ s.caption }}</p>
      </section>
    </div>
    <figcaption>
      Two side views of the path from a transmitter to you. Heights are not to scale. Illustration.
    </figcaption>
  </figure>
</template>

<style scoped>
.daynight {
  margin: 0;
}
.frame {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}
.scene {
  padding: 18px 22px 20px;
}
.scene + .scene {
  border-left: 1px solid var(--vp-c-divider);
}
.night {
  background: var(--ex-night-fill);
}
@media (max-width: 900px) {
  .frame {
    grid-template-columns: minmax(0, 1fr);
  }
  .scene + .scene {
    border-top: 1px solid var(--vp-c-divider);
    border-left: 0;
  }
}

.when {
  display: flex;
  gap: 7px;
  align-items: center;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--vp-c-text-2);
}
.icon {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.view {
  display: block;
  width: 100%;
  max-width: 560px;
  height: auto;
  margin: 10px auto 0;
  overflow: visible;
  font-family: var(--vp-font-family-base);
  font-size: 14px;
}
.says {
  margin-top: 12px;
  font-size: 14.5px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}
figcaption {
  margin-top: 10px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--vp-c-text-3);
}

/* The layers are neutral: only the two signals carry colour. */
.f2,
.d {
  fill: var(--vp-c-text-3);
  stroke: var(--vp-c-text-3);
  stroke-opacity: 0;
}
.day .f2 {
  fill-opacity: 0.2;
}
.day .d {
  fill-opacity: 0.34;
}
.night .f2 {
  fill-opacity: 0.07;
  stroke-opacity: 0.7;
  stroke-dasharray: 3 4;
}
.night .d {
  fill-opacity: 0;
  stroke-opacity: 0.7;
  stroke-dasharray: 3 4;
}
.layer {
  fill: var(--vp-c-text-2);
}
.ray {
  fill: none;
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.arrives {
  stroke: var(--ex-likely);
}
.lost {
  stroke: var(--ex-unlikely);
  stroke-dasharray: 0.1 6;
}
.end {
  fill: none;
  stroke: var(--ex-unlikely);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.band {
  font-weight: 600;
  fill: var(--vp-c-text-1);
}
.lost-text {
  font-weight: 500;
  fill: var(--vp-c-text-2);
}
.ground {
  fill: none;
  stroke: var(--vp-c-text-3);
  stroke-opacity: 0.6;
}
.glyph {
  fill: none;
  stroke: var(--vp-c-text-1);
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.box {
  fill: var(--vp-c-bg);
}
.dot {
  fill: var(--vp-c-text-1);
}
.foot {
  font-size: 0.93em;
  fill: var(--vp-c-text-3);
}
/* On a phone the drawing is scaled down, so its text is set larger. */
@media (max-width: 560px) {
  .scene {
    padding: 16px 16px 18px;
  }
  .view {
    font-size: 20px;
  }
}
</style>
