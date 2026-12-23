<script setup lang="ts">
// The home page: what Wellenplan is, told as one story in the order a newcomer
// needs it. The question with a live answer (band-outlook.vue), four ways in
// (Learn, the receiver handbook, the Planner, Radio Control), why it is hard,
// how it is answered, the tool, its AI assistant, the receiver's screen, three
// curated places to start reading, then listen. Region, receiver and sources
// come from the config; the titles of the pages listed come from the sidebars.
// Type, links and the sky's colours are shared in home.css.
import { computed } from "vue";
import { useData, withBase } from "vitepress";
import { VPButton } from "vitepress/theme";
import config from "../../../../wellenplan.config.ts";
import { LESSONS } from "../../lessons.ts";
import BandOutlook from "../scene/band-outlook.vue";
import DoorDrawing from "./door-drawing.vue";
import WhyDrawings from "./why-drawings.vue";
import RadioSet from "../scene/radio-set.vue";
import ScoreExample from "./score-example.vue";
import AskAssistant from "./ask-assistant.vue";
import PlannerTour from "./planner-tour.vue";
import ScreenToRadio from "./screen-to-radio.vue";
import { data as homeData } from "../../../../docs/home.data.ts";
import "../scene/sky.css";
import "./home.css";

const props = defineProps<{
  /** The ingested schedule sources (docs/home.data.ts). */
  schedules: readonly { name: string; label: string; count: number }[];
}>();

const { theme } = useData();
const { region, receiver } = config;
/** The stars of the last picture: x, y, radius. */
const STARS = [
  [520, 128, 1.2],
  [585, 170, 0.9],
  [660, 26, 1.4],
  [742, 60, 1],
  [806, 132, 1.3],
  [868, 34, 1.1],
  [930, 96, 0.9],
  [985, 44, 1.5],
  [1032, 150, 1.1],
  [690, 214, 0.8],
];
const PLANNER = "/planner/";
const ASSISTANT = "/planner/#assistant";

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

// ------------------------------------------------------------- four doors

const handbookTitle = receiver.shortLabel ?? receiver.label;
const handbookPath = receiver.docsPath;
interface Door {
  id: string;
  /** The section's name, as in the menu. */
  name: string;
  question: string;
  text: string;
  href: string;
}

const knowledge = computed<Door[]>(() => [
  {
    id: "learn",
    name: "Learn",
    question: "How does radio reach me?",
    text: "Six short lessons, from the dial to a station you can name.",
    href: "/learn/",
  },
  ...(handbookPath && sidebarPages(handbookPath).length
    ? [
        {
          id: "receiver",
          name: handbookTitle,
          question: "How does my radio work?",
          text: `The ${receiver.label}, from the first start to its files.`,
          href: handbookPath,
        },
      ]
    : []),
]);
const tools: Door[] = [
  {
    id: "planner",
    name: "Planner",
    question: "What can I hear now?",
    text: "Every broadcast, ranked for your place and the hour.",
    href: PLANNER,
  },
  {
    id: "radio-control",
    name: "Radio Control",
    question: "How do I set up my radio?",
    text: "Its settings, memories and stations over USB. Needs your own copy of the site.",
    href: "/radio-control/",
  },
];
const doors = computed(() => [...knowledge.value, ...tools]);

// ------------------------------------------------------------ read on

/** A page's title from the Learn sidebar, by link and without its number, so a renamed page stays right. */
const learnPages = computed(() => sidebarPages("/learn/"));
const learnLinks = (links: string[]) =>
  links.flatMap((link) => {
    const p = learnPages.value.find((i) => i.link === link);
    return p ? [{ link, text: (p.text ?? link).replace(/^\d+\. /, "") }] : [];
  });

interface StartColumn {
  id: string;
  heading: string;
  pages: { link: string; text: string }[];
  all: string;
}
/** Three starting points: two from Learn, and the receiver's handbook when it has one. */
const starts = computed<StartColumn[]>(() => [
  {
    id: "fundamentals",
    heading: "Radio in six lessons",
    pages: learnLinks(LESSONS.slice(0, 3).map((l) => l.link)),
    all: "/learn/",
  },
  {
    id: "antennas",
    heading: "Antennas",
    pages: learnLinks(["/learn/antennas/", "/learn/antennas/fm", "/learn/antennas/measuring"]),
    all: "/learn/antennas/",
  },
  ...(handbookPath && sidebarPages(handbookPath).length
    ? [
        {
          id: "handbook",
          heading: handbookTitle,
          // The first three pages after the overview.
          pages: sidebarPages(handbookPath)
            .slice(1, 4)
            .map((p) => ({ link: p.link ?? "", text: p.text ?? "" })),
          all: handbookPath,
        },
      ]
    : []),
]);
</script>

<template>
  <main class="home">
    <!-- The question, and a live answer -->
    <section class="hero wrap">
      <h1>What can I hear right now?</h1>
      <p class="lede">
        {{ config.site.name }} ranks shortwave, mediumwave and FM broadcasts for your place and the
        hour, and tells you why each one should come in or not. Browse the list yourself, or ask the
        AI assistant what to try first.
      </p>
      <div class="actions">
        <VPButton theme="brand" size="big" text="Open the Planner" :href="PLANNER" />
        <VPButton
          class="ask-button"
          theme="alt"
          size="big"
          text="Ask the assistant"
          :href="ASSISTANT"
        />
        <p class="setup">Set up for {{ region.label }} and the {{ handbookTitle }}.</p>
      </div>
      <BandOutlook class="figure" />
    </section>

    <!-- Four ways in: two for knowledge, two tools. -->
    <section class="wrap" aria-labelledby="doors-title">
      <h2 id="doors-title" class="sr">Four ways in</h2>
      <div class="doors">
        <a v-for="d in doors" :key="d.id" class="door" :href="withBase(d.href)">
          <span class="stage"><DoorDrawing :id="d.id" /></span>
          <span class="name">{{ d.name }}</span>
          <h3>{{ d.question }}</h3>
          <p class="small">{{ d.text }}</p>
        </a>
      </div>
    </section>

    <!-- Why it is hard -->
    <section class="wrap part">
      <h2>A schedule is a plan, not a forecast</h2>
      <p class="sub">
        <template v-if="schedule">
          The {{ schedule.name }} schedule lists {{ num(schedule.count) }} broadcasts this season.
        </template>
        <template v-else>A schedule lists every broadcast of the season.</template>
        It says when a station transmits, not whether the signal reaches you. That depends on two
        layers high in the atmosphere, on the sun, and on the noise at home.
      </p>
      <WhyDrawings />
      <p class="links">
        <a class="more" :href="withBase('/learn/day-night-and-the-sun')">Day, night and the sun</a>
        <a class="more" :href="withBase('/learn/finding-a-station#nothing-there')"
          >Nothing there? Five questions</a
        >
      </p>
    </section>

    <!-- How it is answered -->
    <section class="wrap part model">
      <div>
        <h2>So every broadcast gets a score, with the reasons</h2>
        <div class="prose">
          <p>
            The model looks at the path to you, the sun along it, the frequency, the target area,
            today's space weather and nearby thunderstorms. A score of 65 or more is
            <b class="likely">likely</b>, 40 to 64 is <b class="possible">possible</b>, and anything
            below is <b class="unlikely">unlikely</b>.
          </p>
          <p>It is a rule of thumb. It does not know your antenna or the noise in your room.</p>
        </div>
        <p class="links">
          <a class="more" :href="withBase('/planner/how-we-calculate')">How we calculate</a>
          <a class="more" :href="withBase('/planner/limits')">What it can and cannot do</a>
        </p>
      </div>
      <ScoreExample />
    </section>

    <!-- The tool -->
    <section class="band">
      <div class="wrap part">
        <h2>The Planner says what to tune to</h2>
        <p class="sub">
          Pick a band and a moment, and see what is worth trying. What you set stays in your
          browser.
        </p>

        <PlannerTour class="tour-block" />

        <ul class="extras">
          <li>
            <h3>Find a station</h3>
            <p class="small">
              Type a name, a language or the number on your radio's display, and see what should be
              there.
            </p>
          </li>
          <li v-if="receiver.exporters.length">
            <h3>Keep a list</h3>
            <p class="small">
              Collect what you want to hear in My list, then export it as files your radio reads.
            </p>
          </li>
          <li v-if="receiver.importers.length">
            <h3>Import from your radio</h3>
            <p class="small">
              Load a file your radio wrote, and its stations are marked in the plan. The file stays
              in your browser.
            </p>
          </li>
        </ul>
        <div class="actions">
          <VPButton theme="brand" size="medium" text="Open the Planner" :href="PLANNER" />
          <a class="more" :href="withBase('/planner/using-the-planner')">Using the Planner</a>
        </div>
      </div>
    </section>

    <!-- The assistant -->
    <AskAssistant :href="ASSISTANT" />

    <!-- From the screen to your radio: only when the receiver profile has a showcase -->
    <ScreenToRadio :station="homeData.showcaseStation" />

    <!-- Read on: three places to start -->
    <section class="wrap part" aria-labelledby="learn-title">
      <h2 id="learn-title">Read on</h2>
      <p class="sub">Short chapters in plain English. Start at the top of a column.</p>
      <div class="starts">
        <div v-for="c in starts" :key="c.id" class="start">
          <h3>{{ c.heading }}</h3>
          <ul>
            <li v-for="p in c.pages" :key="p.link">
              <a :href="withBase(p.link)">{{ p.text }}</a>
            </li>
          </ul>
          <a class="more" :href="withBase(c.all)" :aria-label="`${c.heading}: all pages`"
            >All pages</a
          >
        </div>
      </div>
    </section>

    <!-- The end of the story: night, and a signal comes in -->
    <section class="wrap">
      <div class="finale sky night">
        <svg viewBox="0 0 1072 340" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
          <circle v-for="([x, y, r], i) in STARS" :key="i" class="star" :cx="x" :cy="y" :r="r" />
          <defs>
            <linearGradient id="finale-ray" x1="0" x2="1">
              <stop offset="0" stop-color="var(--likely)" stop-opacity="0" />
              <stop offset="0.45" stop-color="var(--likely)" />
            </linearGradient>
          </defs>
          <path class="layer-f2" d="M-4 74Q536 6 1076 74V104Q536 36 -4 104Z" />
          <path class="ray likely" d="M400 64Q545 24 645 82L871 210" />
          <path class="earth" d="M-4 312Q536 262 1076 312V344H-4Z" />
          <RadioSet :x="900" :y="298" :scale="3.4" />
        </svg>
        <div class="words">
          <h2>Then listen</h2>
          <p>
            Take the result as a short list of things worth trying. Your radio has the last word.
          </p>
          <VPButton theme="brand" size="big" text="Open the Planner" :href="PLANNER" />
        </div>
      </div>
      <p class="forks">
        Another region or another radio?
        <a class="more" :href="withBase('/project/fork-and-adapt')">Fork and adapt</a>
        <a class="more" :href="withBase('/project/receiver-profiles')">Receiver profiles</a>
      </p>
    </section>
  </main>
</template>

<style scoped>
/* -------------------------------------------------------------- hero */
.hero {
  padding-block: 32px 56px;
}
@media (min-width: 960px) {
  .hero {
    padding-block: 48px 76px;
  }
}
h1 {
  font-size: clamp(38px, 5.6vw, 64px);
  font-weight: 700;
  line-height: 1.04;
  letter-spacing: -0.035em;
  text-wrap: balance;
}
.lede {
  max-width: 41em;
  margin-top: 18px;
  font-size: clamp(17px, 1.6vw, 20px);
  line-height: 1.55;
  color: var(--vp-c-text-2);
}
.hero .actions {
  margin-top: 26px;
}
.setup {
  font-size: 15px;
  color: var(--vp-c-text-2);
}
.figure {
  margin-top: 36px;
}

/* -------------------------------------------------------------- doors */
/* Four drawings on one ground line, then the section each one opens. */
.doors {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.door {
  display: flex;
  flex-direction: column;
  padding-right: 28px;
  color: var(--vp-c-text-1);
}
.stage {
  display: block;
  margin: 0 -28px 18px 0;
  padding-right: 28px;
  border-bottom: 2px solid var(--vp-c-text-1);
}
.door:last-child,
.door:last-child .stage {
  margin-right: 0;
  padding-right: 0;
}
.name {
  font-size: 15px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}
.door h3 {
  margin-top: 2px;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.015em;
  text-wrap: balance;
}
.door:hover h3 {
  text-decoration: underline;
  text-decoration-color: var(--vp-c-brand-1);
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;
}
.door:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 6px;
  border-radius: 4px;
}
@media (max-width: 899px) {
  .doors {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: 36px;
  }
  .door:nth-child(2n),
  .door:nth-child(2n) .stage {
    margin-right: 0;
    padding-right: 0;
  }
}
/* On a phone: the drawing beside the text, one row for each section. */
@media (max-width: 559px) {
  .doors {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 24px;
  }
  .door {
    display: grid;
    grid-template-columns: 112px minmax(0, 1fr);
    column-gap: 18px;
    align-content: start;
    padding-right: 0;
  }
  .stage {
    grid-row: 1 / span 3;
    align-self: start;
    margin: 4px 0 0;
    padding: 0;
  }
  .door h3 {
    font-size: 18px;
  }
  .door .small {
    margin-top: 4px;
  }
}

/* ---------------------------------------------------------- the model */
.model {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 36px;
  padding-top: 0;
}
@media (min-width: 1000px) {
  .model {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    gap: 64px;
    align-items: start;
  }
}
.prose p {
  max-width: 36em;
  margin-top: 16px;
  font-size: 17px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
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
.prose .likely {
  --c: var(--ex-likely);
}
.prose .possible {
  --c: var(--ex-possible);
}
.prose .unlikely {
  --c: var(--ex-unlikely);
}

/* -------------------------------------------------------- the planner */
.band {
  border-block: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}
.tour-block {
  margin-top: 32px;
}
.extras {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr));
  gap: 24px 40px;
  margin: 40px 0 0;
  padding: 0;
  list-style: none;
}
.band .actions {
  margin-top: 32px;
}

/* ---------------------------------------------------------- read on */
.starts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 28px 40px;
  margin-top: 28px;
}
.start ul {
  margin: 8px 0 10px;
  padding: 0;
  list-style: none;
}
.start li a {
  display: block;
  padding: 6px 0;
  font-size: 16px;
  color: var(--vp-c-text-1);
}
.start li a:hover {
  color: var(--vp-c-brand-1);
}

/* ------------------------------------------------------------- finale */
.finale {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  min-height: 340px;
  border-radius: 12px;
}
.finale > svg {
  position: absolute;
  inset: 0;
  height: 100%;
}
.finale .layer-f2 {
  opacity: 0.18;
}
.finale .ray {
  stroke: url(#finale-ray);
  stroke-width: 4;
}
.finale .words {
  position: relative;
  max-width: 460px;
  padding: 40px clamp(24px, 5vw, 56px) 72px;
}
.finale h2 {
  font-size: clamp(32px, 4.4vw, 48px);
  letter-spacing: -0.03em;
}
.finale p {
  margin: 12px 0 24px;
  font-size: 18px;
  line-height: 1.55;
  color: var(--sky-ink-2);
}
/* On the night sky the button is the dark theme's, in both modes. */
.finale .VPButton {
  border-color: transparent;
  background: #2dd4bf;
  color: #0f1830;
}
.finale .VPButton:hover {
  background: #5eead4;
}
/* Without room beside the words, the picture goes below them. */
@media (max-width: 959px) {
  .finale {
    align-items: flex-start;
    min-height: 470px;
  }
  .finale > svg {
    top: auto;
    height: 260px;
  }
  .finale .words {
    padding-top: 32px;
  }
}
.forks {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
  margin: 24px 0 8px;
  font-size: 15px;
  color: var(--vp-c-text-2);
}
</style>
