<script setup lang="ts">
// Tuning a voice in SSB: the tones of a voice as a ladder, and where they land
// when the radio is some hertz off. Turn until the ladder is back in its place,
// by eye, or by ear with "Listen" (../../ssb-voice.ts, Web Audio, no file).
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import { FURTHEST_HZ, voice, VOICE_SECONDS, voiceTones } from "../../ssb-voice.ts";
import LabSlider from "./lab-slider.vue";
import LearnFigure from "./learn-figure.vue";

const shift = ref(100);
const tones = computed(() => voiceTones(shift.value));
const size = computed(() => Math.abs(shift.value));
const where = computed(() =>
  shift.value ? `${size.value} Hz too ${shift.value > 0 ? "high" : "low"}` : "in place",
);
const answer = computed(() => {
  if (size.value <= 20) return ["In place.", "The voice sounds natural."];
  if (size.value <= 50) return ["Almost.", "The words are clear, the voice is a little strange."];
  return shift.value > 0
    ? ["Too high.", "The voice is thin and quacks like Donald Duck."]
    : ["Too low.", "The voice is a hollow growl."];
});

/** The picture: 0 to 1800 Hz. */
const W = 640;
const BASE = 140;
const x = (hz: number) => (hz / 1800) * W;
const height = (level: number) => 24 + 92 * level;
const list = (hz: number[]) => `${hz.slice(0, 3).join(", ")} Hz`;

/* The sound: only on a click, and never without Web Audio. */
const canPlay = ref(true);
const playing = shallowRef<{
  ctx: AudioContext;
  sound: ReturnType<typeof voice>;
  end: ReturnType<typeof setTimeout>;
}>();
onMounted(() => {
  canPlay.value = typeof AudioContext === "function";
});
function stop() {
  if (!playing.value) return;
  clearTimeout(playing.value.end);
  const { ctx, sound } = playing.value;
  sound.fade();
  setTimeout(() => void ctx.close(), 80);
  playing.value = undefined;
}
function toggle() {
  if (playing.value) return stop();
  const ctx = new AudioContext();
  playing.value = {
    ctx,
    sound: voice(ctx, shift.value),
    end: setTimeout(stop, VOICE_SECONDS * 1000 + 300),
  };
}
watch(shift, (hz) => playing.value?.sound.tune(hz));
onBeforeUnmount(stop);
</script>

<template>
  <LearnFigure stage="room">
    <template #answer>
      <p class="answer"><strong>{{ answer[0] }}</strong> {{ answer[1] }}</p>
    </template>
    <template #switch>
      <button v-if="canPlay" type="button" class="listen" @click="toggle">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path v-if="playing" d="M4 4h8v8H4Z" />
          <path v-else d="M4.5 2.5L13 8L4.5 13.5Z" />
        </svg>
        {{ playing ? "Stop" : "Listen" }}
      </button>
    </template>

    <svg :viewBox="`0 0 ${W} 175`" aria-hidden="true">
      <g v-for="t in tones" :key="t.hz">
        <path class="moved" :d="`M${x(t.hz)} ${BASE - height(t.level) + 1}H${x(t.heard)}`" />
        <rect
          class="belongs"
          :x="x(t.hz) - 6"
          :y="BASE - height(t.level)"
          width="12"
          :height="height(t.level)"
        />
        <rect
          class="heard"
          :x="x(t.heard) - 4"
          :y="BASE - height(t.level)"
          width="8"
          :height="height(t.level)"
        />
      </g>
      <path class="line" :d="`M0 ${BASE}H${W}`" />
      <text
        v-for="hz in [0, 500, 1000, 1500]"
        :key="hz"
        class="label"
        :x="hz ? x(hz) : 8"
        :y="BASE + 23"
        :text-anchor="hz ? 'middle' : 'start'"
      >
        {{ hz }}{{ hz === 1500 ? " Hz" : "" }}
      </text>
    </svg>

    <template #controls>
      <LabSlider
        v-model="shift"
        label="Tuning puts the voice"
        :min="-FURTHEST_HZ"
        :max="FURTHEST_HZ"
        :step="10"
        :text="where"
        :marks="[
          { at: -FURTHEST_HZ, label: 'too low' },
          { at: 0, label: 'in place' },
          { at: FURTHEST_HZ, label: 'too high' },
        ]"
      />
      <dl class="facts">
        <div>
          <dt>The voice's first tones</dt>
          <dd>{{ list(tones.map((t) => t.hz)) }}</dd>
        </div>
        <div>
          <dt>What you hear</dt>
          <dd>{{ list(tones.map((t) => t.heard)) }}</dd>
        </div>
      </dl>
    </template>
    <template #caption>
      Outlined: where the tones of an example voice belong. Green: where you hear them. “Listen”
      plays the example for ten seconds, and you can tune while it plays.
    </template>
  </LearnFigure>
</template>

<style scoped>
.belongs {
  fill: var(--vp-c-bg-soft);
  stroke: var(--vp-c-text-3);
  stroke-width: 1.5;
  stroke-dasharray: 3 3;
}
.heard {
  fill: var(--ex-likely);
}
.moved {
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-width: 2;
}
.listen {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  min-height: 34px;
  padding: 0 14px;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  color: var(--vp-c-text-1);
}
.listen:hover {
  background: var(--vp-c-brand-soft);
}
.listen svg {
  width: 13px;
  height: 13px;
  fill: var(--vp-c-brand-1);
}
@media (max-width: 639px) {
  .label {
    font-size: 23px !important;
    transform: translateY(4px);
  }
  .answer {
    min-height: 2.9em;
  }
}
</style>
