<script setup lang="ts">
// "From the screen to your radio": a real screenshot of the receiver's display
// with three numbered parts (the callouts that have a role: frequency, name,
// signal), and what the Planner says about the same station beside what the
// radio shows. The whole screen is explained in the receiver's handbook, linked
// under the image. Everything comes from the receiver profile's showcase and the
// Planner's FM record for its frequency; nothing here knows which radio it is.
import { computed } from "vue";
import { withBase } from "vitepress";
import config from "../../../../wellenplan.config.ts";
import { bandFor } from "../../../domain/bands.ts";
import { presetFor } from "../../../domain/presets.ts";
import { POLARIZATION_LABEL } from "../../../app/fm.ts";
import type { HomeShowcaseStation } from "../../../../docs/home.data.ts";

const props = defineProps<{ station?: HomeShowcaseStation }>();

const { receiver } = config;
const show = receiver.showcase;
const name = receiver.shortLabel ?? receiver.label;
const placeName = config.region.defaultPlace.label.replace(/\s*\(.*\)\s*$/, "");

/** The marked parts the page sets against the Planner's data, numbered 1 to 3. */
const pins = computed(() => (show?.callouts ?? []).filter((c) => c.role));

const tuned = computed(() => {
  if (!show) return undefined;
  const { khz, mode } = show.tuned;
  const band = bandFor(khz);
  const hint = band ? receiver.tuningHint({ khz, mode, band }) : undefined;
  const preset = presetFor(receiver.presets, khz);
  const freq = mode === "FM" ? `${khz / 1000} MHz` : `${khz} kHz`;
  const radio = [
    preset ? `Preset ${preset.label}` : "",
    hint ? `${hint.mode}, step ${hint.stepKhz} kHz` : "",
    ...(hint?.notes.filter((n) => !n.startsWith("Band ")) ?? []),
  ].filter(Boolean);
  return { freq, band, radio: radio.join(" · ") };
});

const roleText = (role: "frequency" | "name" | "signal") => {
  const i = pins.value.findIndex((c) => c.role === role);
  return i < 0 ? undefined : { n: i + 1, text: pins.value[i].text };
};

const km = (v: number) => (v < 1 ? "under 1 km" : `${Math.round(v)} km`);
const transmitter = computed(() => {
  const s = props.station;
  if (!s) return "";
  return [
    s.site,
    s.erpKw !== undefined ? `${s.erpKw} kW` : "",
    s.polarization ? POLARIZATION_LABEL[s.polarization].toLowerCase() : "",
    `${km(s.km)} from the default place, ${placeName}`,
  ]
    .filter(Boolean)
    .join(" · ");
});
const handbook = receiver.docsPath;
</script>

<template>
  <section v-if="show" class="wrap part screen" aria-labelledby="screen-title">
    <div class="head">
      <h2 id="screen-title">From the screen to your radio</h2>
      <p class="sub">
        The same station, as the Planner lists it and as the {{ name }} shows it. A real screenshot,
        taken over USB.
      </p>
    </div>

    <div class="cols">
      <div class="left">
        <figure class="shot">
          <div class="frame" :style="{ aspectRatio: `${show.width} / ${show.height}` }">
            <img
              :src="withBase(show.image)"
              :width="show.width"
              :height="show.height"
              :alt="show.alt"
              loading="lazy"
            />
            <span
              v-for="(c, i) in pins"
              :key="c.label"
              class="pin"
              aria-hidden="true"
              :style="{ left: `${c.x * 100}%`, top: `${c.y * 100}%` }"
              >{{ i + 1 }}</span
            >
          </div>
          <figcaption>{{ show.caption }}</figcaption>
          <ol class="legend">
            <li v-for="c in pins" :key="c.label"><strong>{{ c.label }}.</strong> {{ c.text }}</li>
          </ol>
          <p v-if="show.docs" class="links">
            <a class="more" :href="withBase(show.docs)">Every part of the screen, explained</a>
          </p>
        </figure>
        <div class="take">
          <h3>Take your favourites with you</h3>
          <p>
            Your favourites from My list go into the radio's memories with Radio Control (local copy
            only), or as the files the radio reads. For AM and shortwave you can also build the
            station directory.
          </p>
          <p class="links">
            <a class="more" :href="withBase('/radio-control/')">Radio Control</a>
            <a class="more" :href="withBase('/planner/from-plan-to-radio')">From plan to radio</a>
            <a v-if="handbook" class="more" :href="withBase(handbook)">The {{ name }} handbook</a>
          </p>
        </div>
      </div>

      <div class="compare">
        <div class="row head-row" aria-hidden="true">
          <span>In the Planner</span>
          <span>On your {{ name }}</span>
        </div>
        <dl class="rows">
          <div v-if="station" class="row">
            <dt>Programme</dt>
            <dd>{{ station.name }}</dd>
            <dd>
              <template v-if="roleText('name')"
                ><span class="ref">{{ roleText("name")?.n }}</span>
                {{ roleText("name")?.text }}</template
              >
            </dd>
          </div>
          <div v-if="tuned" class="row">
            <dt>Frequency</dt>
            <dd>
              {{ tuned.freq }}<template v-if="tuned.band">, {{ tuned.band.label }} band</template>
            </dd>
            <dd>
              <template v-if="roleText('frequency')"
                ><span class="ref">{{ roleText("frequency")?.n }}</span> </template
              >{{ tuned.radio }}
            </dd>
          </div>
          <div v-if="station" class="row">
            <dt>Transmitter</dt>
            <dd>{{ transmitter }}</dd>
            <dd>
              <template v-if="roleText('signal')"
                ><span class="ref">{{ roleText("signal")?.n }}</span>
                {{ roleText("signal")?.text }}</template
              >
            </dd>
          </div>
        </dl>
        <p v-if="show.note" class="note">{{ show.note }}</p>
        <p v-if="show.note" class="links">
          <a class="more" :href="withBase('/learn/signal-and-noise')">Signal and noise</a>
          <a v-if="handbook" class="more" :href="withBase(`${handbook}signal`)"
            >{{ name }}: reading SIGNAL</a
          >
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.wrap {
  max-width: 1200px;
  margin: 0 auto;
  padding-inline: 24px;
}
@media (min-width: 640px) {
  .wrap {
    padding-inline: 48px;
  }
}
@media (min-width: 960px) {
  .wrap {
    padding-inline: 64px;
  }
}
.part {
  padding-block: 56px;
}
@media (min-width: 960px) {
  .part {
    padding-block: 88px;
  }
}
h2 {
  max-width: 21em;
  font-size: clamp(27px, 3.4vw, 38px);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.025em;
  text-wrap: balance;
}
h3 {
  font-size: 17px;
  font-weight: 650;
  line-height: 1.35;
}
.sub {
  max-width: 40em;
  margin-top: 12px;
  font-size: 17px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}
.cols {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 40px;
  margin-top: 36px;
}
/* The screenshot is 320 px wide: at 2x it takes 640 px when there is room. */
@media (min-width: 1100px) {
  .cols {
    /* The comparison keeps at least 380 px; the screenshot gives way below 2x. */
    grid-template-columns: minmax(0, 640px) minmax(380px, 1fr);
    gap: 56px;
    align-items: start;
  }
}
.left,
.shot {
  margin: 0;
  max-width: 640px;
}
.frame {
  position: relative;
  width: 100%;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
  background: #000;
}
.frame img {
  display: block;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
}
/* Dark disc, white ring: readable on the screenshot in light and dark mode. */
.pin {
  position: absolute;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  margin: -11px 0 0 -11px;
  border: 2px solid #fff;
  border-radius: 50%;
  background: #111827;
  font: 700 12px/1 var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  color: #fff;
  pointer-events: none;
}
/* On a phone the screenshot is about 340 px wide: smaller discs keep clear of the text. */
@media (max-width: 639px) {
  .pin {
    width: 17px;
    height: 17px;
    margin: -8.5px 0 0 -8.5px;
    border-width: 1.5px;
    font-size: 10px;
  }
}
figcaption {
  margin-top: 10px;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
.legend {
  margin: 18px 0 0;
  padding-left: 1.6em;
  list-style: decimal;
  font-size: 14.5px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}
.legend li + li {
  margin-top: 6px;
}
.legend strong {
  color: var(--vp-c-text-1);
}

.rows {
  margin: 0;
}
.row {
  overflow-wrap: anywhere;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 4px;
  padding: 14px 0;
  border-bottom: 1px solid var(--vp-c-divider);
}
.head-row {
  display: none;
}
@media (min-width: 640px) {
  .row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4px 20px;
  }
  .row dt {
    grid-column: 1 / -1;
  }
  .head-row {
    display: grid;
    padding: 0 0 8px;
    font: 600 12px/1.4 var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: var(--vp-c-text-2);
  }
}
.row:first-child {
  border-top: 0;
}
dt {
  font: 600 12px/1.6 var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--vp-c-brand-1);
}
dd {
  margin: 0;
  font-size: 15px;
  line-height: 1.55;
  color: var(--vp-c-text-1);
}
dd + dd {
  color: var(--vp-c-text-2);
}
@media (max-width: 639px) {
  dd + dd::before {
    content: "On the radio: ";
    font-weight: 600;
    color: var(--vp-c-text-1);
  }
}
.ref {
  display: inline-grid;
  place-items: center;
  width: 18px;
  height: 18px;
  margin-right: 4px;
  border-radius: 50%;
  background: #111827;
  font: 700 11px/1 var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  color: #fff;
}
.note {
  margin-top: 16px;
  font-size: 14.5px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}
.more {
  font-weight: 600;
  color: var(--vp-c-brand-1);
}
.more:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.take {
  margin-top: 28px;
  padding: 18px 20px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}
.take p {
  margin-top: 6px;
  font-size: 15px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}
.links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  margin-top: 14px;
}
.more {
  font-size: 15px;
}
.more::after {
  content: " →";
}
</style>
