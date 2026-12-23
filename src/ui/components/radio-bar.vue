<script setup lang="ts">
// The connected radio, in a bar over the planner: where it is, what the plan
// has there, its signal, and what the two can do together. The planner shows
// it only while there is a radio, or something to say about one.
import { computed, nextTick, ref, watch } from "vue";
import type { RadioSession } from "../composables/use-radio.ts";
import { fmtLocal } from "../helpers.ts";

const props = defineProps<{
  radio: RadioSession;
  /** The station the plan has where the radio is. */
  station?: string;
  /** "SW2 (12)": what a check of the band would visit; absent when there is nothing to check. */
  check?: { readonly label: string; readonly count: number };
}>();
const follow = defineModel<boolean>("follow", { required: true });
const emit = defineEmits<{ show: []; what: []; check: [] }>();

/** Where the radio is, or where it is on its way to. */
const dial = computed(() => {
  const at = props.radio.tuning ?? props.radio.here?.status;
  if (!at) return undefined;
  const fm = at.mode === "FM";
  return {
    value: fm ? (at.khz / 1000).toFixed(2) : String(Math.round(at.khz)),
    unit: fm ? "MHz" : "kHz",
  };
});
const status = computed(() => props.radio.here?.status);
const waiting = computed(() => !!props.radio.busy && props.radio.progress.phase === "waiting");
/** Without the countdown, which a screen reader would read out every second. */
const state = computed(() => {
  const { tuning, here, busy } = props.radio;
  if (tuning) return here?.read === false && !waiting.value ? "checking" : "tuning";
  if (busy) return busy;
  return here?.read ? `read at ${fmtLocal(new Date(here.at))}` : "";
});
/** Live in AM; elsewhere the radio tells only when it is asked. */
const signal = computed(() => {
  const { signal: live, here } = props.radio;
  if (live) return { snr: live.snr, rssi: live.rssi, live: true };
  const s = here?.read ? here.status : undefined;
  return s?.snr === undefined ? undefined : { snr: s.snr, rssi: s.rssi, live: false };
});
/** A full meter is a strong, clean station. */
const FULL_SNR = 30;

// Check and Stop take each other's place: the keyboard goes along.
const bar = ref<HTMLElement>();
const checkButton = ref<HTMLElement>();
const stopButton = ref<HTMLElement>();
watch(
  () => !!props.radio.surveying,
  async (on) => {
    if (!bar.value?.contains(document.activeElement)) return;
    await nextTick();
    (on ? stopButton : checkButton).value?.focus();
  },
);

const message = computed(() => {
  if (props.radio.connected) return props.radio.error || props.radio.note;
  if (props.radio.lost)
    return "The radio is no longer connected. It stays on its frequency, and the planner works on without it.";
  return props.radio.error;
});
</script>

<template>
  <section ref="bar" class="rb" aria-label="Radio">
    <div v-if="radio.connected" class="line">
      <span class="dot" aria-hidden="true" />
      <template v-if="radio.surveying">
        <span class="at">
          Checking <b class="pl-mono">{{ dial?.value }}</b> {{ dial?.unit }}
          <span class="pl-muted"
            >{{ radio.surveying.index + 1 }} of {{ radio.surveying.total }}</span
          >
        </span>
        <progress :value="radio.surveying.index" :max="radio.surveying.total" />
        <span class="grow pl-muted">Leave the radio's knob alone.</span>
        <button ref="stopButton" type="button" class="pl-btn chip" @click="radio.endSurvey">
          Stop
        </button>
      </template>
      <template v-else>
        <span v-if="dial" class="at">
          <b class="pl-mono">{{ dial.value }}</b> {{ dial.unit }}
          <span v-if="status && !radio.tuning" class="pl-muted">{{
            [...new Set([status.mode, status.band])].filter(Boolean).join(", ")
          }}</span>
        </span>
        <button
          v-if="station && !radio.tuning"
          type="button"
          class="pl-link name"
          title="Show it in the plan"
          @click="emit('show')"
        >
          {{ station }}
        </button>
        <span
          v-if="signal && !radio.tuning"
          class="sig"
          :title="`Signal-to-noise ${signal.snr} dB, strength ${signal.rssi} dBµV, ${signal.live ? 'live from the radio' : 'when it was last read'}`"
        >
          <span class="m" aria-hidden="true"
            ><i :style="{ width: `${Math.min(100, (signal.snr / FULL_SNR) * 100)}%` }"
          /></span>
          SNR {{ signal.snr }}
        </span>
        <span class="grow pl-muted state">
          <span role="status">{{ state }}</span>
          <span v-if="waiting" aria-hidden="true"> in {{ radio.seconds }} s</span>
        </span>
        <button
          type="button"
          class="pl-btn chip"
          :aria-disabled="!!radio.busy || undefined"
          title="You turned the knob and hear something: find it in the plan (W)"
          @click="emit('what')"
        >
          What is this?
        </button>
        <button
          v-if="check"
          ref="checkButton"
          type="button"
          class="pl-btn chip"
          :aria-disabled="!!radio.busy || undefined"
          :title="`Tune through the ${check.count} best stations on ${check.label} and note the signal of each. About ${Math.max(1, Math.round((check.count * 5 + 12) / 60))} min, and you will hear it.`"
          @click="emit('check')"
        >
          Check {{ check.label }}
        </button>
        <label title="The radio goes to every station you pick, once it is on air">
          <input v-model="follow" type="checkbox" /> Follow my selection
        </label>
        <button type="button" class="pl-btn quiet chip" @click="radio.disconnect">
          Disconnect
        </button>
      </template>
    </div>
    <div v-else-if="radio.connecting" class="line" role="status">Connecting to the radio…</div>
    <div
      v-if="message"
      class="line msg"
      :class="{ bad: radio.error && !radio.lost }"
      :role="radio.error && !radio.lost ? 'alert' : 'status'"
    >
      <span class="grow">{{ message }}</span>
      <button
        v-if="!radio.connected && radio.granted"
        type="button"
        class="pl-btn chip"
        @click="radio.connect()"
      >
        Connect again
      </button>
      <button
        type="button"
        class="pl-btn quiet square"
        aria-label="Close this message"
        @click="radio.dismiss"
      >
        <span aria-hidden="true">&times;</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.rb {
  flex: none;
  border-bottom: 1px solid var(--line);
}
.line {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 40px;
  padding: 4px 14px;
}
.line + .line {
  border-top: 1px solid var(--line);
}
.dot {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ex-likely);
}
.at {
  white-space: nowrap;
}
.at b {
  font-size: 16px;
}
.name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sig {
  display: flex;
  align-items: center;
  gap: 7px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.m {
  width: 48px;
  height: 6px;
  border-radius: 3px;
  background: var(--vp-c-divider);
  overflow: hidden;
}
.m i {
  display: block;
  height: 100%;
  background: var(--vp-c-brand-1);
  transition: width 0.3s;
}
.grow {
  flex: 1;
  min-width: 0;
}
.state {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
label {
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  cursor: pointer;
}
input {
  accent-color: var(--vp-c-brand-1);
}
progress {
  width: 120px;
  height: 6px;
  accent-color: var(--vp-c-brand-1);
}
.msg {
  background: var(--soft);
}
.msg.bad {
  background: var(--ex-possible-fill);
  color: var(--ex-possible-text);
}
@media (max-width: 1000px) {
  .line {
    flex-wrap: wrap;
  }
}
</style>
