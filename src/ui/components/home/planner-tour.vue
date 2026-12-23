<script setup lang="ts">
// Three screenshots of the Planner behind a switch. The captions name the date
// and place they were taken for.
import { nextTick, onMounted, ref, watch } from "vue";
import { withBase } from "vitepress";
import shotDetails from "../../../../docs/planner/img/planner-tour-details.png";
import shotDetailsDark from "../../../../docs/planner/img/planner-tour-details-dark.png";
import shotList from "../../../../docs/planner/img/planner-tour-list.png";
import shotListDark from "../../../../docs/planner/img/planner-tour-list-dark.png";
import shotTimeline from "../../../../docs/planner/img/planner-tour-timeline.png";
import shotTimelineDark from "../../../../docs/planner/img/planner-tour-timeline-dark.png";

const MANUAL = "/planner/using-the-planner";
const stops = [
  {
    id: "list",
    tab: "List",
    title: "The best signal first",
    text: "Pick a band. Every row is one frequency with the station most likely to win it, its language, when it ends and the next hours.",
    points: [
      "Green is likely, amber possible, blue-grey unlikely.",
      "The number beside a band says how many stations are likely there.",
      "Bands go by the names on your radio, or by meters.",
    ],
    src: shotList,
    srcDark: shotListDark,
    alt: "The Planner at 20:00 with the band SW2. On the left the bands with their number of likely stations, in the middle the stations sorted by score, on the right what to try first.",
    caption: "List, best first, 23 December 2026, 20:00, Munich, band SW2. Screenshot.",
    link: `${MANUAL}#now`,
    linkText: "What can I hear now, in the manual",
  },
  {
    id: "timeline",
    tab: "Timeline",
    title: "Who comes and goes",
    text: "The same band over the next six or twelve hours. Each block is a broadcast, coloured by how likely you are to hear it.",
    points: [
      "The red line is the selected time. Drag it, and everything follows.",
      "Stations that share a frequency stand one below the other.",
      "Grey shading is night at your place.",
    ],
    src: shotTimeline,
    srcDark: shotTimelineDark,
    alt: "The Planner's timeline of the band SW2: one row per frequency, hours running across, green and amber blocks with station names, a red line at 20:00.",
    caption: "Timeline, six hours, 23 December 2026, 20:00, Munich, band SW2. Screenshot.",
    link: `${MANUAL}#views`,
    linkText: "List and timeline in the manual",
  },
  {
    id: "details",
    tab: "One station",
    title: "How to tune it, and why it is listed",
    text: "Click a station, or type the number on your radio's display into the find box. The panel on the right explains it.",
    points: [
      "Band, mode, step and bandwidth for your radio.",
      "Every reason for the score with its points.",
      "Who else is on the frequency, and where else the station is on air.",
    ],
    src: shotDetails,
    srcDark: shotDetailsDark,
    alt: "The Planner with Radio Romania International on 6160 kHz selected. The panel on the right shows band SW2, the mode, step and bandwidth, and the reasons for the score with their points.",
    caption: "Details of one station, 23 December 2026, 20:00, Munich. Screenshot.",
    link: `${MANUAL}#drawer`,
    linkText: "Station details in the manual",
  },
];

const active = ref(0);
const tabs = ref<HTMLElement[]>([]);
const shots = ref<HTMLElement[]>([]);

/** On a phone the screenshot scrolls sideways; start where the step's subject is. */
const START: Record<string, "start" | "end"> = { details: "end" };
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
