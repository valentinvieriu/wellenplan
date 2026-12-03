<script setup lang="ts">
// Three screenshots of the Planner, taken from the manual page "Using the
// Planner", behind a switch that looks like the Planner's own view switch.
import { nextTick, onMounted, ref, watch } from "vue";
import { withBase } from "vitepress";
import shotFrequency from "../../../../docs/planner/img/using-the-planner-frequency.png";
import shotFrequencyDark from "../../../../docs/planner/img/using-the-planner-frequency-dark.png";
import shotNow from "../../../../docs/planner/img/using-the-planner-now.png";
import shotNowDark from "../../../../docs/planner/img/using-the-planner-now-dark.png";
import shotDrawer from "../../../../docs/planner/img/using-the-planner-drawer.png";
import shotDrawerDark from "../../../../docs/planner/img/using-the-planner-drawer-dark.png";

const MANUAL = "/planner/using-the-planner";
const stops = [
  {
    id: "frequency",
    tab: "By frequency",
    title: "The dial across, the hours down",
    text: "Pick a band and the schedule is laid out like the dial on your radio, one column per frequency. Each block is a broadcast, coloured by how likely you are to hear it.",
    points: [
      "Green is likely, amber possible, blue-grey unlikely.",
      "The red line is the selected time. Move it, and everything follows.",
      "Grey shading is night at your place.",
    ],
    src: shotFrequency,
    srcDark: shotFrequencyDark,
    alt: "The Planner in the view By frequency at 20:00 with the band MW1. The column 531 kHz shows R.Algiers Int. in green, the columns 576 and 693 kHz show it in amber, 639 and 720 kHz carry BBC blocks. A red line marks 20:00. Grey areas are night.",
    caption: "View “By frequency”, 3 December 2026, 20:00, Munich, band MW1. Screenshot.",
    link: `${MANUAL}#views`,
    linkText: "The frequency view in the manual",
  },
  {
    id: "now",
    tab: "On air now",
    title: "One row per frequency, for this moment",
    text: "The same data as a list: a meter for the strongest candidate, the station, language and target, when it ends and who follows.",
    points: [
      "The strip on the right colours the next hours.",
      "“Also here” names the other stations on a shared frequency.",
      "“Close call” means the two strongest are within 10 points. The language you hear settles it.",
    ],
    src: shotNow,
    srcDark: shotNowDark,
    alt: "The Planner in the view On air now at 20:00 with the band SW2: 56 frequencies on air, 11 shared. Rows from 5505 kHz to 5680 kHz, each with a meter, station, language, target, end time and a strip of coloured bars. Three rows carry the tag close call.",
    caption: "View “On air now”, 3 December 2026, 20:00, Munich, band SW2. Screenshot.",
    link: `${MANUAL}#views`,
    linkText: "The “On air now” view in the manual",
  },
  {
    id: "drawer",
    tab: "One broadcast",
    title: "The reasons, and how to tune it",
    text: "Type the number on your radio's display into “Tune to” and a dock ranks everything on that frequency. Click a broadcast and the drawer explains it.",
    points: [
      "Audibility over the broadcast's time, as a bar chart.",
      "Every reason with its points, largest first.",
      "Mode, step and bandwidth for your radio, and a button to add it to My list.",
    ],
    src: shotDrawer,
    srcDark: shotDrawerDark,
    alt: "The Planner with 6160 kHz tuned and the detail drawer open for Radio Romania Int. on 6160 kHz. The dock ranks Radio Romania Int. 80, China Radio Int. 63 and WBCQ The Planet 46. The drawer shows audibility Likely, four reasons with their points and the broadcast facts.",
    caption: "Tune dock and detail drawer, 3 December 2026, 20:00, Munich. Screenshot.",
    link: `${MANUAL}#drawer`,
    linkText: "The detail drawer in the manual",
  },
];

const active = ref(0);
const tabs = ref<HTMLElement[]>([]);
const shots = ref<HTMLElement[]>([]);

/** On a phone the screenshot scrolls sideways; start where the step's subject is. */
const START: Record<string, "start" | "end"> = { frequency: "start", now: "start", drawer: "end" };
async function place() {
  await nextTick();
  stops.forEach((s, i) => {
    const el = shots.value[i];
    if (el && active.value === i) el.scrollLeft = START[s.id] === "end" ? el.scrollWidth : 0;
  });
}
watch(active, place);
onMounted(place);

function onKey(e: KeyboardEvent) {
  const move = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
  if (!move) return;
  e.preventDefault();
  active.value = (active.value + move + stops.length) % stops.length;
  tabs.value[active.value]?.focus();
}
</script>

<template>
  <div class="tour">
    <div class="switch" role="tablist" aria-label="Parts of the Planner" @keydown="onKey">
      <button
        v-for="(s, i) in stops"
        :id="`tour-tab-${s.id}`"
        :key="s.id"
        ref="tabs"
        type="button"
        role="tab"
        :aria-selected="active === i"
        :aria-controls="`tour-panel-${s.id}`"
        :tabindex="active === i ? 0 : -1"
        :class="{ on: active === i }"
        @click="active = i"
      >
        {{ s.tab }}
      </button>
    </div>

    <template v-for="(s, i) in stops" :key="s.id">
      <div
        v-show="active === i"
        :id="`tour-panel-${s.id}`"
        class="panel"
        role="tabpanel"
        :aria-labelledby="`tour-tab-${s.id}`"
      >
        <div class="words">
          <div>
            <h3>{{ s.title }}</h3>
            <p>{{ s.text }}</p>
            <a class="more" :href="withBase(s.link)">{{ s.linkText }}</a>
          </div>
          <ul>
            <li v-for="p in s.points" :key="p">{{ p }}</li>
          </ul>
        </div>
        <figure>
          <div
            ref="shots"
            class="shot"
            tabindex="0"
            role="group"
            :aria-label="`Screenshot: ${s.tab}`"
          >
            <div class="shot-in">
              <img
                class="light"
                :src="s.src"
                :alt="s.alt"
                width="1280"
                height="860"
                :loading="i === 0 ? 'eager' : 'lazy'"
                decoding="async"
              />
              <img
                class="dark"
                :src="s.srcDark"
                alt=""
                width="1280"
                height="860"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
          <figcaption>{{ s.caption }}</figcaption>
        </figure>
      </div>
    </template>
  </div>
</template>

<style scoped>
.switch {
  display: inline-flex;
  max-width: 100%;
  overflow-x: auto;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 6px;
  background: var(--vp-c-bg);
}
.switch button {
  padding: 0 16px;
  font-size: 14px;
  font-weight: 500;
  line-height: 36px;
  white-space: nowrap;
  color: var(--vp-c-text-1);
  transition:
    background-color 0.15s,
    color 0.15s;
}
.switch button + button {
  border-left: 1px solid var(--vp-c-brand-1);
}
.switch button:hover {
  background: var(--vp-c-brand-soft);
}
.switch button.on {
  background: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
  font-weight: 650;
}
.switch button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

@media (max-width: 480px) {
  .switch {
    display: flex;
  }
  .switch button {
    flex: 1 1 auto;
    padding: 0 8px;
    font-size: 13px;
  }
}

.panel {
  margin-top: 28px;
}
.words {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 56px;
  align-items: start;
  margin-bottom: 32px;
}
@media (max-width: 900px) {
  .words {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
  }
}
h3 {
  font-size: 22px;
  font-weight: 650;
  line-height: 1.25;
  letter-spacing: -0.015em;
  color: var(--vp-c-text-1);
}
.words p {
  margin-top: 10px;
  font-size: 16px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}
.words ul {
  margin: 4px 0 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--vp-c-divider);
}
.words li {
  padding: 10px 0;
  border-bottom: 1px solid var(--vp-c-divider);
  font-size: 14.5px;
  line-height: 1.5;
  color: var(--vp-c-text-1);
}
.more {
  display: inline-block;
  margin-top: 16px;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}
.more::after {
  content: " →";
}
.more:hover {
  text-decoration: underline;
}

figure {
  margin: 0;
}
.shot {
  /* On a phone the screenshot keeps a readable width and scrolls sideways. */
  overflow-x: auto;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}
.shot-in {
  overflow: hidden;
  min-width: 760px;
  /* The screenshots start with the site's navigation bar: 64 of 860 px. */
  aspect-ratio: 1280 / 796;
}
.shot img {
  display: block;
  width: 100%;
  height: auto;
  margin-top: -5%;
}
/* Both variants are in the page; the theme class on <html> picks one before paint. */
.shot img.dark {
  display: none;
}

figcaption {
  margin-top: 10px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--vp-c-text-3);
}
</style>

<style>
/* Both variants are in the page; the theme class on <html> picks one before paint. */
html.dark .tour .shot img.light {
  display: none;
}
html.dark .tour .shot img.dark {
  display: block;
}
</style>
