<script setup lang="ts">
// The colour of the sky follows the sun at the listener's selected time.
import TxMast from "./tx-mast.vue";
import "./sky.css";

defineProps<{ phase: "day" | "dusk" | "night"; lightning: boolean }>();
</script>

<template>
  <div class="radio-sky">
    <div class="sky" :class="phase">
      <svg viewBox="0 0 142 122" aria-hidden="true">
        <g v-if="lightning">
          <path
            fill="var(--sky-ink-2)"
            opacity=".55"
            d="M56 42a10 10 0 1 1 0-20a15 15 0 0 1 29-3a12 12 0 0 1 15 13a6 6 0 1 1 0 12Z"
          />
          <path fill="#fbbf24" d="M76 33 60 54h10l-6 15 22-24H75l7-12Z" />
        </g>
        <g v-else-if="phase === 'night'" fill="#fff">
          <path d="M65 14a12 12 0 1 0 10 19A14 14 0 0 1 65 14Z" />
          <path d="M113 12v6m-3-3h6M34 34v5m-2.5-2.5h5" stroke="white" opacity=".8" />
          <circle
            v-for="([x, y], i) of [
              [22, 15],
              [8, 60],
              [50, 56],
              [88, 26],
              [130, 42],
              [123, 68],
              [65, 75],
              [25, 83],
            ]"
            :key="i"
            :cx="x"
            :cy="y"
            r="1"
          />
        </g>
        <g v-else :transform="`translate(58 ${phase === 'day' ? 34 : 83})`" fill="#ffb534">
          <circle r="23" opacity=".2" />
          <circle r="17" opacity=".4" />
          <circle r="12" fill="#ffcf56" />
        </g>
        <path
          fill="var(--earth-line)"
          opacity=".6"
          d="M0 122 42 94 52 96 76 77 103 98 142 65V122Z"
        />
        <path fill="var(--earth)" d="M6 122 64 102 93 98 118 92 142 102V122Z" />
        <path fill="none" stroke="var(--earth-line)" d="M6 122 64 102 93 98 118 92 142 102" />
        <TxMast :x="102" :y="96" :scale="1.45" />
        <path
          d="M87 47a21 21 0 0 0 0 28M117 47a21 21 0 0 1 0 28"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          opacity=".55"
        />
      </svg>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.sky {
  position: relative;
  padding: 14px min(32%, 130px) 16px 16px;
  min-height: 122px;
}
svg {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 35%;
  max-width: 142px;
}
</style>
