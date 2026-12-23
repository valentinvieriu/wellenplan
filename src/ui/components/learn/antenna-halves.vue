<script setup lang="ts">
// The other half of the antenna: the same radio alone on a table, in the hand,
// with a loose wire, and on a charger. The gains are those of the page "The
// telescopic antenna" (telescopic.md#ground), calculated, not measured.
import LearnFigure from "./learn-figure.vue";
import RodRadio from "./rod-radio.vue";

const WAYS = [
  { id: "alone", title: "Alone on a table", text: "Weak. Most of the signal is lost." },
  { id: "hand", title: "In your hand", text: "About 8 dB more. Your body is the other half." },
  { id: "wire", title: "With a loose wire", text: "About 7 dB more, with 3 m of wire." },
  { id: "charger", title: "On a charger", text: "More, and the charger's noise as well." },
] as const;
</script>

<template>
  <LearnFigure
    stage="room"
    caption="Below FM. Calculated for a 76 cm rod with assumed values for the ground side, not measured."
  >
    <ul class="ways">
      <li v-for="w in WAYS" :key="w.id">
        <svg viewBox="0 0 160 150" aria-hidden="true">
          <template v-if="w.id === 'hand'">
            <path class="thing" d="M66 112L60 151H100L94 112Z" />
            <rect class="thing" x="54" y="92" width="52" height="25" rx="11" />
          </template>
          <path v-else class="line" d="M12 105H148M24 105V142M136 105V142" />
          <path class="line" :d="w.id === 'hand' ? 'M4 142H50M110 142H156' : 'M4 142H156'" />
          <path
            v-if="w.id === 'wire'"
            class="wire"
            d="M106 96H142Q154 96 154 108V128Q154 138 144 138H52"
          />
          <template v-if="w.id === 'charger'">
            <path class="wire" d="M106 97H122" />
            <rect class="thing" x="122" y="90" width="18" height="14" rx="3" />
            <path class="noise-arc" d="M123 83A11 11 0 0 1 139 83M117 76A20 20 0 0 1 145 76" />
          </template>
          <RodRadio :x="80" :y="104" :rod="104" :scale="0.62" />
          <template v-if="w.id === 'hand'">
            <rect class="thing" x="49" y="85" width="9" height="24" rx="4.5" />
            <rect
              v-for="i in 3"
              :key="i"
              class="thing"
              x="100"
              :y="74 + i * 8"
              width="12"
              height="7.500"
              rx="3.700"
            />
          </template>
        </svg>
        <p><b>{{ w.title }}</b> {{ w.text }}</p>
      </li>
    </ul>
  </LearnFigure>
</template>

<style scoped>
.ways {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px 16px;
  margin: 0;
  padding: 14px 20px 18px;
  list-style: none;
}
.ways > li {
  margin: 0;
}
svg {
  display: block;
  width: 100%;
  height: auto;
}
.wire {
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-width: 2.5;
  stroke-linecap: round;
}
p {
  margin: 10px 0 0;
  font-size: 14px;
  line-height: 20px;
  color: var(--vp-c-text-2);
}
b {
  display: block;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
@media (max-width: 519px) {
  .ways {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 12px 16px 16px;
  }
}
</style>
