<script setup lang="ts">
// One recommended station. Everything but the reason comes from the schedule.
import { computed } from "vue";
import type { Slot } from "../../domain/types.ts";
import { focusSample, LEVEL_LABEL, langShort } from "../../ui/helpers.ts";
import { hhmm } from "../format.ts";
import { onAirAt, type StationPick } from "../picks.ts";

const props = defineProps<{
  pick: StationPick;
  /** The time the answer is about. */
  at: Date;
  /** Language names of the schedule. */
  languages: Readonly<Record<string, string>>;
  inList: boolean;
}>();
defineEmits<{ select: [slot: Slot]; add: [slot: Slot] }>();

const b = computed(() => props.pick.slot.broadcast);
const name = computed(() => `${b.value.khz} ${b.value.station}`);
const when = computed(() => {
  const s = props.pick.slot;
  if (onAirAt(s, props.at)) return s.end ? `until ${hhmm(s.end)}` : "all day";
  return s.end ? `${hhmm(s.from)} to ${hhmm(s.end)}` : `from ${hhmm(s.from)}`;
});
const now = computed(() => focusSample(props.pick.slot.samples, props.at)?.prediction);
</script>

<template>
  <li class="as-card">
    <button
      type="button"
      class="as-cardmain"
      title="Show in Details"
      @click="$emit('select', pick.slot)"
    >
      <span class="as-khz">{{ b.khz }}</span>
      <span class="as-cardtext">
        <span class="as-station"> <b>{{ b.station }}</b> {{ langShort(languages, b.lang) }} </span>
        <span v-if="pick.reason" class="as-reason">{{ pick.reason }}</span>
      </span>
      <span class="as-cardside">
        <span>{{ when }}</span>
        <span v-if="now" class="as-level" :class="`as-${now.level}`">
          {{ LEVEL_LABEL[now.level] }} {{ Math.round(now.score) }}
        </span>
      </span>
    </button>
    <button
      type="button"
      class="as-add"
      :aria-disabled="inList"
      :aria-label="inList ? `${name} is in my list` : `Add ${name} to my list`"
      :title="inList ? 'In my list' : 'Add to my list'"
      @click="inList || $emit('add', pick.slot)"
    >
      <span aria-hidden="true">{{ inList ? "✓" : "+" }}</span>
    </button>
  </li>
</template>
