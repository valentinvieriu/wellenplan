<script setup lang="ts">
// Sends the connected radio to a frequency, and says when it is there. Shows
// nothing without a radio: neither connected nor known and plugged in.
import { computed } from "vue";
import { dialKey, setsMode, type TuneTarget } from "../../app/radio-tune.ts";
import type { RadioSession } from "../composables/use-radio.ts";
import { fmtLocal } from "../helpers.ts";
import { receives } from "../on-radio.ts";

const props = defineProps<{
  radio: RadioSession;
  target: TuneTarget;
  /** What is tuned to, for screen readers; also the tooltip of the small form. */
  name: string;
  /** Said beside the button, e.g. that the station is not on air yet. */
  remark?: string;
  /** Only an icon, for a row of a list. */
  small?: boolean;
}>();

const shown = computed(
  () =>
    !!props.radio.link?.tune &&
    (props.radio.connected || (props.radio.granted && !props.small)) &&
    receives(props.radio.receiver, props.target),
);
const key = computed(() => dialKey(props.target));
const going = computed(() => !!props.radio.tuning && dialKey(props.radio.tuning) === key.value);
/** The mode has to be set at the radio. */
const byHand = computed(() => {
  const { link } = props.radio;
  return !!link && !setsMode(link, props.target.mode);
});
const here = computed(() => {
  const { here: at, tuning, surveying } = props.radio;
  if (!at?.read || tuning || surveying || dialKey(at.status) !== key.value) return undefined;
  return byHand.value || at.status.mode === props.target.mode ? at : undefined;
});
/**
 * Another tuning gives way to this one; anything else has to finish first. The
 * button is only marked as disabled, so the keyboard stays on it; `radio.tune`
 * does nothing meanwhile.
 */
const blocked = computed(
  () => props.radio.connecting || (!!props.radio.busy && !props.radio.tuning),
);
const label = computed(() => {
  if (going.value) {
    return props.radio.progress.phase === "waiting"
      ? `Tuning in ${props.radio.seconds} s`
      : "Tuning…";
  }
  if (props.radio.connecting) return "Connecting…";
  if (!props.radio.connected) return "Connect and tune";
  return here.value ? "Tune again" : "Tune radio";
});
const note = computed(() =>
  [
    here.value && `The radio is here, read at ${fmtLocal(new Date(here.value.at))}.`,
    props.remark,
    byHand.value &&
      props.radio.here?.status.mode !== props.target.mode &&
      `Set ${props.target.mode} on the radio yourself.`,
  ]
    .filter(Boolean)
    .join(" "),
);
</script>

<template>
  <button
    v-if="shown && small"
    type="button"
    class="pl-btn quiet square"
    :class="{ here }"
    :aria-disabled="blocked || going || undefined"
    :aria-label="here ? `${name}: on the radio` : `Tune the radio to ${name}`"
    :title="here ? 'On the radio' : 'Tune the radio'"
    @click="radio.tune(target)"
  >
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="5.6" fill="none" stroke="currentColor" stroke-width="1.4" />
      <path d="M8 8 11 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
    </svg>
  </button>
  <div v-else-if="shown" class="tb">
    <button
      type="button"
      class="pl-btn"
      :class="{ primary: radio.connected && !here }"
      :aria-disabled="blocked || going || undefined"
      :title="blocked ? radio.activity : 'Tune the radio (T)'"
      @click="radio.tune(target)"
    >
      {{ label }}
    </button>
    <span v-if="note" class="pl-muted">{{ note }}</span>
  </div>
</template>

<style scoped>
.tb {
  display: flex;
  align-items: center;
  gap: 10px;
}
.tb .pl-btn {
  flex: none;
  min-width: 104px;
  font-variant-numeric: tabular-nums;
}
.here {
  color: var(--vp-c-brand-1);
}
</style>
