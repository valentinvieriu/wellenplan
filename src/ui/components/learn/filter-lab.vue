<script setup lang="ts">
// The filter lab: choose what is around the station, then narrow or widen the
// radio's own AM filter. The picture, the sentence and the three facts say what
// you gain and what you lose. The widths are the reference radio's; the strip,
// the neighbour and the noise are an example (../../modulation.ts).
import { computed, ref } from "vue";
import { AM_FILTERS, AM_SIDEBAND, heard } from "../../modulation.ts";
import Segmented from "../scene/segmented.vue";
import FilterScene from "./filter-scene.vue";
import LabSlider from "./lab-slider.vue";
import LearnFigure from "./learn-figure.vue";

type Case = "neighbour" | "weak" | "clear";
const CASES: readonly { value: Case; label: string }[] = [
  { value: "neighbour", label: "Neighbour" },
  { value: "weak", label: "Weak station" },
  { value: "clear", label: "Strong, alone" },
];
/** For each case, from the widest filter down: the narrowest width a sentence is true for. */
const ANSWERS: Record<Case, readonly [from: number, verdict: string, why: string][]> = {
  neighbour: [
    [6, "Too wide.", "A steady whistle and the neighbour's chatter lie over your station."],
    [4, "Better.", "The whistle is gone, but the neighbour still chatters."],
    [3, "A good choice.", "The chatter is faint, and the voice is still clear."],
    [2.5, "A good choice.", "Even less chatter, for a slightly dull voice."],
    [1.8, "Narrow.", "Hardly any chatter is left, but the voice is dull."],
    [0, "Too narrow.", "The neighbour is gone, but the voice is hard to follow."],
  ],
  weak: [
    [6, "Too wide.", "Beyond the edges of the station there is only noise to let in."],
    [4, "Better.", "A third of the noise is gone, and hardly any of the voice."],
    [3, "A good choice.", "Half the noise is gone, and the voice is still clear."],
    [2.5, "A good choice.", "More than half the noise is gone, for a slightly dull voice."],
    [1.8, "Narrow.", "About two thirds of the noise is gone, but the voice is dull."],
    [0, "Too narrow.", "Little noise is left, but the voice is hard to follow."],
  ],
  clear: [
    [6, "A good choice.", "Nothing disturbs, and the whole station comes through."],
    [4, "Good.", "Only the very highest tones are missing."],
    [3, "Narrow.", "Speech is still clear, but music loses its high tones."],
    [1.8, "Too narrow.", "The voice gets duller, and you gain nothing for it."],
    [0, "Too narrow.", "The voice is hard to follow, and you gain nothing for it."],
  ],
};

const around = ref<Case>("neighbour");
const index = ref(AM_FILTERS.length - 1);
const width = computed(() => AM_FILTERS[index.value]);
const result = computed(() => heard(width.value));
const answer = computed(() => ANSWERS[around.value].find(([from]) => width.value >= from)!);

/** A share of what the widest filter lets in, in words: the first line that fits. */
const SHARES = [
  [1, "the most"],
  [0.6, "two thirds"],
  [0.5, "half"],
  [0.4, "under half"],
  [0.32, "a third"],
  [0.28, "under a third"],
  [0.18, "a fifth"],
  [0.15, "a sixth"],
  [0.1, "a tenth"],
  [0.03, "a trace"],
  [0.001, "next to none"],
  [0, "none"],
] as const;
const share = (v: number) => SHARES.find(([from]) => v >= from)![1];
/** The voice by the highest tone that passes, in kHz: speech is clear up from about 3. */
const VOICE = [
  [AM_SIDEBAND, "full"],
  [4, "almost full"],
  [3, "clear"],
  [2.5, "a little dull"],
  [1.8, "dull"],
  [0, "muffled"],
] as const;
/** What is left, as words and as a share of what the widest filter lets in. */
const facts = computed(() => {
  const tone = result.value.highestTone;
  const noise = width.value / 6;
  const next = around.value === "neighbour" ? result.value.neighbour : 0;
  const voice = VOICE.find(([from]) => tone >= from)![1];
  return [
    { name: "The voice", text: voice, share: tone / AM_SIDEBAND, good: true },
    { name: "Noise", text: share(noise), share: noise },
    { name: "The neighbour", text: share(next), share: next },
  ];
});
const marks = AM_FILTERS.map((w, at) => ({ at, label: w.toFixed(1) }));
const scene = computed(() => ({
  width: width.value,
  station: around.value === "weak" ? 0.5 : 1,
  neighbour: around.value === "neighbour",
}));
</script>

<template>
  <LearnFigure stage="room" stacked>
    <template #answer>
      <p class="answer"><strong>{{ answer[1] }}</strong> {{ answer[2] }}</p>
    </template>
    <template #switch>
      <Segmented v-model="around" :options="CASES" label="What is around your station" />
    </template>

    <FilterScene class="wide" v-bind="scene" />
    <FilterScene class="narrow" narrow v-bind="scene" />

    <template #controls>
      <LabSlider
        v-model="index"
        label="Bandwidth"
        :min="0"
        :max="AM_FILTERS.length - 1"
        :text="`${width.toFixed(1)} kHz`"
        :marks="marks"
      />
      <dl class="facts">
        <div v-for="f in facts" :key="f.name">
          <dt>{{ f.name }}</dt>
          <dd>{{ f.text }}</dd>
          <dd class="bar" :class="{ good: f.good }" aria-hidden="true">
            <i :style="{ '--share': f.share }"></i>
          </dd>
        </div>
      </dl>
    </template>
    <template #caption>
      An example with a made-up neighbour. In colour: what the filter lets through. The bars compare
      it with 6.0 kHz. A real filter has softer edges.
    </template>
  </LearnFigure>
</template>

<style scoped>
.facts {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-bottom: 18px;
}
.bar {
  height: 4px;
  margin-top: 6px !important;
  border-radius: 2px;
  background: var(--vp-c-divider);
}
.bar i {
  display: block;
  width: calc(var(--share) * 100%);
  height: 100%;
  border-radius: 2px;
  background: var(--dw-bad);
}
.bar.good i {
  background: var(--ex-likely);
}
.narrow {
  display: none !important;
}
/* Always the same number of lines: the picture must not move. */
@media (max-width: 639px) {
  .answer {
    min-height: 2.9em;
  }
}
@media (max-width: 379px) {
  .answer {
    min-height: 4.35em;
  }
}
@media (max-width: 519px) {
  .wide {
    display: none !important;
  }
  .narrow {
    display: block !important;
  }
  .facts {
    column-gap: 14px;
  }
  .facts dd {
    font-size: 15px;
  }
}
</style>
