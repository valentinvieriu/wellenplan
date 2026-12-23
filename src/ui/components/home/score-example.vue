<script setup lang="ts">
// The worked example of docs/planner/how-we-calculate.md, computed by the model
// itself: one broadcast, scored at night and at noon. The inputs are fixed, so
// the server and the browser render the same numbers.
import { predictPath } from "../../../domain/propagation.ts";
import { reasonText } from "../../../domain/schedule.ts";
import { MOON, SUN } from "./glyphs.ts";

const TARGET = { key: "Eu", tags: ["Eu"] };
const LABELS = { lang: {}, country: {}, target: { Eu: "Europe" } };
const base = {
  khz: 6000,
  tx: { lat: 44.75, lon: 26.08 },
  rx: { lat: 48.137, lon: 11.576 },
  targetTags: [TARGET.key],
  // No live values: the model takes a solar flux of 100 and applies no Kp rule.
  conditions: { fetched: "", errors: [] },
};
const cases = [
  {
    id: "night",
    icon: MOON,
    when: "20:00 UTC",
    what: "The whole path is dark.",
    prediction: predictPath({ ...base, at: new Date(Date.UTC(2026, 10, 27, 20)) }),
  },
  {
    id: "day",
    icon: SUN,
    when: "12:00 UTC",
    what: "The whole path is in daylight.",
    prediction: predictPath({ ...base, at: new Date(Date.UTC(2026, 10, 27, 12)) }),
  },
];
const km = Math.round(cases[0].prediction.distanceKm ?? 0).toLocaleString("en-US");
const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");
</script>

<template>
  <figure class="example">
    <div class="frame">
      <header>
        <p class="station">Radio Romania International on 6,000 kHz</p>
        <p class="path">Tiganesti to Munich, {{ km }} km, aimed at Europe. 27 November 2026.</p>
      </header>

      <div class="cases">
        <section v-for="c in cases" :key="c.id" class="case" :class="c.id">
          <p class="when">
            <svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path :d="c.icon" /></svg>
            {{ c.when }}
          </p>
          <p class="what">{{ c.what }}</p>
          <ul>
            <li>
              <b>50</b>
              <span>Every score starts here.</span>
            </li>
            <li
              v-for="(reason, i) in c.prediction.reasons"
              :key="i"
              :class="{ pos: reason.effect > 0, neg: reason.effect < 0 }"
            >
              <b>{{ signed(reason.effect) }}</b>
              <span>{{ reasonText(reason, TARGET, LABELS) }}</span>
            </li>
          </ul>
          <p class="total">
            <b>{{ c.prediction.score }}</b>
            <span class="level" :class="c.prediction.level">{{ c.prediction.level }}</span>
          </p>
        </section>
      </div>

      <div class="scale" aria-hidden="true">
        <div class="track">
          <span class="seg unlikely" style="--w: 40">unlikely</span>
          <span class="seg possible" style="--w: 25">possible</span>
          <span class="seg likely" style="--w: 35">likely</span>
          <span
            v-for="c in cases"
            :key="c.id"
            class="pin"
            :style="{ '--at': c.prediction.score }"
            >{{ c.prediction.score }}</span
          >
        </div>
        <div class="ticks">
          <span style="--at: 0">0</span>
          <span style="--at: 40">40</span>
          <span style="--at: 65">65</span>
          <span style="--at: 100">100</span>
        </div>
      </div>
    </div>

    <figcaption>
      Computed by the model for this page. The noon case is a what-if: this broadcast is not on air
      then.
    </figcaption>
  </figure>
</template>

<style scoped>
.example {
  --mono: var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  margin: 0;
}
.frame {
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}
header {
  padding: 14px 20px;
  border-bottom: 1px solid var(--vp-c-divider);
}
.station {
  font-size: 15px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.path {
  font-size: 13px;
  color: var(--vp-c-text-2);
}
.cases {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.case {
  display: flex;
  flex-direction: column;
  padding: 16px 20px 18px;
}
.case + .case {
  border-left: 1px solid var(--vp-c-divider);
}
.night {
  background: var(--ex-night-fill);
}
@media (max-width: 560px) {
  .cases {
    grid-template-columns: minmax(0, 1fr);
  }
  .case + .case {
    border-top: 1px solid var(--vp-c-divider);
    border-left: 0;
  }
}
.when {
  display: flex;
  gap: 7px;
  align-items: center;
  font: 600 14px/1.4 var(--mono);
  color: var(--vp-c-text-1);
}
.icon {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: var(--vp-c-text-2);
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.what {
  margin-top: 2px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
/* The rows read like the reasons in the Planner's detail drawer. */
ul {
  flex: 1;
  display: grid;
  align-content: start;
  gap: 6px;
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
  font-size: 13px;
  line-height: 1.45;
  color: var(--vp-c-text-2);
}
li,
.total {
  display: grid;
  grid-template-columns: 30px minmax(0, 1fr);
  gap: 10px;
}
b {
  font: 600 13px/1.45 var(--mono);
  font-variant-numeric: tabular-nums;
  text-align: right;
  color: var(--vp-c-text-1);
}
.pos b {
  color: var(--ex-likely);
}
.neg b {
  color: var(--vp-c-danger-1, #dc2626);
}
.total {
  align-items: center;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--vp-c-divider);
}
.total b {
  font-size: 18px;
  line-height: 1.2;
}
.level {
  justify-self: start;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  line-height: 20px;
  text-transform: capitalize;
  color: var(--vp-c-bg);
}
.level.likely {
  background: var(--ex-likely);
}
.level.possible {
  background: var(--ex-possible);
}
.level.unlikely {
  background: var(--ex-unlikely);
}

.scale {
  padding: 40px 20px 12px;
  border-top: 1px solid var(--vp-c-divider);
  font: 500 11.5px/1 var(--mono);
}
.track {
  position: relative;
  display: flex;
  gap: 2px;
  height: 22px;
}
.seg {
  flex: var(--w) 0 0;
  display: grid;
  place-items: center;
  min-width: 0;
  border-radius: 3px;
  color: var(--vp-c-text-2);
}
.seg.unlikely {
  background: var(--ex-unlikely-soft);
}
.seg.possible {
  background: var(--ex-possible-soft);
}
.seg.likely {
  background: var(--ex-likely-soft);
}
.pin {
  position: absolute;
  left: calc(var(--at) * 1%);
  bottom: 100%;
  transform: translateX(-50%);
  margin-bottom: 7px;
  padding: 3px 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  background: var(--vp-c-bg);
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.pin::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 100%;
  width: 1px;
  height: 7px;
  margin-top: 1px;
  background: var(--vp-c-text-2);
}
.ticks {
  position: relative;
  height: 18px;
  color: var(--vp-c-text-3);
}
.ticks span {
  position: absolute;
  top: 6px;
  left: calc(var(--at) * 1%);
  transform: translateX(-50%);
}
.ticks span:first-child {
  transform: none;
}
.ticks span:last-child {
  transform: translateX(-100%);
}
figcaption {
  margin-top: 10px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--vp-c-text-3);
}
</style>
