<script setup lang="ts">
import { computed } from "vue";
import { withBase } from "vitepress";
import type { Conditions, Place, Window } from "../../domain/types.ts";
import { conditionNotes } from "../../app/conditions.ts";
import { fmtDay, fmtLocal, placeName } from "../helpers.ts";
import type { Lane } from "../lanes.ts";
import { localLight, radioWeather, type shortwaveBands } from "../radio-weather.ts";
import PopButton from "./pop-button.vue";
import KpHistory from "./kp-history.vue";
import ConditionsSky from "./scene/conditions-sky.vue";
import { MOON, SUN } from "./scene/glyphs.ts";

const props = defineProps<{
  conditions: Conditions;
  at: Date;
  place: Place;
  window: Window;
  loading: boolean;
  bands: ReturnType<typeof shortwaveBands>;
}>();
defineEmits<{ refresh: []; pick: [lane: Lane] }>();

const light = computed(() => localLight(props.place, props.at));
const sky = computed(() => radioWeather(props.conditions, props.at));
const storm = computed(() =>
  conditionNotes(props.conditions, props.window, fmtLocal).find(
    (n) => n.id === "weather" && n.warn,
  ),
);
const checked = computed(() => new Date(props.conditions.fetched));
const fieldTone = { Quiet: "good", Unsettled: "fair", Active: "fair", Storm: "poor" };
const fluxTone = { Low: "poor", Modest: "fair", Good: "good", High: "good" };
const noiseTone = { Low: "good", Possible: "fair", High: "poor" };
</script>

<template>
  <PopButton class="conditions" label="Conditions" align="right" btn-class="pl-btn cond">
    <template #trigger>
      <span class="sr">Conditions</span>
      <span class="light">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path :d="light.phase === 'night' ? MOON : SUN" />
        </svg>
        {{ light.label }}
      </span>
      <strong class="status" :class="loading ? 'unknown' : sky.tone">
        <span class="signal" aria-hidden="true"><i /><i /><i /></span>
        {{ loading ? "Checking sky…" : sky.title }}
      </strong>
      <span v-if="!loading && sky.missing && sky.tone !== 'unknown'" class="partial"
        >Partial data</span
      >
      <span v-else-if="!loading && !sky.missing" class="numbers">
        SFI {{ Math.round(conditions.sfi!) }} · Kp {{ conditions.kp!.toFixed(1) }}
      </span>
      <span v-if="!loading && storm && sky.risk === 'Low'" class="storm" :title="storm.text">
        <svg width="14" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M9 1 3 9h4l-1 6 7-9H9Z" />
        </svg>
        <span class="sr">{{ storm.text }}</span>
      </span>
      <span class="pl-caret" aria-hidden="true" />
    </template>
    <template #default="{ close }">
      <div class="report" :aria-busy="loading">
        <ConditionsSky :phase="light.phase" :lightning="!loading && sky.risk === 'High'">
          <p class="where">{{ placeName(place.label) }} · {{ fmtDay(at) }} · {{ fmtLocal(at) }}</p>
          <h2>{{ loading ? "Checking sky…" : sky.title }}</h2>
          <p v-if="!loading">{{ sky.advice }}</p>
        </ConditionsSky>
        <div
          v-if="light.events.length"
          class="sun"
          role="group"
          aria-label="Next 24 hours, local time"
        >
          <div v-for="e in light.events" :key="e.time.getTime()" :title="fmtDay(e.time)">
            {{ e.name }}
            <b>{{ fmtLocal(e.time) }}</b>
          </div>
        </div>
        <p v-else class="sun">No sunrise or sunset in the next 24 hours.</p>

        <template v-if="!loading">
          <section>
            <h3>
              Geomagnetic field
              <b v-if="sky.field">Kp {{ conditions.kp!.toFixed(1) }}</b>
              <span class="tag" :class="sky.field && fieldTone[sky.field]">
                {{ sky.field ?? "Unavailable" }}
              </span>
            </h3>
            <KpHistory
              v-if="sky.field && conditions.kpHistory?.length"
              :history="conditions.kpHistory"
            />
            <p v-if="!sky.field">The plan skips the magnetic disturbance penalty.</p>
            <p v-else-if="sky.field === 'Storm'">
              Above the storm threshold, polar paths are most at risk.
            </p>
            <p v-else>Shortwave can weaken at Kp 4. Storms start at 5.</p>
          </section>
          <section>
            <h3>
              Solar flux
              <b v-if="sky.flux">SFI {{ Math.round(conditions.sfi!) }}</b>
              <span class="tag" :class="sky.flux && fluxTone[sky.flux]">
                {{ sky.flux ?? "Unavailable" }}
              </span>
            </h3>
            <p v-if="!sky.flux">The plan assumes a solar flux of 100.</p>
            <p v-else-if="sky.flux === 'Low' || sky.flux === 'Modest'">
              Higher bands may be weak, especially after dark.
            </p>
            <p v-else>Higher frequencies are more likely to carry in daylight.</p>
          </section>
          <section>
            <h3>
              Local weather
              <b v-if="sky.weather?.temperatureC !== undefined"
                >{{ Math.round(sky.weather.temperatureC) }} °C</b
              >
              <span class="tag" :class="sky.risk && noiseTone[sky.risk]">
                {{
                  sky.risk === "Possible"
                    ? "Static possible"
                    : sky.risk
                      ? sky.risk + " static risk"
                      : "Unavailable"
                }}
              </span>
            </h3>
            <p v-if="!sky.weather">No local forecast for this hour.</p>
            <p v-else-if="sky.risk === 'High'">Lightning can cause strong crackle below 10 MHz.</p>
            <p v-else-if="sky.risk === 'Possible'">Storms could add static below 7 MHz.</p>
            <p v-else>No thunderstorms expected at {{ fmtLocal(at) }}.</p>
            <p v-if="storm" class="storm">{{ storm.text }}</p>
          </section>

          <section v-if="bands.length">
            <h3>Bands to try <small>Shortwave at {{ fmtLocal(at) }}</small></h3>
            <div class="bands" role="group" aria-label="Shortwave frequencies in your plan">
              <button
                v-for="{ lane, likely, possible } in bands"
                :key="lane.id"
                type="button"
                class="pl-btn"
                @click="
                  $emit('pick', lane);
                  close();
                "
              >
                <span>{{ lane.label }}<small v-if="lane.other"> · {{ lane.other }}</small></span>
                <span :class="likely ? 'good' : 'fair'">{{
                  likely ? `${likely} likely` : `${possible} possible`
                }}</span>
              </button>
            </div>
          </section>

          <div v-if="conditions.errors.length" class="pl-note">
            <p v-for="error in conditions.errors" :key="error">{{ error }}</p>
          </div>
        </template>

        <footer>
          <span>
            <template v-if="conditions.fetched"
              >Checked {{ fmtDay(checked) }}, {{ fmtLocal(checked) }} ·
            </template>
            <a class="pl-link" :href="withBase('/planner/using-the-planner#place')">Guide</a>
            <br />Latest SFI and Kp apply to every hour.
          </span>
          <button type="button" class="pl-btn" :disabled="loading" @click="$emit('refresh')">
            {{ loading ? "Checking…" : sky.missing ? "Try again" : "Refresh" }}
          </button>
        </footer>
      </div>
    </template>
  </PopButton>
</template>

<style scoped>
.conditions {
  flex: none;
  --ink: var(--vp-c-text-2);
  --wash: var(--soft);
  font-variant-numeric: tabular-nums;
}
.good {
  --ink: var(--ex-likely-text);
  --wash: var(--ex-likely-fill);
}
.fair {
  --ink: var(--ex-possible-text);
  --wash: var(--ex-possible-fill);
}
.poor {
  --ink: var(--ex-error-text);
  --wash: color-mix(in srgb, var(--ink) 12%, var(--vp-c-bg));
}
.conditions :deep(.cond) {
  height: 36px;
  padding: 0 10px 0 5px;
  gap: 9px;
}
.conditions :deep(.cond[aria-expanded="true"]) {
  border-color: var(--vp-c-brand-1);
}
.light,
.status,
.storm {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.light {
  margin-left: 4px;
}
.light svg,
.storm svg {
  fill: none;
  stroke: currentColor;
  stroke-linejoin: round;
  stroke-linecap: round;
  stroke-width: 1.5;
}
.status,
.tag {
  color: var(--ink);
  background: var(--wash);
  border-radius: 5px;
  font-size: 12px;
  font-weight: 650;
  line-height: 1.4;
  padding: 3px 8px;
}
.status {
  height: 25px;
}
.signal {
  display: flex;
  gap: 2px;
  align-items: end;
}
.signal i {
  width: 3px;
  height: 5px;
  border-radius: 1px;
  background: currentColor;
}
.signal i:nth-child(2) {
  height: 9px;
}
.signal i:nth-child(3) {
  height: 13px;
}
.fair i:last-child,
.poor i:not(:first-child),
.unknown i {
  opacity: 0.25;
}
.partial,
.storm {
  color: var(--ex-possible-text);
  font-weight: 600;
}
.numbers,
.partial {
  font-size: 12px;
}
.numbers {
  color: var(--vp-c-text-2);
}

.conditions :deep(.pop-panel) {
  width: 414px;
  max-height: calc(100dvh - 132px);
  overflow: auto;
  scroll-padding-bottom: 68px;
  padding: 0;
  border-radius: 12px;
}
.report {
  min-width: 0;
  overflow-wrap: anywhere;
}
.where {
  font-size: 12px;
  font-weight: 550;
  color: var(--sky-ink-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
h2 {
  margin: 4px 0;
  font-size: 21px;
  font-weight: 650;
  line-height: 1.2;
  letter-spacing: -0.4px;
}
.sun,
footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--soft);
  color: var(--vp-c-text-2);
  font-size: 12px;
  padding: 10px 16px;
}
.sun > div {
  flex: 1;
  text-align: center;
}
.sun > div + div {
  border-left: 1px solid var(--line);
}
.sun b {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
section {
  padding: 11px 0;
  margin: 0 16px;
}
section + section {
  border-top: 1px solid var(--line);
}
h3 {
  display: flex;
  gap: 10px;
  align-items: center;
  font-size: 14px;
  font-weight: 600;
}
h3 > :first-child {
  margin-left: auto;
}
h3 b {
  font: 600 14px var(--mono);
}
section p {
  margin-top: 4px;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}
.bands {
  display: flex;
  gap: 6px;
  margin-top: 8px;
}
.bands button {
  flex: 1;
  flex-direction: column;
  height: auto;
  min-height: 50px;
  font-weight: 600;
  padding: 5px 2px;
  gap: 1px;
  white-space: normal;
}
.bands button:hover {
  background: var(--ex-selected);
  border-color: var(--vp-c-brand-1);
}
small {
  color: var(--vp-c-text-2);
  font-size: 12px;
  font-weight: 400;
}
.bands button > :last-child {
  color: var(--ink);
  font-size: 12px;
}
.pl-note {
  margin: 0 16px 12px;
}
footer {
  gap: 12px;
  position: sticky;
  bottom: 0;
  border-top: 1px solid var(--line);
}
footer button {
  flex: none;
}
@media (max-width: 1379px) {
  .numbers {
    display: none;
  }
}
@media (min-width: 1001px) and (max-width: 1260px), (max-width: 559px) {
  .light {
    display: none;
  }
  .partial {
    font-size: 0;
  }
  .partial::before {
    content: "!";
    font-size: 14px;
  }
}
@media (min-width: 721px) and (max-width: 1099px) {
  .conditions :deep(.pop-panel) {
    max-height: calc(100dvh - 182px);
  }
}
@media (max-width: 720px) {
  .conditions :deep(.pop-panel) {
    inset-inline: 8px;
    width: auto;
    max-height: 82dvh;
  }
}
</style>
