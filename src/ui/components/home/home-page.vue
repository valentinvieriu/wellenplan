<script setup lang="ts">
// The home page: what Wellenplan is, told in the order a newcomer needs it.
// The question, why it is hard, how it is answered, the tool, the guide, and
// how to make it yours. Region, receiver and sources come from the config.
import { computed } from "vue";
import { useData, withBase } from "vitepress";
import { VPButton } from "vitepress/theme";
import config from "../../../../wellenplan.config.ts";
import configSource from "../../../../wellenplan.config.ts?raw";
import { bandFor } from "../../../domain/bands.ts";
import { presetFor } from "../../../domain/presets.ts";
import bandsFigure from "../../../../docs/guide/img/radio-basics-shortwave.svg";
import BandOutlook from "./band-outlook.vue";
import DayNight from "./day-night.vue";
import ScoreExample from "./score-example.vue";
import PlannerTour from "./planner-tour.vue";

const props = defineProps<{
  /** The ingested schedule sources (docs/home.data.ts). */
  schedules: readonly { name: string; label: string; count: number }[];
}>();

const { theme } = useData();
const { region, receiver } = config;
const PLANNER = "/tools/planner";

const num = (n: number) => n.toLocaleString("en-US");
const schedule = computed(() => props.schedules[0]);

// ------------------------------------------------------------------ guide

interface SidebarItem {
  text?: string;
  link?: string;
  items?: SidebarItem[];
}
/** The pages of one sidebar, in order, as the site's config lists them. */
function sidebarPages(prefix: string): { title?: string; pages: SidebarItem[] } {
  const sidebar = theme.value.sidebar as Record<string, SidebarItem[]> | undefined;
  const groups = sidebar?.[prefix] ?? [];
  const flat = (items: SidebarItem[]): SidebarItem[] =>
    items.flatMap((i) => (i.link ? [i] : flat(i.items ?? [])));
  const first = groups[0]?.items?.[0];
  return { title: first?.link ? groups[0]?.text : first?.text, pages: flat(groups) };
}

const ABOUT: Record<string, string> = {
  "/guide/the-challenge": "Why “what can I hear right now?” is not a lookup.",
  "/guide/radio-basics": "Frequency, bands, modes and time zones in ten minutes.",
  "/guide/using-the-planner": "Every part of the Planner screen, and how to read a result.",
  "/guide/sources": "Where schedules and live data come from, and what is left out on purpose.",
  "/guide/how-we-calculate": "Every rule and constant of the model, with a worked example.",
  "/guide/your-radio": "What a receiver profile gives you: tuning hints, exports, imports.",
  "/guide/fork-and-adapt": "One config file, one region folder, small adapters.",
  "/guide/maintenance": "The playbook for recurring updates.",
};
const chapters = computed(() =>
  sidebarPages("/guide/").pages.map((p) => ({ ...p, about: ABOUT[p.link ?? ""] ?? "" })),
);
const guideStart = computed(() => chapters.value[0]?.link ?? "/guide/the-challenge");

const handbook = computed(() => {
  const { title, pages } = sidebarPages("/receivers/");
  return { title: title ?? receiver.label, pages, shown: pages.slice(1, 7) };
});

// ------------------------------------------------------------- your radio

// What the receiver profile says about the frequency of the worked example.
const TUNE_KHZ = 6000;
const tuneBand = bandFor(TUNE_KHZ);
const tunePreset = presetFor(receiver.presets, TUNE_KHZ);
const tune = tuneBand
  ? receiver.tuningHint({ khz: TUNE_KHZ, mode: "AM", band: tuneBand })
  : undefined;

// -------------------------------------------------------------- fork code

/** The `defineConfig({...})` call of wellenplan.config.ts, without the site texts. */
const forkCode = (() => {
  const start = configSource.indexOf("export default defineConfig(");
  const body = (start >= 0 ? configSource.slice(start) : configSource)
    .replace(/^ {2}site: \{[\s\S]*?^ {2}\},\n/m, "")
    .trimEnd();
  const TOKEN = /("[^"]*")|(\/\/.*$)|([A-Za-z]+(?=:))|([A-Za-z]+(?=\())/g;
  const lines = body.split("\n").filter((line) => !line.trim().startsWith("//"));
  return lines.map((line) => {
    const parts: { text: string; kind: string }[] = [];
    let last = 0;
    for (const m of line.matchAll(TOKEN)) {
      if (m.index > last) parts.push({ text: line.slice(last, m.index), kind: "" });
      parts.push({ text: m[0], kind: m[1] ? "str" : m[2] ? "note" : m[3] ? "key" : "call" });
      last = m.index + m[0].length;
    }
    if (last < line.length) parts.push({ text: line.slice(last), kind: "" });
    return parts;
  });
})();
</script>

<template>
  <div class="home">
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
          <VPButton theme="alt" size="big" text="Read the guide" :href="guideStart" />
        </div>
        <p class="setup">
          Set up for {{ region.label }} and the {{ receiver.label }}.
          <a :href="withBase('/guide/fork-and-adapt')">Fork it for yours</a>
        </p>
      </div>
      <BandOutlook class="figure" />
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
        <a class="more" :href="withBase('/guide/the-challenge')">The challenge, in full</a>
        <a class="more" :href="withBase('/guide/radio-basics')">Radio basics in ten minutes</a>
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
          noise, and the guide says so.
        </p>
        <p class="links">
          <a class="more" :href="withBase('/guide/how-we-calculate')"
            >How we calculate: every rule and constant</a
          >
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
              candidate list and says what to try. It never invents a station.
            </p>
          </li>
        </ul>
        <div class="actions">
          <VPButton theme="brand" size="medium" text="Open the Planner" :href="PLANNER" />
          <a class="more" :href="withBase('/guide/using-the-planner')">Using the Planner</a>
        </div>
      </div>
    </section>

    <!-- The guide -->
    <section class="wrap part guide">
      <div class="head">
        <h2>The guide explains the why</h2>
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
          <figure>
            <a :href="withBase('/guide/radio-basics#bands')">
              <img
                :src="bandsFigure"
                width="600"
                height="250"
                loading="lazy"
                alt="The shortwave broadcast bands on a logarithmic axis from 2 to 30 MHz: fourteen blocks from the 120 metre band at the low end to the 11 metre band at the high end."
              />
            </a>
            <figcaption>
              From “Radio basics”: the shortwave broadcast bands, low to high. Illustration.
            </figcaption>
          </figure>
          <div v-if="receiver.docsPath && handbook.pages.length" class="handbook">
            <h3>
              <a :href="withBase(receiver.docsPath)">{{ handbook.title }}: the reference</a>
            </h3>
            <p>
              {{ handbook.pages.length }} pages about the radio itself, from the first start to the
              files it reads and writes.
            </p>
            <p class="pages">
              <a v-for="p in handbook.shown" :key="p.link" :href="withBase(p.link ?? '')">{{
                p.text
              }}</a>
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Yours -->
    <section class="wrap part yours">
      <div class="head">
        <h2>Set up for one radio and one region. Ready for yours.</h2>
      </div>
      <div class="columns">
        <article>
          <h3>The radio in your hand</h3>
          <p>
            The Planner knows your radio only through a receiver profile. Today that is the
            {{ receiver.label }}. For every broadcast the profile says how to tune it, and it names
            the bands the way the radio's own menu does.
          </p>
          <div v-if="tune" class="card tune">
            <p class="khz">
              {{ TUNE_KHZ }} <small>kHz</small>
              <span v-if="tuneBand" class="tag">{{ tuneBand.label }}</span>
              <span v-if="tunePreset && !tunePreset.catchAll" class="tag preset">{{
                tunePreset.label
              }}</span>
            </p>
            <dl>
              <div>
                <dt>Mode</dt>
                <dd>{{ tune.mode }}</dd>
              </div>
              <div>
                <dt>Step</dt>
                <dd>{{ tune.stepKhz }} kHz</dd>
              </div>
              <div v-if="tune.bandwidth">
                <dt>Bandwidth</dt>
                <dd>{{ tune.bandwidth }}</dd>
              </div>
            </dl>
            <ul>
              <li v-for="n in tune.notes" :key="n">{{ n }}</li>
            </ul>
            <p class="cap">What the profile returns for an AM broadcast on this frequency.</p>
          </div>
          <p class="links">
            <a class="more" :href="withBase('/guide/your-radio')">Your radio</a>
            <a v-if="receiver.docsPath" class="more" :href="withBase(receiver.docsPath)">{{
              handbook.title
            }}</a>
          </p>
        </article>

        <article>
          <h3>Not in {{ region.label }}? Fork it</h3>
          <p>
            Everything that belongs to one place or one radio sits behind an interface. A fork edits
            one config file and a copy of one region folder. You write an adapter only where an
            existing one does not fit.
          </p>
          <div class="card code">
            <p class="file">wellenplan.config.ts</p>
            <pre><code><template v-for="(line, i) in forkCode" :key="i"><span
              v-for="(part, j) in line" :key="j" :class="part.kind">{{ part.text }}</span>{{ "\n" }}</template></code></pre>
          </div>
          <p class="links">
            <a class="more" :href="withBase('/guide/fork-and-adapt')">Fork &amp; adapt</a>
          </p>
        </article>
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
      </div>
    </section>
  </div>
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
.setup {
  max-width: 34em;
  margin-top: 28px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--vp-c-text-3);
}
.setup a {
  font-weight: 600;
  white-space: nowrap;
  color: var(--vp-c-brand-1);
}
.setup a:hover {
  text-decoration: underline;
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
  color: var(--vp-c-text-3);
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
.aside figure {
  margin: 0;
}
.aside img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 10px;
}
.aside figcaption,
.cap {
  margin-top: 10px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--vp-c-text-3);
}
.handbook {
  margin-top: 28px;
  padding: 18px 20px 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
}
.handbook h3 a:hover {
  color: var(--vp-c-brand-1);
}
.handbook p {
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
.handbook .pages {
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

/* -------------------------------------------------------------- yours */
.yours h3 {
  font-size: 21px;
  letter-spacing: -0.015em;
}
.yours article > p:not(.links) {
  max-width: 34em;
  margin-top: 10px;
  font-size: 16px;
  line-height: 1.65;
  color: var(--vp-c-text-2);
}
.card {
  margin-top: 22px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}
.tune {
  padding: 18px 20px;
}
.khz {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: baseline;
  font: 700 24px/1.1 var(--mono);
  letter-spacing: -0.01em;
}
.khz small {
  margin-left: -4px;
  font-size: 14px;
  font-weight: 500;
  color: var(--vp-c-text-2);
}
/* Both names of the frequency, as the Planner's band tags. */
.tag {
  align-self: center;
  padding: 0 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  font: 600 11.5px/18px var(--mono);
  letter-spacing: 0;
  color: var(--vp-c-text-2);
}
.tune dl {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 32px;
  margin-top: 16px;
}
.tune dt {
  font-size: 12px;
  line-height: 1.6;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--vp-c-text-2);
}
.tune dd {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}
.tune ul {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 8px;
  margin: 16px 0 0;
  padding: 14px 0 0;
  border-top: 1px solid var(--vp-c-divider);
  list-style: none;
}
.tune li {
  padding: 2px 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
.code {
  overflow: hidden;
}
.file {
  padding: 9px 18px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  font: 600 12px/1.6 var(--mono);
  color: var(--vp-c-text-2);
}
.code pre {
  margin: 0;
  padding: 16px 18px;
  overflow-x: auto;
  font: 500 13px/1.7 var(--mono);
  color: var(--vp-c-text-1);
}
.code .key {
  color: var(--vp-c-brand-1);
}
.code .str {
  color: var(--vp-c-text-2);
}
.code .note {
  color: var(--vp-c-text-3);
}
.code .call {
  font-weight: 650;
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
</style>
