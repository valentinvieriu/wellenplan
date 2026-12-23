<script setup lang="ts">
// The Planner's AI assistant: what one can ask, where the answer comes from,
// and a screenshot of a real answer. Providers come from the config.
import { computed } from "vue";
import { withBase } from "vitepress";
import { VPButton } from "vitepress/theme";
import config from "../../../../wellenplan.config.ts";
import shot from "../../../../docs/planner/img/using-the-planner-answer.png";
import shotDark from "../../../../docs/planner/img/using-the-planner-answer-dark.png";

defineProps<{ href: string }>();

const QUESTIONS = [
  "What can I hear now, and what should I try first?",
  "And something in English?",
  "Is there anything good on mediumwave after dark?",
  "Where is the transmitter, and how does the signal reach me?",
];

const providers = config.assistant.providers;
/** "A", "A or B", "A, B or C" */
const either = (names: string[]) =>
  names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} or ${names.at(-1)}`;
const local = computed(() =>
  either(providers.filter((p) => p.local).map((p) => p.label.replace(/\s*\(.*\)$/u, ""))),
);
const keyed = computed(() => either(providers.filter((p) => p.needsKey).map((p) => p.label)));
</script>

<template>
  <section id="assistant" class="ask wrap part" aria-labelledby="ask-title">
    <div class="words">
      <h2 id="ask-title">Or ask the AI assistant</h2>
      <p class="sub">
        It checks your place, the weather, the sun and the Planner's list, then tells you what to
        try first and why. It is optional: the Planner works without it.
      </p>

      <ul class="questions" aria-label="Questions you can ask">
        <li v-for="q in QUESTIONS" :key="q">{{ q }}</li>
      </ul>

      <dl>
        <div>
          <dt>Stations from the schedule</dt>
          <dd>
            Every card is a broadcast from the Planner's data, with its time and score. The text
            around the cards is the model's own and can be wrong.
          </dd>
        </div>
        <div v-if="local || keyed">
          <dt>Your choice of model</dt>
          <dd>
            <template v-if="local"
              >With {{ local }} it runs on your computer, and the chat stays there.
            </template>
            <template v-if="keyed">
              {{ local ? "Or use" : "Use" }} your own key for {{ keyed }}.
            </template>
          </dd>
        </div>
        <div>
          <dt>From answer to radio</dt>
          <dd>Add its picks to My list, or show only those in the Planner.</dd>
        </div>
      </dl>

      <div class="actions">
        <VPButton
          class="ask-button"
          theme="alt"
          size="medium"
          text="Ask the assistant"
          :href="href"
        />
        <a class="more" :href="withBase('/planner/using-the-planner#assistant')"
          >How to set it up</a
        >
      </div>
    </div>

    <figure>
      <div class="shot">
        <img
          class="light"
          :src="shot"
          alt="The assistant's answer to “What can I hear at 20:00 and in the hours after, and what should I try first?”: stations as cards with frequency, language, end time and score."
          width="384"
          height="784"
          loading="lazy"
          decoding="async"
        />
        <img
          class="dark"
          :src="shotDark"
          alt=""
          width="384"
          height="784"
          loading="lazy"
          decoding="async"
        />
      </div>
      <figcaption>A real answer, 23 December 2026, 20:00, Munich, band SW2. Screenshot.</figcaption>
    </figure>
  </section>
</template>

<style scoped>
.ask {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 40px;
  scroll-margin-top: 64px;
}
@media (min-width: 960px) {
  .ask {
    grid-template-columns: minmax(0, 1fr) 400px;
    gap: 72px;
    align-items: center;
  }
}
/* What the listener would type: bubbles like in the chat. */
.questions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 26px 0 0;
  padding: 0;
  list-style: none;
}
.questions li {
  padding: 8px 14px;
  border-radius: 12px 12px 2px 12px;
  background: var(--ex-ai-fill);
  font-size: 15px;
  line-height: 1.4;
  color: var(--ex-ai-text);
}
dl {
  margin: 30px 0 0;
  border-top: 1px solid var(--vp-c-divider);
}
dl > div {
  display: grid;
  grid-template-columns: minmax(0, 12em) minmax(0, 1fr);
  gap: 4px 24px;
  padding: 13px 0;
  border-bottom: 1px solid var(--vp-c-divider);
}
@media (max-width: 560px) {
  dl > div {
    grid-template-columns: minmax(0, 1fr);
  }
}
dt {
  font-size: 15px;
  font-weight: 650;
  line-height: 1.5;
  color: var(--vp-c-text-1);
}
dd {
  margin: 0;
  font-size: 15px;
  line-height: 1.55;
  color: var(--vp-c-text-2);
}
.actions {
  margin-top: 28px;
}

figure {
  max-width: 400px;
  margin: 0;
}
.shot {
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}
.shot img {
  display: block;
  width: 100%;
  height: auto;
}
.shot img.dark {
  display: none;
}
</style>

<style>
/* Both variants are in the page; the theme class on <html> picks one before paint. */
html.dark .ask .shot img.light {
  display: none;
}
html.dark .ask .shot img.dark {
  display: block;
}
</style>
