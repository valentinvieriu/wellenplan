<script setup lang="ts">
// Keep the evidence next to the points. The longer explanations are the
// predictor's own words, including for a model with extra reason codes.
import { computed } from "vue";
import { withBase } from "vitepress";
import type {
  Conditions,
  Prediction,
  Reason,
  RuntimeBroadcast,
  RuntimeSchedule,
} from "../../domain/types.ts";
import { lastHeardText, powerText, reasonText, statusText } from "../../domain/schedule.ts";
import type { Aim } from "../../domain/beam.ts";
import { MOON, SUN } from "./scene/glyphs.ts";
import { fmtLocal } from "../helpers.ts";

const props = defineProps<{
  prediction: Prediction;
  sampledAt: Date;
  broadcast?: RuntimeBroadcast;
  schedule: RuntimeSchedule;
  conditions: Conditions;
  aim?: Aim;
}>();

const wave = "M1 12h14M2 9Q8 -3 14 9M6 3h4";
const mast = "M5 15 8 6l3 9M6 12h4M5 3a4 4 0 0 0 0 6M11 3a4 4 0 0 1 0 6M8 5v1";
const clock = "M14.5 8a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM8 4v4l2.5 1.5";
const compass = "M14 2 10 11 2 14l4-9Z M6 5l4 6";
const flash = "M9 1 3 9h4l-1 6 7-9H9Z";
const info = "M14.5 8a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM8 7v4M8 4.5v.1";

function fact(r: Reason) {
  const { prediction: p, broadcast: b, aim } = props;
  const km =
    p.distanceKm === undefined ? "" : Math.round(p.distanceKm).toLocaleString("en") + " km";
  const limit = p.mufKhz && (p.mufKhz / 1000).toFixed(1) + " MHz";
  switch (r.code) {
    case "near-muf":
    case "below-muf":
    case "above-muf":
    case "skip-zone": {
      const label = {
        "below-muf": "Below path limit",
        "near-muf": "Near path limit",
        "above-muf": "Above path limit",
        "skip-zone": "Skip zone",
      }[r.code];
      return [wave, label, limit ? (r.code === "skip-zone" ? "Limit ≈ " : "≈ ") + limit : ""];
    }
    case "groundwave":
      return [wave, "Ground wave", km];
    case "night-skywave":
      return [MOON, "Night sky wave", km];
    case "day-absorption-mw":
      return [SUN, "Daylight loss", km];
    case "absorption":
      return [r.effect ? SUN : MOON, "Daylight loss", r.effect ? "Sunlit path" : "Mostly dark"];
    case "distance":
      return [compass, "Distance", km];
    case "space-weather":
      return [
        flash,
        "Geomagnetic field",
        props.conditions.kp === undefined ? "" : "Kp " + props.conditions.kp,
      ];
    case "thunderstorm":
      return [flash, "Local weather", "Static risk"];
    case "target-match":
    case "target-elsewhere":
      if (aim && aim.beam !== "all") {
        const name = { at: "In beam", beside: "Beam edge", away: "Off beam" }[aim.hits];
        return [compass, name, Math.round(Math.abs(aim.offDeg)) + "° off centre"];
      }
      return [compass, "Target area", r.effect > 0 ? "Near you" : "Elsewhere"];
    case "power": {
      const value = b && powerText(b, props.schedule);
      return [
        mast,
        "Power",
        b?.powerKw === undefined ? "Unknown" : (b.powerFromSite ? "Est. " : "") + value,
      ];
    }
    case "heard-recently":
      return [clock, "Last heard", lastHeardText(b?.lastHeard) ?? "Recent report"];
    case "irregular":
      return [clock, "Schedule", (b && statusText(b)) || "Unconfirmed"];
    case "site-unknown":
      return [mast, "Transmitter", "Site unknown"];
    default:
      return [info, r.text, ""];
  }
}
const rows = computed(() =>
  props.prediction.reasons
    .filter((r) => r.code !== "distance" || Math.round(r.effect) !== 0)
    .toSorted((a, b) => Math.abs(b.effect) - Math.abs(a.effect))
    .map((r) => {
      const [icon, label, value] = fact(r);
      const b = props.broadcast;
      const text = b ? reasonText(r, b.target, props.schedule.labels) : r.text;
      return { icon, label, value, text, points: Math.round(r.effect) };
    }),
);
const sum = computed(() => {
  const { baseScore, score, reasons } = props.prediction;
  if (baseScore === undefined) return "";
  const total = Math.round(reasons.reduce((s, r) => s + r.effect, baseScore));
  return total === Math.round(score)
    ? ""
    : `The total of ${total} is limited to ${Math.round(score)} on the 0–100 scale.`;
});
const signed = (n: number) => (n > 0 ? "+" + n : n < 0 ? "−" + -n : "0");
</script>

<template>
  <section class="factors">
    <h3>
      Reception factors
      <a :href="withBase('/planner/how-we-calculate#score-and-levels')">Scoring guide</a>
    </h3>
    <ul class="facts">
      <li v-for="(row, i) in rows" :key="i" :title="row.text">
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          width="16"
          height="16"
          stroke="currentColor"
          fill="none"
          stroke-width="1.45"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path :d="row.icon" />
        </svg>
        <span>{{ row.label }}</span>
        <span class="value">{{ row.value }}</span>
        <b :class="{ gain: row.points > 0, loss: row.points < 0 }">{{ signed(row.points) }}</b>
      </li>
    </ul>
    <details class="math">
      <summary>Why this score<span class="pl-caret" aria-hidden="true" /></summary>
      <p>
        Forecast sampled at <b>{{ fmtLocal(sampledAt) }}</b>.
        <template v-if="prediction.baseScore !== undefined">
          Start with <b>{{ prediction.baseScore }}</b> points.
        </template>
      </p>
      <ul>
        <li v-for="(row, i) in rows" :key="i">
          <b>{{ signed(row.points) }}</b><span>{{ row.text }}</span>
        </li>
      </ul>
      <p v-if="sum">{{ sum }}</p>
      <p v-if="prediction.mufKhz && conditions.sfi !== undefined">
        Solar flux of {{ Math.round(conditions.sfi) }} helps estimate the path limit.
        <template
          v-if="
            conditions.kp !== undefined &&
            !prediction.reasons.some((r) => r.code === 'space-weather')
          "
        >
          Kp {{ conditions.kp.toFixed(1) }} had no effect on this score.
        </template>
      </p>
      <p v-if="broadcast?.powerFromSite">
        Power is estimated from other registrations near the mast.
      </p>
      <p class="pl-muted">Local noise and your antenna can change what you hear.</p>
    </details>
  </section>
</template>

<style scoped>
.factors {
  font-variant-numeric: tabular-nums;
}
h3,
summary,
.facts li {
  display: flex;
  align-items: center;
}
h3 {
  font-size: 14px;
  font-weight: 600;
  justify-content: space-between;
}
a,
summary {
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-brand-1);
  cursor: pointer;
}
a:hover,
summary:hover {
  text-decoration: underline;
}
ul {
  list-style: none;
  padding: 0;
}
.facts li {
  gap: 9px;
  min-height: 31px;
}
.facts li + li {
  border-top: 1px solid color-mix(in srgb, var(--line) 60%, transparent);
}
svg,
.value,
b {
  color: var(--vp-c-text-2);
}
svg {
  flex: none;
}
.value {
  margin-left: auto;
  text-align: right;
  font-size: 12.5px;
}
b {
  font-weight: 600;
}
.facts b {
  flex: none;
  text-align: center;
  min-width: 36px;
  border-radius: 4px;
  font-size: 12px;
}
.gain {
  background: var(--ex-likely-soft);
  color: var(--ex-likely-text);
}
.loss {
  background: color-mix(in srgb, var(--ex-error-text) 9%, transparent);
  color: var(--ex-error-text);
}
summary {
  gap: 8px;
  list-style: none;
  min-height: 24px;
}
summary::-webkit-details-marker {
  display: none;
}
.math[open] .pl-caret {
  transform: rotate(225deg);
  margin: 3px 1px 0;
}
.math p,
.math li {
  margin-top: 7px;
}
.math li {
  display: flex;
  gap: 10px;
}
.math li b {
  flex: 0 0 28px;
  text-align: right;
}
</style>
