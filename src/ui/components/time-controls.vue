<script setup lang="ts">
// The selected time in the top bar: half an hour back or on, any time in the
// next days, now, or one of the evening hours.
import { computed, ref, watch } from "vue";
import type { Window } from "../../domain/types.ts";
import { dateTimeInputValue, fmtDay, fmtLocal, fmtUtc } from "../helpers.ts";
import PopButton from "./pop-button.vue";

const props = defineProps<{
  window: Window;
  at: Date;
  /** The selected time follows the clock. */
  live: boolean;
  now: Date;
}>();
const emit = defineEmits<{ "update:at": [Date]; live: []; jump: [Date] }>();

const MIN = 60_000;
const DAY = 86_400_000;
const EVENING = [18, 20, 22];
const step = (m: number) => emit("update:at", new Date(props.at.getTime() + m * MIN));

const weekday = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "short" });
const dayOf = (d: Date) => (d.toDateString() === props.now.toDateString() ? "" : weekday(d));

/** The next time the clock shows each hour, soonest first. */
const jumps = computed(() =>
  EVENING.map((h) => {
    const d = new Date(props.now);
    d.setHours(h, 0, 0, 0);
    if (d <= props.now) d.setDate(d.getDate() + 1);
    return d;
  }).toSorted((a, b) => a.getTime() - b.getTime()),
);

/** "now", "in 3 h", "40 min ago": how far the selected time is from the clock. */
const relative = computed(() => {
  const m = Math.round((props.at.getTime() - props.now.getTime()) / MIN);
  if (props.live || m === 0) return "now";
  const a = Math.abs(m);
  const text =
    a < 60
      ? `${a} min`
      : a < 24 * 60
        ? `${(Math.round(a / 30) / 2).toString().replace(".5", "½")} h`
        : `${Math.round(a / (24 * 60))} d`;
  return m > 0 ? `in ${text}` : `${text} ago`;
});

const open = ref(false);
const draft = ref("");
watch(open, (o) => {
  if (o) draft.value = dateTimeInputValue(props.at);
});
const minPick = computed(() => dateTimeInputValue(new Date(props.now.getTime() - DAY)));
const maxPick = computed(() => dateTimeInputValue(new Date(props.now.getTime() + 6 * DAY)));
function go(close: () => void) {
  const d = new Date(draft.value);
  if (Number.isNaN(d.getTime())) return;
  emit("jump", d);
  close();
}
</script>

<template>
  <div class="tc">
    <button type="button" class="pl-btn" aria-label="30 minutes earlier" @click="step(-30)">
      &minus;30
    </button>
    <PopButton v-model:open="open" label="Choose a time" btn-class="pl-btn clock">
      <template #trigger>
        <span class="sr">Selected time:</span>
        <b class="pl-mono"
          ><template v-if="dayOf(at)">{{ dayOf(at) }} </template>{{ fmtLocal(at) }}</b
        >
        <span class="pl-muted">{{ relative }}</span>
        <span class="pl-caret" aria-hidden="true" />
      </template>
      <template #default="{ close }">
        <form class="pick" @submit.prevent="go(close)">
          <label
            >Day and time
            <input
              v-model="draft"
              class="pl-input"
              type="datetime-local"
              :min="minPick"
              :max="maxPick"
              required
          /></label>
          <button type="submit" class="pl-btn primary">Go</button>
        </form>
        <p class="pl-muted">
          {{ fmtLocal(at) }} here is {{ fmtUtc(at) }} UTC. The plan covers {{ fmtDay(window.from) }}
          {{ fmtLocal(window.from) }} to {{ fmtDay(window.to) }} {{ fmtLocal(window.to) }}. Weather
          follows these hours; the solar numbers are today's.
        </p>
      </template>
    </PopButton>
    <button type="button" class="pl-btn" aria-label="30 minutes later" @click="step(30)">
      +30
    </button>
    <div class="jumps" role="group" aria-label="Jump to">
      <button type="button" class="pl-btn" :aria-pressed="live" @click="emit('live')">Now</button>
      <button
        v-for="d in jumps"
        :key="d.getTime()"
        type="button"
        class="pl-btn"
        :aria-pressed="!live && at.getTime() === d.getTime()"
        @click="emit('jump', d)"
      >
        <template v-if="dayOf(d)">{{ dayOf(d) }} </template>{{ fmtLocal(d) }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.tc,
.jumps {
  display: flex;
  align-items: center;
  gap: 6px;
}
.jumps {
  gap: 4px;
  margin-left: 8px;
}
.tc :deep(.clock) {
  height: 36px;
  gap: 9px;
}
.tc :deep(.clock b) {
  font-size: 19px;
  letter-spacing: -0.3px;
}
.pick {
  display: flex;
  align-items: end;
  gap: 8px;
}
.pick label {
  display: grid;
  flex: 1;
  gap: 2px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
</style>
