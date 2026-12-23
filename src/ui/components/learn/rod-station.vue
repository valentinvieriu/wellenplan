<script setup lang="ts">
// "Set the rod for the station you are on": pick a frequency and a rod, and see
// how much of the wave the rod covers (to scale), whether it stands or lies,
// what its other half is, and which directions it hears. The advice is the
// Planner's own (../../rod-setting.ts).
import { computed, ref } from "vue";
import { withBase } from "vitepress";
import { dialKhz, DIAL_MAX, dialPos, fmtFrequency, rodSetting } from "../../rod-setting.ts";
import Segmented from "../scene/segmented.vue";
import TxMast from "../scene/tx-mast.vue";
import LabSlider from "./lab-slider.vue";
import LearnFigure from "./learn-figure.vue";
import RodRadio from "./rod-radio.vue";

const STATIONS = [
  { value: 6070, label: "6070 kHz" },
  { value: 17490, label: "17490 kHz" },
  { value: 94500, label: "94.5 MHz" },
];
const RODS = [50, 76, 100].map((value) => ({ value, label: `${value} cm` }));
const MARKS = [
  { at: 0, label: "mediumwave" },
  { at: dialPos(6070), label: "49 m" },
  { at: dialPos(17490), label: "16 m" },
  { at: DIAL_MAX, label: "FM" },
];
/** Picture units per cm of rod: from the side, from above. */
const SIDE = 1.35;
const ABOVE = 0.75;

const khz = ref(17490);
const cm = ref(50);
const pos = computed({
  get: () => dialPos(khz.value),
  set: (p) => (khz.value = dialKhz(p)),
});
const set = computed(() => rodSetting(khz.value, cm.value));
const at = computed(() => fmtFrequency(khz.value));
const advice = computed(() => set.value.set.charAt(0).toLowerCase() + set.value.set.slice(1));
const pct = (v: number) => `${Number((v * 100).toFixed(2))}%`;
/** Middle of the rod, seen from above: what it hears is drawn around it. */
const middle = computed(() => (set.value.fm ? 160 - (cm.value * ABOVE) / 2 : 160));

/** One period of the wave over a width of 100. */
const WAVE = `M${Array.from(
  { length: 61 },
  (_, i) => `${((i * 100) / 60).toFixed(2)} ${(20 - 17 * Math.sin((i * Math.PI) / 30)).toFixed(2)}`,
).join("L")}`;
</script>

<template>
  <LearnFigure stage="room" stacked>
    <template #answer>
      <p class="answer">
        {{ at }}: <strong>{{ set.fm ? "flat" : "upright" }}, {{ advice }}</strong>
      </p>
    </template>
    <template #switch>
      <Segmented v-model="khz" :options="STATIONS" label="Station" />
    </template>

    <div class="length">
      <p class="head">One wave of {{ at }}: {{ set.wave }}</p>
      <svg class="wave" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
        <path :d="WAVE" />
      </svg>
      <div class="ruler" aria-hidden="true">
        <i class="mark" />
        <i class="rod" :style="{ width: pct(Math.min(set.share, 0.2)) }" />
        <i v-if="set.tryShorter" class="rod over" :style="{ width: pct(set.share - 0.2) }" />
      </div>
      <p class="under"><b>your rod</b><span>a fifth of the wave, {{ set.fifth }}</span></p>
      <p class="why">{{ set.why }}</p>
    </div>

    <div class="views">
      <div class="view side">
        <svg viewBox="0 0 400 236" aria-hidden="true">
          <g class="sky day window">
            <rect class="pane" x="30" y="20" width="124" height="98" />
            <path class="earth" d="M30 101Q92 95 154 101V118H30Z" />
            <TxMast v-if="set.fm" :x="92" :y="99" :scale="1.05" />
            <path v-else class="field" d="M92 36V84M86 43L92 35L98 43M86 77L92 85L98 77" />
            <path
              v-if="set.fm"
              class="field"
              d="M58 52H126M65 46L57 52L65 58M119 46L127 52L119 58"
            />
          </g>
          <path class="line" d="M30 20H154V118H30ZM24 118H160" />
          <path class="line" d="M112 180H380M128 180V226M364 180V226M14 226H386" />
          <path
            v-if="!set.fm"
            class="wire"
            d="M340 168H366Q388 168 388 188V212Q388 222 376 222H270"
          />
          <RodRadio
            :x="298"
            :y="179"
            :rod="cm * SIDE"
            :flat="set.fm"
            :solid="set.tryShorter ? set.fifthCm * SIDE : undefined"
          />
        </svg>
        <p>
          <b>{{ set.fm ? "Lay it flat." : "Stand it up." }}</b>
          {{
            set.fm
              ? "In Bavaria nearly all FM waves swing from side to side. Hold the radio the way you will listen."
              : "Near the ground these waves swing up and down. The other half is your hand, or a loose wire."
          }}
        </p>
      </div>
      <div class="view above">
        <svg viewBox="0 0 260 236" aria-hidden="true">
          <template v-if="set.fm">
            <circle class="hears" :cx="middle" cy="92" r="42" />
            <circle class="hears" :cx="middle" cy="176" r="42" />
            <path
              class="field"
              :d="`M${middle} 40V112M${middle - 6} 104L${middle} 112L${middle + 6} 104`"
            />
            <TxMast :x="middle" :y="34" :scale="1.05" />
          </template>
          <template v-else>
            <circle class="hears" cx="160" cy="134" r="72" />
            <path
              v-for="a in [0, 60, 120, 180, 240, 300]"
              :key="a"
              class="field"
              :transform="`rotate(${a} 160 134)`"
              d="M160 42V72M154 64L160 72L166 64"
            />
          </template>
          <rect class="thing" x="152" y="125" width="52" height="18" rx="4" />
          <path v-if="set.fm" class="rod-above" :d="`M160 134H${160 - cm * ABOVE}`" />
          <circle class="tip" cx="160" cy="134" r="4.5" />
        </svg>
        <p>
          <b>{{ set.fm ? "Side-on to the transmitter." : "Any direction." }}</b>
          {{
            set.fm
              ? "From above: it hears to both sides and almost nothing off its ends."
              : "From above: it hears all round, so there is no need to turn the radio."
          }}
        </p>
      </div>
    </div>

    <template #controls>
      <div class="choose">
        <LabSlider
          v-model="pos"
          label="Your station"
          :min="0"
          :max="DIAL_MAX"
          :text="at"
          :marks="MARKS"
        />
        <div class="rods">
          <span>Your rod</span>
          <Segmented v-model="cm" :options="RODS" label="Length of your rod" />
        </div>
      </div>
    </template>
    <template #caption>
      The ruler is to scale, the radio is not. The lengths follow the
      <a :href="withBase('/planner/how-we-calculate#antenna-size')">Planner's rules</a>, for a rod
      straight on the radio and no cable plugged in.
    </template>
  </LearnFigure>
</template>

<style scoped>
.length {
  padding: 18px 24px 0;
}
.length p,
.view p {
  margin: 0;
  font-size: 14px;
  line-height: 22px;
  color: var(--vp-c-text-2);
}
.length .head,
b {
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.wave {
  display: block;
  width: 100%;
  height: 44px;
  margin-top: 6px;
}
.wave path {
  fill: none;
  stroke: var(--ex-likely);
  stroke-width: 3;
  stroke-linecap: round;
  vector-effect: non-scaling-stroke;
}
/* One wave from end to end; the rod lies on it, at the same scale. */
.ruler {
  position: relative;
  display: flex;
  align-items: center;
  height: 18px;
  margin-top: 8px;
  border: solid var(--vp-c-text-1);
  border-width: 0 1.75px;
}
.ruler::before {
  content: "";
  position: absolute;
  right: 0;
  left: 0;
  border-top: 1.75px solid var(--vp-c-text-3);
}
.ruler i {
  position: relative;
  height: 8px;
}
.ruler .mark {
  position: absolute;
  left: 20%;
  height: 18px;
  border-left: 1.75px solid var(--vp-c-text-1);
}
.ruler .rod {
  min-width: 3px;
  background: var(--vp-c-brand-1);
}
.ruler .over {
  border: 1.75px dashed var(--vp-c-brand-1);
  background: var(--vp-c-bg-soft);
}
.length .under {
  position: relative;
  font-size: 13px;
}
.under b {
  color: var(--vp-c-brand-1);
}
.under span {
  position: absolute;
  left: 20%;
}
.length .why {
  min-height: 44px;
  margin-top: 8px;
}
.views {
  display: grid;
  grid-template-columns: minmax(0, 400fr) minmax(0, 260fr);
  gap: 0 20px;
  margin-top: 6px;
  padding: 0 24px 20px;
}
.view svg {
  display: block;
  width: 100%;
  height: auto;
}
.view p {
  margin-top: 8px;
}
.pane {
  fill: var(--sky-top);
}
.field {
  fill: none;
  stroke: var(--ex-likely);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.wire {
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-width: 2.5;
  stroke-linecap: round;
}
.hears {
  fill: var(--ex-likely-soft);
}
.rod-above {
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-width: 5;
  stroke-linecap: round;
}
.tip {
  fill: var(--vp-c-brand-1);
}
.above {
  --sky-ink: var(--vp-c-text-1);
}
.choose {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 12px 32px;
}
.rods > span {
  display: block;
  margin-bottom: 4px;
  font-size: 15px;
  font-weight: 500;
  line-height: 24px;
}
/* Room for the longest sentences, so that nothing moves with the station. */
@media (min-width: 520px) and (max-width: 639px) {
  .length .why {
    min-height: 66px;
  }
  .view p {
    min-height: 88px;
  }
}
@media (max-width: 519px) {
  .answer {
    min-height: 2.9em;
  }
  .side p {
    min-height: 66px;
  }
  .length {
    padding: 14px 16px 0;
  }
  .length .why {
    min-height: 88px;
  }
  .views {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    padding: 0 16px 16px;
  }
  .above {
    display: grid;
    grid-template-columns: 128px minmax(0, 1fr);
    gap: 14px;
    align-items: center;
  }
  .above p {
    margin-top: 0;
  }
  .above {
    min-height: 132px;
  }
  .choose {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
