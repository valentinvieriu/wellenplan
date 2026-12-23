<script setup lang="ts">
// The three homes of noise, side by side on one ground line: things in the
// house, the sky, and the receiver itself. What each sounds like and what
// helps against it.
import "../scene/sky.css";
import "./learn.css";

const KINDS = [
  {
    id: "home",
    title: "Your own home",
    sounds:
      "Buzz, hash or ticks that fade as you walk away. Usually the limit indoors, on shortwave and below.",
    helps: "Switch it off, keep your distance, use the battery.",
  },
  {
    id: "sky",
    title: "The sky",
    sounds:
      "An even hiss, and crackle from lightning, indoors and out. Strongest below about 10 MHz.",
    helps: "Another band or another hour.",
  },
  {
    id: "radio",
    title: "The radio itself",
    sounds:
      "A hiss that stays the same with the rod in or out. It counts on FM, where little else is left.",
    helps: "More antenna. Against a steady whistle, another frequency.",
  },
] as const;
</script>

<template>
  <ul class="learn kinds" role="list">
    <li v-for="k in KINDS" :key="k.id">
      <span class="ground">
        <svg viewBox="0 0 200 92" aria-hidden="true">
          <template v-if="k.id === 'home'">
            <rect class="thing" x="26" y="58" width="24" height="33" rx="4" />
            <path class="line" d="M33 58V50M43 58V50M38 91" />
            <path class="noise-arc" d="M28 40A15 15 0 0 1 48 40M22 32A25 25 0 0 1 54 32" />
            <path class="line" d="M136 91H166M151 91L159 48L129 14" />
            <path class="lamp" d="M122 5L136 18L120 45L92 19Z" />
            <path class="noise-arc" d="M96 48A30 30 0 0 1 82 33M91 57A41 41 0 0 1 71 38" />
          </template>
          <template v-else-if="k.id === 'sky'">
            <path
              class="cloud"
              d="M66 46a13 13 0 0 1 2-25.8a20 20 0 0 1 38-4.4a16 16 0 0 1 25 12.8a9.5 9.5 0 0 1-1.5 17.4Z"
            />
            <path class="bolt" d="M100 40L87 62H98L91 84L112 55H101L108 40Z" />
            <path class="noise-arc" d="M66 58A22 22 0 0 0 66 84M55 52A34 34 0 0 0 55 90" />
            <path class="noise-arc" d="M134 58A22 22 0 0 1 134 84M145 52A34 34 0 0 1 145 90" />
          </template>
          <template v-else>
            <path class="rod" d="M58 32L30 6" />
            <rect class="thing" x="44" y="32" width="112" height="59" rx="7" />
            <rect class="screen" x="53" y="41" width="68" height="41" rx="3" />
            <path
              class="hash"
              d="M57 62L60 55L63 68L66 58L69 65L72 52L75 70L78 59L81 66L84 54L87 67L90 57L93 71L96 60L99 65L102 53L105 68L108 58L111 64L114 56L117 62"
            />
            <circle class="thing" cx="138" cy="61.5" r="9" />
          </template>
        </svg>
      </span>
      <strong>{{ k.title }}</strong>
      <span>{{ k.sounds }}</span>
      <span class="helps">{{ k.helps }}</span>
    </li>
  </ul>
</template>

<style scoped>
.kinds {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 24px 0 28px;
  padding: 0;
  list-style: none;
}
.kinds > li {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding-right: 20px;
  font-size: 15px;
  line-height: 23px;
  color: var(--vp-c-text-2);
}
.ground {
  margin: 0 -20px 12px 0;
  border-bottom: 2px solid var(--vp-c-text-1);
}
svg {
  display: block;
  width: 100%;
  max-width: 200px;
  height: auto;
}
strong {
  font-size: 16px;
  font-weight: 650;
  line-height: 24px;
  color: var(--vp-c-text-1);
}
.helps {
  margin-top: 6px;
  font-weight: 500;
  color: var(--vp-c-text-1);
}
.lamp {
  fill: #facc15;
  stroke: var(--vp-c-text-1);
  stroke-width: 1.75;
  stroke-linejoin: round;
}
.dark .lamp {
  stroke: #1f2937;
}
.cloud {
  fill: #a9b6cf;
}
.bolt {
  fill: #facc15;
}
.rod {
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-width: 4;
  stroke-linecap: round;
}
.screen {
  fill: #10141c;
}
.hash {
  fill: none;
  stroke: #ff6a61;
  stroke-width: 1.75;
  stroke-linejoin: round;
}
@media (max-width: 639px) {
  .kinds {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 22px;
  }
  .kinds > li {
    display: grid;
    grid-template-columns: 104px minmax(0, 1fr);
    column-gap: 16px;
    padding: 0;
  }
  .ground {
    grid-row: 1 / span 3;
    align-self: start;
    margin: 6px 0 0;
  }
  .kinds > li > :not(.ground) {
    grid-column: 2;
  }
}
</style>
