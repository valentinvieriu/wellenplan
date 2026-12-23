<script setup lang="ts">
// Why a listed broadcast may not arrive: a low band by day and by night, a
// high band by day and by night, and the noise at home. The first two pair a
// day half with a night half; everything that differs is data.
import { useId } from "vue";
import RadioSet from "./radio-set.vue";
import TxMast from "./tx-mast.vue";

const id = useId();
const BOUNCE = "M24 113L68.5 50Q82 31 95.5 50L133 107";
const ABSORBED = "M24 113L74 79";
const ESCAPES = "M24 113L82 8";
const BANDS = [
  {
    id: "low",
    title: "49 m is an evening band",
    text: "Below about 10 MHz the D layer absorbs much of the signal while the sun is up. After sunset it fades, and the low bands come alive.",
    alt: "Two side views. By day a 49 metre signal fades out in the D layer. At night the D layer is gone, and the signal bounces off the F2 layer to the radio.",
    halves: [
      { phase: "day", ray: ABSORBED, fate: "absorbed", says: "49 m at noon" },
      { phase: "night", ray: BOUNCE, fate: "likely", says: "49 m at night" },
    ],
  },
  {
    id: "high",
    title: "19 m needs daylight",
    text: "The F2 layer sends signals back. By day it is dense enough for the high bands. At night it thins out, and they pass through into space.",
    alt: "Two side views. By day a 19 metre signal bounces off the dense F2 layer to the radio. At night it passes through the thin layer and escapes.",
    halves: [
      { phase: "day", ray: BOUNCE, fate: "likely", says: "19 m at noon" },
      { phase: "night", ray: ESCAPES, fate: "escapes", says: "19 m at night" },
    ],
  },
] as const;
</script>

<template>
  <ul class="why">
    <li v-for="b in BANDS" :key="b.id">
      <div class="panel" role="img" :aria-label="b.alt">
        <div v-for="h in b.halves" :key="h.phase" class="half sky" :class="h.phase">
          <svg viewBox="0 0 168 168" aria-hidden="true">
            <defs>
              <linearGradient
                :id="`${id}-${b.id}`"
                gradientUnits="userSpaceOnUse"
                x1="24"
                y1="113"
                x2="74"
                y2="79"
              >
                <stop offset="0.45" stop-color="var(--lost)" />
                <stop offset="1" stop-color="var(--lost)" stop-opacity="0" />
              </linearGradient>
            </defs>
            <g v-if="h.phase === 'night'">
              <circle class="star" cx="22" cy="16" r="1" />
              <circle class="star" cx="118" cy="12" r="0.8" />
              <circle class="star" cx="150" cy="70" r="0.8" />
              <circle class="star" cx="44" cy="66" r="0.7" />
            </g>
            <path class="layer-f2" :class="h.phase" d="M-2 38Q84 20 170 38V56Q84 38 -2 56Z" />
            <path class="layer-d" :class="h.phase" d="M-2 91Q84 73 170 91V103Q84 85 -2 103Z" />
            <path
              class="ray"
              :class="h.fate"
              :d="h.ray"
              :style="h.fate === 'absorbed' ? { stroke: `url(#${id}-${b.id})` } : undefined"
            />
            <path v-if="h.fate === 'escapes'" class="ray escapes" d="M74.5 14L82 8L82.5 17.5" />
            <path class="earth" d="M-4 141Q84 131 172 141V172H-4Z" />
            <TxMast :x="24" :y="138" :scale="1" />
            <RadioSet :x="142" :y="138.5" :scale="1.12" />
            <text class="layer" x="162" y="52" text-anchor="end">F2</text>
            <text v-if="h.phase === 'day'" class="layer" x="162" y="99" text-anchor="end">D</text>
            <text class="when" x="84" y="160" text-anchor="middle">{{ h.says }}</text>
          </svg>
        </div>
      </div>
      <h3>{{ b.title }}</h3>
      <p class="small">{{ b.text }}</p>
    </li>

    <li class="home-noise">
      <div class="panel room">
        <svg
          viewBox="0 0 336 168"
          role="img"
          aria-label="A radio on a table at home. A thunderstorm outside the window, a USB charger and an LED lamp all send noise towards it."
        >
          <!-- the storm outside -->
          <defs>
            <linearGradient :id="`${id}-storm`" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="var(--night-top)" />
              <stop offset="1" stop-color="var(--night-low)" />
            </linearGradient>
          </defs>
          <rect :fill="`url(#${id}-storm)`" x="22" y="20" width="86" height="84" rx="3" />
          <path
            class="cloud"
            d="M42 56a9 9 0 0 1 2-17.8a14 14 0 0 1 26-3a11 11 0 0 1 17 8.8a6.5 6.5 0 0 1-1 12Z"
          />
          <path class="bolt" d="M66 58L57 73H65L60 88L75 68H67L72 58Z" />
          <path class="frame" d="M22 20H108V104H22ZM65 20V104M16 104H114" />
          <!-- table, charger, lamp -->
          <path class="frame" d="M116 140H324M134 140V170M306 140V170" />
          <rect class="thing" x="214" y="122" width="22" height="18" rx="3" />
          <path class="frame" d="M214 133C202 133 206 126 194 126" />
          <path class="frame" d="M284 140H312M298 140L306 92L272 52" />
          <path class="lamp" d="M266 42L280 55L264 82L236 56Z" />
          <!-- noise -->
          <path class="noise" d="M120 74A22 22 0 0 1 120 100M129 68A32 32 0 0 1 129 106" />
          <path class="noise" d="M238 86A30 30 0 0 1 225 70M232 95A42 42 0 0 1 214 73" />
          <path class="noise" d="M218 115A10 10 0 0 1 232 115M213 108A18 18 0 0 1 237 108" />
          <RadioSet :x="168" :y="140" :scale="2" />
        </svg>
      </div>
      <div>
        <h3>And then there is your room</h3>
        <p class="small">
          A thunderstorm a few hundred kilometres away, an LED lamp, a USB charger. At home, noise
          is often the real limit.
        </p>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.why {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 36px 32px;
  margin: 36px 0 0;
  padding: 0;
  list-style: none;
}
/* Tablet: the two bands side by side, the room below with its text beside it. */
@media (max-width: 899px) {
  .why {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .home-noise {
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: subgrid;
    align-items: center;
  }
}
@media (max-width: 639px) {
  .why {
    grid-template-columns: minmax(0, 1fr);
  }
  .home-noise {
    display: block;
  }
}
.panel {
  display: flex;
  overflow: hidden;
  margin-bottom: 16px;
  border-radius: 10px;
}
.half {
  flex: 1 1 0;
}
.layer-f2.day {
  opacity: 0.6;
}
.layer-f2.night {
  opacity: 0.22;
}
.layer-d.day {
  opacity: 0.5;
}
.layer-d.night {
  opacity: 0;
}
.when {
  font-size: 12px;
  font-weight: 600;
  fill: var(--sky-ink);
}
.layer {
  font-size: 11px;
}

.room {
  background: var(--vp-c-bg-soft);
}
.room svg {
  display: block;
  width: 100%;
  height: auto;
}
.frame,
.noise {
  fill: none;
  stroke: var(--vp-c-text-1);
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.thing {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-text-1);
  stroke-width: 1.75;
}
.lamp {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-text-1);
  stroke-width: 1.75;
  stroke-linejoin: round;
}
.cloud {
  fill: #a9b6cf;
}
.bolt {
  fill: #facc15;
}
.noise {
  stroke: var(--dw-bad);
  stroke-width: 2;
}
</style>
