<script setup lang="ts">
// "Nothing there?": the five questions of the whole course, in the order that
// finds the cause fastest. The picture is a real case, 15690 kHz two minutes
// after the course's example: a station on the schedule and nothing to hear.
// The numbers on it are the spots to look at, the last column what they said.
import { withBase } from "vitepress";
import { LESSONS, type LessonId } from "../../lessons.ts";
import RadioPicture from "../docs/radio-picture.vue";
import "./learn.css";

interface Check {
  readonly ask: string;
  readonly look: string;
  /** Fractions of the picture's width and height. */
  readonly pin: { readonly x: number; readonly y: number };
  readonly yes: boolean;
  readonly found: string;
  readonly lessons: readonly LessonId[];
}
const CHECKS: readonly Check[] = [
  {
    ask: "Is it on the air now?",
    look: "Compare UTC with the hours of the line. Two dots instead of a line mean that nobody is listed. The weekdays are only in the full list.",
    pin: { x: 0.745, y: 0.565 },
    yes: true,
    found: "0800 to 0830, and it is 08:26.",
    lessons: [],
  },
  {
    ask: "Is the band open at this hour?",
    look: "High bands by day, low bands after dark.",
    pin: { x: 0.285, y: 0.35 },
    yes: true,
    found: "15 MHz is a daytime band.",
    lessons: ["sun"],
  },
  {
    ask: "Is it aimed at you?",
    look: "Read the target area, the last code.",
    pin: { x: 0.91, y: 0.7 },
    yes: false,
    found:
      "Oc is Oceania. The station sends from Kunming in the south of China, code k, and Munich is the other way.",
    lessons: [],
  },
  {
    ask: "Do mode and step fit?",
    look: "Broadcasts need AM, and a step of 5 kHz puts you on the exact frequency.",
    pin: { x: 0.733, y: 0.185 },
    yes: false,
    found: "The name ends in DIGITAL, and an AM radio cannot play that.",
    lessons: ["frequency", "modes"],
  },
  {
    ask: "Are your place and antenna good enough?",
    look: "Watch the second number while you unplug chargers, go to the window and set the rod.",
    pin: { x: 0.733, y: 0.3 },
    yes: true,
    found: "Two minutes earlier 17490 kHz came in here with 39/07.",
    lessons: ["noise", "antenna"],
  },
];
const lesson = (id: LessonId) => {
  const i = LESSONS.findIndex((l) => l.id === id);
  return { href: withBase(LESSONS[i].link), text: `Lesson ${i + 1}` };
};
const checks = CHECKS.map((c) => ({ ...c, links: c.lessons.map(lesson) }));
</script>

<template>
  <figure class="learn checklist">
    <RadioPicture
      src="/receivers/ats-mini-berndt/screens/learn-15690.png"
      alt="The radio on 15690 kHz in AM at 08:26 UTC. The orange line reads 0800-0830 CHN China Radio Int.DIGITAL M Oc, but SIGNAL is 13/00 and the plot is flat."
      :pins="CHECKS.map((c) => c.pin)"
    />
    <div class="head" aria-hidden="true">
      <span>Ask, and look at the radio</span>
      <span>15690 kHz, 08:26 UTC</span>
    </div>
    <ol role="list">
      <li v-for="(c, i) in checks" :key="c.ask">
        <span class="number" aria-hidden="true">{{ i + 1 }}</span>
        <div>
          <p class="ask">{{ c.ask }}</p>
          <p class="look">
            {{ c.look }}
            <template v-for="(l, k) in c.links" :key="l.href"
              >{{ k ? " and " : ""
              }}<a :href="l.href">{{ k ? l.text.toLowerCase() : l.text }}</a></template
            >
          </p>
        </div>
        <p class="found" :class="{ yes: c.yes }">
          <strong>{{ c.yes ? "Yes." : "No." }}</strong> {{ c.found }}
        </p>
      </li>
    </ol>
  </figure>
</template>

<style scoped>
.checklist {
  margin: 24px 0 28px;
}
/* The screenshot at exactly twice its size, as in <RadioScreen>. */
.checklist > :deep(.frame) {
  max-width: 642px;
}
@media (min-width: 960px) {
  .checklist > :deep(.frame) {
    width: calc(100% + 18px);
  }
}
.head,
.checklist ol > li {
  display: grid;
  grid-template-columns: 22px minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 2px 14px;
}
.head {
  margin-top: 16px;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--vp-c-text-2);
}
.head span:first-child {
  grid-column: 1 / 3;
}
.checklist ol {
  margin: 6px 0 0;
  padding: 0;
  list-style: none;
}
.checklist ol > li {
  margin: 0;
  padding: 12px 0;
  border-top: 1px solid var(--vp-c-divider);
}
.checklist p {
  margin: 0;
  font-size: 15px;
  line-height: 24px;
}
.checklist .ask {
  font-size: 16px;
  font-weight: 650;
}
.look {
  color: var(--vp-c-text-2);
}
.look a {
  white-space: nowrap;
}
.found strong {
  color: var(--vp-c-text-1);
}
.found.yes strong {
  color: var(--ex-likely-text);
}
/* The same disc as the pins on the picture. */
.number {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  margin-top: 1px;
  border: 2px solid #fff;
  border-radius: 50%;
  background: #111827;
  font: 700 12px/1 var(--vp-font-family-mono);
  color: #fff;
}
@media (max-width: 639px) {
  .head {
    display: none;
  }
  .checklist ol {
    margin-top: 12px;
  }
  .checklist ol > li {
    grid-template-columns: 22px minmax(0, 1fr);
  }
  .found {
    grid-column: 2;
  }
}
</style>
