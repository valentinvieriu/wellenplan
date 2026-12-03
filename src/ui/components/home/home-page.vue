<script setup lang="ts">
// The home page: what Wellenplan is, told as one story in the order a newcomer
// needs it. The question (hero), four ways in (Learn, the receiver handbook,
// the Planner, Radio Control: one card each), why it is hard, how it is
// answered, the tool, where to read on, then listen. Region, receiver and
// sources come from the config; the pages listed come from the sidebars.
import { computed } from "vue";
import { useData, withBase } from "vitepress";
import { VPButton } from "vitepress/theme";
import config from "../../../../wellenplan.config.ts";
import BandOutlook from "./band-outlook.vue";
import DayNight from "./day-night.vue";
import ScoreExample from "./score-example.vue";
import PlannerTour from "./planner-tour.vue";
import ScreenToRadio from "./screen-to-radio.vue";
import { data as homeData } from "../../../../docs/home.data.ts";

const props = defineProps<{
  /** The ingested schedule sources (docs/home.data.ts). */
  schedules: readonly { name: string; label: string; count: number }[];
}>();

const { theme } = useData();
const { region, receiver } = config;
const PLANNER = "/planner/";

const num = (n: number) => n.toLocaleString("en-US");
const schedule = computed(() => props.schedules[0]);

// ------------------------------------------------------------ sidebars

interface SidebarItem {
  text?: string;
  link?: string;
  items?: SidebarItem[];
}
type Sidebar = Record<string, SidebarItem[]>;
const flat = (items: SidebarItem[]): SidebarItem[] =>
  items.flatMap((i) => (i.link ? [i] : flat(i.items ?? [])));
/** The groups of one section's sidebar, as the site's config lists them. */
function sidebarGroups(prefix: string): SidebarItem[] {
  return (theme.value.sidebar as Sidebar | undefined)?.[prefix] ?? [];
}
/** The pages of one section, in order. */
const sidebarPages = (prefix: string) => flat(sidebarGroups(prefix));

const ABOUT: Record<string, string> = {
  "/learn/radio-basics": "Frequency, bands, modes and time zones in ten minutes.",
  "/learn/reading-a-schedule":
    "What a schedule line says, and what it leaves out: time, days, target area.",
  "/learn/day-night-and-the-sun": "Why one frequency works at night and not at noon.",
  "/learn/what-decides-what-you-hear":
    "The path, the ionosphere, space weather, your antenna and your room.",
  "/learn/signal-and-noise": "Why a strong signal is not enough: noise, and what the meter says.",
};

// ------------------------------------------------------------- four doors

const handbookTitle = receiver.shortLabel ?? receiver.label;
const handbookPath = receiver.docsPath;
interface Door {
  id: string;
  kicker: string;
  question: string;
  text: string;
  href: string;
  /** A tag at the bottom of the card. */
  tag?: string;
}

const knowledge = computed<Door[]>(() => [
  {
    id: "learn",
    kicker: "Learn",
    question: "How does radio reach me?",
    text: "What is true for any radio: bands, the ionosphere, noise, and antennas.",
    href: "/learn/radio-basics",
  },
  ...(handbookPath && sidebarPages(handbookPath).length
    ? [
        {
          id: "receiver",
          kicker: handbookTitle,
          question: "How does my radio work?",
          text: `The ${receiver.label} from the first start to the files it reads and writes.`,
          href: handbookPath,
        },
      ]
    : []),
]);
const tools: Door[] = [
  {
    id: "planner",
    kicker: "Planner",
    question: "What can I hear now?",
    text: "Every scheduled broadcast, ranked for your place and the hour, with the reasons.",
    href: PLANNER,
  },
  {
    id: "radio-control",
    kicker: "Radio Control",
    question: "How do I set up my radio?",
    text: "Read, edit and write your radio's settings, memories and stations over USB.",
    href: "/radio-control/",
    tag: "Local copy only",
  },
];
const doorGroups = computed(() => [
  { id: "knowledge", label: "Knowledge", doors: knowledge.value },
  { id: "tools", label: "Tools", doors: tools },
]);

// ------------------------------------------------------------ read on

// The first two groups of the Learn sidebar are the chapters, in reading
// order. The groups after them (antennas, measuring) are shown as links.
const learnGroups = computed(() => sidebarGroups("/learn/"));
const chapters = computed(() =>
  flat(learnGroups.value.slice(0, 2)).map((p) => ({ ...p, about: ABOUT[p.link ?? ""] ?? "" })),
);
const moreLearn = computed(() => flat(learnGroups.value.slice(2)));
/** The first four pages of the receiver handbook after its overview. */
const handbookPages = computed(() => (handbookPath ? sidebarPages(handbookPath).slice(1, 5) : []));
</script>

<template>
  <main class="home">
    <!-- The question -->
    <section class="hero wrap">
      <div class="pitch">
        <p class="kicker">Shortwave, mediumwave and FM</p>
        <h1>What can I hear <em>right now?</em></h1>
        <p class="lede">
          A schedule lists what is on the air. {{ config.site.name }} ranks it for your place and
          the hour, by day and by night, and tells you why.
        </p>
        <div class="actions">
          <VPButton theme="brand" size="big" text="Open the Planner" :href="PLANNER" />
          <VPButton theme="alt" size="big" text="Start learning" href="/learn/radio-basics" />
        </div>
      </div>
      <a class="figure" :href="withBase(PLANNER)" aria-label="Open the Planner">
        <BandOutlook />
      </a>
    </section>

    <!-- Four ways in: two for knowledge, two tools. One card, one link. -->
    <section class="wrap doors" aria-labelledby="doors-title">
      <h2 id="doors-title" class="sr">Four ways in</h2>
      <div v-for="g in doorGroups" :key="g.id" class="way" :class="g.id">
        <p class="group-label" aria-hidden="true">{{ g.label }}</p>
        <div class="door-grid">
          <a v-for="d in g.doors" :key="d.id" class="door" :href="withBase(d.href)">
            <p class="kicker">
              {{ d.kicker }}
            </p>
            <h3>{{ d.question }}</h3>
            <p class="door-text">{{ d.text }}</p>
            <p v-if="d.tag" class="tag-row">
              <span class="tag">{{ d.tag }}</span>
            </p>
          </a>
        </div>
      </div>
    </section>

    <!-- Why it is hard -->
    <section class="wrap part">
      <div class="head split">
        <h2>A schedule is a plan, not a forecast</h2>
        <div class="prose">
          <p>
            <template v-if="schedule">
              The {{ schedule.name }} schedule lists {{ num(schedule.count) }} broadcasts this
              season: frequency, time, station, language, target area.
            </template>
            <template v-else>
              A schedule lists every broadcast of the season: frequency, time, station, language,
              target area.
            </template>
            That is when a station transmits. Whether the signal reaches your room is another
            matter.
          </p>
          <p>
            Shortwave travels far because the upper atmosphere bends it back to Earth. One layer up
            there reflects, another absorbs, and both follow the sun.
          </p>
        </div>
      </div>

      <DayNight class="block" />

      <ul class="notes">
        <li>
          <h3>49 m is an evening band</h3>
          <p>
            Below roughly 10 MHz, signals die by day and come alive after sunset, when the absorbing
            D layer fades.
          </p>
        </li>
        <li>
          <h3>The high bands need daylight</h3>
          <p>
            The F2 layer does the reflecting. By day it is dense enough for high frequencies. At
            night it thins out and they pass through.
          </p>
        </li>
        <li>
          <h3>And then there is your room</h3>
          <p>
            A thunderstorm a few hundred kilometres away, an LED lamp, a USB charger. At home, noise
            is often the real limit.
          </p>
        </li>
      </ul>
      <p class="links">
        <a class="more" :href="withBase('/learn/day-night-and-the-sun')">Day, night and the sun</a>
        <a class="more" :href="withBase('/learn/what-decides-what-you-hear')"
          >What decides what you hear</a
        >
        <a class="more" :href="withBase('/learn/radio-basics')">Radio basics in ten minutes</a>
      </p>
    </section>

    <!-- How it is answered -->
    <section class="wrap part model">
      <div class="prose">
        <h2>So every broadcast gets a score, and the reasons with it</h2>
        <p>
          For every half hour a broadcast is on air, a small model adds up rules of thumb. It
          measures the path from the transmitter to you, works out where the sun is along it, and
          checks the frequency against what the ionosphere can bend back.
        </p>
        <p>
          The target area, the solar flux, the Kp index and thunderstorms near you move the score
          too. 65 or more is <b class="likely">likely</b>, 40 to 64 is
          <b class="possible">possible</b>, anything below is <b class="unlikely">unlikely</b>.
        </p>
        <p>
          It is a rule of thumb, not a ray-tracing program. It does not know your antenna or your
          noise, and the Planner's manual says so.
        </p>
        <p class="links">
          <a class="more" :href="withBase('/planner/how-we-calculate')"
            >How we calculate: every rule and constant</a
          >
          <a class="more" :href="withBase('/planner/limits')">What it can and cannot do</a>
        </p>
      </div>
      <ScoreExample />
    </section>

    <!-- The tool -->
    <section class="band">
      <div class="wrap part">
        <div class="head">
          <h2>The Planner puts the answer on the dial</h2>
          <p class="sub">
            Two views of the same schedule, for the hours ahead of any moment you pick. Everything
            you set stays in your browser.
          </p>
        </div>

        <PlannerTour class="block" />

        <ul class="extras">
          <li v-if="receiver.exporters.length">
            <h3>My list</h3>
            <p>Collect what you want to hear, then export it as the files your radio reads.</p>
          </li>
          <li v-if="receiver.importers.length">
            <h3>Import from radio</h3>
            <p>
              Load a file your radio wrote and see its stations marked next to the plan. The file
              never leaves your browser.
            </p>
          </li>
          <li class="ai">
            <h3>Ask the assistant</h3>
            <p>
              Optional, with your own model, local or hosted. It reads the conditions and the
              candidate list and says what to try. It reports only stations from the Planner's
              candidate list.
            </p>
          </li>
        </ul>
        <div class="actions">
          <VPButton theme="brand" size="medium" text="Open the Planner" :href="PLANNER" />
          <a class="more" :href="withBase('/planner/using-the-planner')">Using the Planner</a>
        </div>
      </div>
    </section>

    <!-- From the screen to your radio: only when the receiver profile has a showcase -->
    <ScreenToRadio :station="homeData.showcaseStation" />

    <!-- Read on -->
    <section class="wrap part guide" aria-labelledby="learn-title">
      <div class="head">
        <h2 id="learn-title">Read on</h2>
        <p class="sub">
          Short chapters in plain English, each with an “In short” at the top. Read them in order,
          or jump to the one you need.
        </p>
      </div>
      <div class="columns">
        <ol class="chapters">
          <li v-for="(c, i) in chapters" :key="c.link">
            <a :href="withBase(c.link ?? '')">
              <span class="no">{{ i + 1 }}</span>
              <span class="what">
                <strong>{{ c.text }}</strong>
                <span>{{ c.about }}</span>
              </span>
            </a>
          </li>
        </ol>
        <div class="aside">
          <div v-if="moreLearn.length" class="box">
            <h3>
              <a :href="withBase('/learn/antennas/')">Antennas, measuring and building</a>
            </h3>
            <p>
              {{ moreLearn.length }} pages on what the antenna does and how to measure and build
              one.
            </p>
            <p class="pages">
              <a v-for="p in moreLearn" :key="p.link" :href="withBase(p.link ?? '')">{{
                p.text
              }}</a>
            </p>
          </div>
          <div v-if="handbookPath && handbookPages.length" class="box">
            <h3>
              <a :href="withBase(handbookPath)">The {{ handbookTitle }} handbook</a>
            </h3>
            <p>The {{ receiver.label }} from the first start to the files it reads and writes.</p>
            <p class="pages">
              <a v-for="p in handbookPages" :key="p.link" :href="withBase(p.link ?? '')">{{
                p.text
              }}</a>
            </p>
            <p class="links">
              <a class="more" :href="withBase(handbookPath)">Open the handbook</a>
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- The end of the story -->
    <section class="wrap">
      <div class="finale">
        <h2>Then listen.</h2>
        <p>
          Take the result as a short list of things worth trying. Your radio is the final judge.
        </p>
        <VPButton theme="brand" size="big" text="Open the Planner" :href="PLANNER" />
        <p class="setup">
          Set up for {{ region.label }} and the {{ handbookTitle }}.
          <a :href="withBase('/project/fork-and-adapt')">Fork and adapt</a>
          <a :href="withBase('/project/receiver-profiles')">Receiver profiles</a>
        </p>
      </div>
    </section>
  </main>
</template>

<style scoped>
.home {
  --mono: var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  color: var(--vp-c-text-1);
}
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
.block {
  margin-top: 36px;
}

/* ------------------------------------------------------------- type */
h1 {
  font-size: clamp(38px, 5.4vw, 60px);
  font-weight: 700;
  line-height: 1.02;
  letter-spacing: -0.035em;
  text-wrap: balance;
}
h1 em {
  font-style: normal;
  color: var(--vp-c-brand-1);
  white-space: nowrap;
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
  letter-spacing: -0.005em;
}
.kicker {
  font: 600 12.5px/1.4 var(--mono);
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--vp-c-brand-1);
}
.sub {
  max-width: 40em;
  margin-top: 12px;
  font-size: 17px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}
.prose p {
  max-width: 36em;
  font-size: 17px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}
.prose p + p {
  margin-top: 14px;
}
/* A level in running text: the word, with the Planner's dot in front. */
.prose b {
  font-weight: 600;
  white-space: nowrap;
  color: var(--vp-c-text-1);
}
.prose b::before {
  content: "";
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 5px;
  border-radius: 50%;
  background: var(--c);
  vertical-align: 1px;
}
.likely {
  --c: var(--ex-likely);
}
.possible {
  --c: var(--ex-possible);
}
.unlikely {
  --c: var(--ex-unlikely);
}
.links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 28px;
  margin-top: 22px;
}
.more {
  font-size: 15px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}
.more::after {
  content: " →";
}
.more:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 20px;
  align-items: center;
}

/* ------------------------------------------------------------- hero */
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 40px;
  padding-block: 40px 48px;
}
@media (min-width: 1000px) {
  .hero {
    grid-template-columns: minmax(0, 11fr) minmax(0, 9fr);
    gap: 72px;
    align-items: center;
    padding-block: 64px 72px;
  }
}
.pitch h1 {
  margin-top: 18px;
}
.lede {
  max-width: 27em;
  margin-top: 24px;
  font-size: clamp(18px, 1.7vw, 21px);
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
.pitch .actions {
  margin-top: 32px;
}
/* The figure is a link to the Planner; it looks the same, with a cue on hover and focus. */
.figure {
  display: block;
  border-radius: 12px;
  color: inherit;
  transition: box-shadow 0.15s;
}
.figure:hover {
  box-shadow: 0 0 0 2px var(--vp-c-brand-1);
}
.figure:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 4px;
}
/* -------------------------------------------------------------- doors */
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
/* Two groups, echoing the menu: Knowledge | Tools. Four cards in a row from 960 px. */
.doors {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;
  padding-block: 8px 24px;
}
@media (min-width: 960px) {
  .doors {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0;
  }
  .way.tools {
    margin-left: 28px;
    padding-left: 28px;
    border-left: 1px solid var(--vp-c-divider);
  }
  .way.knowledge {
    padding-right: 0;
  }
}
.way {
  display: flex;
  flex-direction: column;
}
.group-label {
  margin-bottom: 10px;
  font: 600 12px/1.4 var(--mono);
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--vp-c-text-2);
}
.door-grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
@media (max-width: 479px) {
  .door-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
.door {
  display: flex;
  flex-direction: column;
  min-height: 188px;
  padding: 18px 20px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}
.way.tools .door {
  background: var(--vp-c-bg-soft);
}
.door:hover {
  border-color: var(--vp-c-brand-1);
}
.door:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.door .kicker {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  align-items: center;
}
.door h3 {
  margin-top: 8px;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.015em;
}
.door:hover h3 {
  color: var(--vp-c-brand-1);
}
.door-text {
  margin-top: 6px;
  font-size: 15px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}
.tag-row {
  margin-top: auto;
  padding-top: 12px;
}
/* "Local copy only": text-2 on the card's own background. */
.tag {
  display: inline-block;
  padding: 0 7px;
  border: 1px solid var(--vp-c-text-2);
  border-radius: 4px;
  font: 600 12px/18px var(--mono);
  letter-spacing: 0;
  text-transform: none;
  color: var(--vp-c-text-2);
}

/* ---------------------------------------------------------- the catch */
.split {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
}
@media (min-width: 900px) {
  .split {
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    gap: 56px;
    align-items: start;
  }
}
.notes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 24px 40px;
  margin: 40px 0 0;
  padding: 0;
  list-style: none;
}
.notes li {
  padding-top: 16px;
  border-top: 1px solid var(--vp-c-divider);
}
.notes p,
.extras p {
  margin-top: 6px;
  font-size: 15px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

/* ---------------------------------------------------------- the model */
.model {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 36px;
}
@media (min-width: 1000px) {
  .model {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    gap: 64px;
    align-items: start;
  }
}
.model h2 {
  margin-bottom: 22px;
}

/* -------------------------------------------------------- the planner */
.band {
  border-block: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}
.extras {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 16px;
  margin: 44px 0 0;
  padding: 0;
  list-style: none;
}
.extras li {
  padding: 18px 20px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}
.extras .ai {
  border-color: var(--ex-ai);
  box-shadow: inset 3px 0 0 var(--ex-ai);
}
.extras .ai h3 {
  color: var(--ex-ai);
}
.band .actions {
  margin-top: 32px;
}

/* ---------------------------------------------------------- the guide */
.columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 40px;
  margin-top: 36px;
}
@media (min-width: 960px) {
  .columns {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 56px;
    align-items: start;
  }
}
.chapters {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--vp-c-divider);
}
.chapters a {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr);
  gap: 12px;
  padding: 14px 8px 14px 0;
  border-bottom: 1px solid var(--vp-c-divider);
  transition: background-color 0.15s;
}
.chapters a:hover {
  background: var(--vp-c-bg-soft);
}
.chapters a:hover strong {
  color: var(--vp-c-brand-1);
}
.no {
  font: 600 13px/1.9 var(--mono);
  text-align: right;
  color: var(--vp-c-text-2);
}
.what {
  display: flex;
  flex-direction: column;
}
.what strong {
  font-size: 16.5px;
  font-weight: 650;
  line-height: 1.4;
  transition: color 0.15s;
}
.what span {
  font-size: 14.5px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
.aside {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.box {
  padding: 18px 20px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
}
.box h3 a:hover {
  color: var(--vp-c-brand-1);
}
.box p {
  margin-top: 6px;
  font-size: 15px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}
.pages {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.box .pages {
  margin-top: 14px;
}
.pages a {
  padding: 3px 11px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-text-1);
  transition:
    border-color 0.15s,
    color 0.15s;
}
.pages a:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.box .links {
  margin-top: 14px;
}

/* ------------------------------------------------------------- finale */
/* The last frame is the night side: the same shade as in the figures. */
.finale {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: flex-start;
  margin-top: 8px;
  padding: clamp(28px, 5vw, 56px);
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--ex-night-fill);
}
.finale h2 {
  font-size: clamp(30px, 4.4vw, 46px);
  letter-spacing: -0.03em;
}
.finale p {
  max-width: 30em;
  margin-bottom: 12px;
  font-size: clamp(16px, 1.5vw, 18px);
  line-height: 1.55;
  color: var(--vp-c-text-2);
}
.finale .setup {
  max-width: none;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
  margin: 16px 0 0;
  font-size: 15px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}
.finale .setup a {
  font-weight: 600;
  color: var(--vp-c-brand-1);
}
.finale .setup a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
