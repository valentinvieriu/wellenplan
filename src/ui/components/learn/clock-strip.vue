<script setup lang="ts">
// The schedule's clock above the listener's clock, one day long. The slot of
// the course's example stands still; in summer the clock in Munich is an hour
// further on, and a new schedule comes into force on the same day.
import { computed, ref } from "vue";
import Segmented from "../scene/segmented.vue";
import LearnFigure from "./learn-figure.vue";

const SLOT = [7, 9] as const;
/** The clock changes and the broadcasting seasons share their dates: the last Sundays of October and March. */
const SEASONS = {
  winter: {
    ahead: 1,
    schedule: "B26, with this line",
    span: "25 Oct 2026 to 28 Mar 2027",
  },
  summer: {
    ahead: 2,
    schedule: "A27: look the station up again",
    span: "28 Mar to 31 Oct 2027",
  },
} as const;
const season = ref<keyof typeof SEASONS>("winter");
const s = computed(() => SEASONS[season.value]);
const local = computed(() => SLOT.map((h) => `${String(h + s.value.ahead).padStart(2, "0")}:00`));

const at = (h: number) => `${(h / 24) * 100}%`;
/** Labels every three hours; the ticks of the local tape go on, because it slides. */
const HOURS = Array.from({ length: 9 }, (_, i) => i * 3);
const two = (h: number) => String(h).padStart(2, "0");
const ticks = (n: number) =>
  Array.from({ length: n + 1 }, (_, h) => `M${h} 0V${h % 3 ? 5 : 10}`).join("");
</script>

<template>
  <LearnFigure stage="room">
    <template #answer>
      <p class="answer">
        0700 to 0900 UTC is <strong>{{ local[0] }} to {{ local[1] }}</strong> in Munich.
      </p>
    </template>
    <template #switch>
      <Segmented
        v-model="season"
        label="Season"
        :options="[
          { value: 'winter', label: 'Winter' },
          { value: 'summer', label: 'Summer' },
        ]"
      />
    </template>

    <div class="clocks">
      <p class="name">UTC, the clock of every schedule</p>
      <div class="day">
        <div class="ruler utc">
          <svg viewBox="0 0 24 10" preserveAspectRatio="none" aria-hidden="true">
            <path :d="ticks(24)" />
          </svg>
          <span v-for="h in HOURS" :key="h" :style="{ left: at(h) }">{{ two(h) }}</span>
        </div>
        <div class="between">
          <span class="before" :style="{ right: at(24 - SLOT[0]) }">0700<br />{{ local[0] }}</span>
          <span class="after" :style="{ left: at(SLOT[1]) }">0900<br />{{ local[1] }}</span>
        </div>
        <div class="ruler yours">
          <div class="tape" :style="{ transform: `translateX(-${at(s.ahead)})` }">
            <i class="tomorrow" :style="{ left: at(24) }"></i>
            <svg viewBox="0 0 27 10" preserveAspectRatio="none" aria-hidden="true">
              <path :d="ticks(27)" />
            </svg>
            <span v-for="h in HOURS.slice(1)" :key="h" :style="{ left: at(h) }">{{ two(h) }}</span>
          </div>
        </div>
        <i class="slot" :style="{ left: at(SLOT[0]), right: at(24 - SLOT[1]) }"></i>
      </div>
      <p class="name yours">
        <span>Your clock in Munich: UTC + {{ s.ahead }}</span>
        <span class="next">next day</span>
      </p>
    </div>

    <template #controls>
      <dl class="facts">
        <div>
          <dt>Schedule</dt>
          <dd>{{ s.schedule }}</dd>
        </div>
        <div>
          <dt>Valid</dt>
          <dd>{{ s.span }}</dd>
        </div>
      </dl>
    </template>
  </LearnFigure>
</template>

<style scoped>
.clocks {
  --edge: 24px;
  padding: 16px var(--edge) 14px;
  font-variant-numeric: tabular-nums;
}
.name {
  display: flex;
  justify-content: space-between;
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 22px;
  color: var(--vp-c-text-1);
}
.name.yours {
  color: var(--vp-c-brand-1);
}
.next {
  font-weight: 500;
}
/* Both rulers and the slot share the same 24 hours, from edge to edge. */
.day,
.ruler {
  position: relative;
}
.ruler {
  height: 40px;
}
.ruler svg {
  position: absolute;
  left: 0;
  overflow: visible;
  width: 100%;
  height: 10px;
}
.ruler path {
  fill: none;
  stroke: currentcolor;
  stroke-width: 1.5;
  vector-effect: non-scaling-stroke;
}
.ruler span {
  position: absolute;
  width: 28px;
  margin-left: -14px;
  font-size: 12.5px;
  line-height: 18px;
  text-align: center;
}
.utc {
  border-bottom: 1.75px solid currentcolor;
  color: var(--vp-c-text-2);
}
.utc svg {
  bottom: 0;
  transform: scaleY(-1);
}
.utc span {
  bottom: 14px;
}
.ruler.yours {
  overflow: hidden;
  margin: 0 calc(-1 * var(--edge));
  padding: 0 var(--edge);
  color: var(--vp-c-brand-1);
}
.tape {
  position: relative;
  height: 100%;
  transition: transform 0.45s cubic-bezier(0.3, 0.6, 0.3, 1);
}
.tape::before {
  content: "";
  position: absolute;
  left: -10%;
  right: -30%;
  border-top: 1.75px solid currentcolor;
}
.tape svg {
  top: 0;
  width: calc(100% * 27 / 24);
}
.tape span {
  top: 14px;
}
.tomorrow {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 30%;
  background: var(--vp-c-brand-soft);
}
.between {
  position: relative;
  height: 58px;
}
.between span {
  position: absolute;
  top: 4px;
  padding: 0 7px;
  font-size: 14px;
  font-weight: 650;
  line-height: 25px;
}
.before {
  text-align: right;
}
/* The slot runs through both clocks. */
.slot {
  position: absolute;
  top: 24px;
  bottom: 24px;
  border: solid var(--ex-likely);
  border-width: 0 2px;
  background: var(--ex-likely-soft);
}
@media (prefers-reduced-motion: reduce) {
  .tape {
    transition: none;
  }
}
</style>
