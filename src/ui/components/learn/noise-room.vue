<script setup lang="ts">
// The room at home with things to switch off: a charger, a USB cable, an LED
// lamp, the radio's place, and 3 m of wire to try instead. The station stays
// the same; what changes is the noise it has to stand out of. The levels and
// rules are the example in ../../noise-room.ts, not measurements.
import { computed, reactive } from "vue";
import { inWords, readRoom, type Room, type Source } from "../../noise-room.ts";
import RadioSet from "../scene/radio-set.vue";
import Segmented from "../scene/segmented.vue";
import LearnFigure from "./learn-figure.vue";

const CONTROLS = [
  { key: "charger", label: "Phone charger", on: "plugged in", off: "out", first: "on" },
  { key: "usb", label: "USB cable", on: "plugged in", off: "out", first: "on" },
  { key: "lamp", label: "LED lamp", on: "on", off: "off", first: "on" },
  { key: "window", label: "Radio at the", on: "window", off: "desk", first: "off" },
  { key: "wire", label: "3 m of wire", on: "on", off: "off", first: "off" },
] as const satisfies readonly (Record<string, string> & { key: keyof Room })[];
const NAMES: Record<Source, string> = {
  charger: "the charger",
  usb: "the USB cable",
  lamp: "the lamp",
};

type Choice = Record<keyof Room, "on" | "off">;
const start = Object.fromEntries(CONTROLS.map((c) => [c.key, c.first])) as Choice;
const choice = reactive<Choice>({ ...start });
const room = computed<Room>(() => ({
  charger: choice.charger === "on",
  usb: choice.usb === "on",
  lamp: choice.lamp === "on",
  window: choice.window === "on",
  wire: choice.wire === "on",
}));
const now = computed(() => readRoom(room.value));
const two = (n: number) => String(n).padStart(2, "0");
const why = computed(() => {
  const { loudest, clearness } = now.value;
  const noise = loudest
    ? `Loudest noise: ${NAMES[loudest]}.`
    : "The rest is the sky and the radio.";
  if (!room.value.wire) return noise;
  const gain = clearness - readRoom({ ...room.value, wire: false }).clearness;
  return `${noise} The wire wins ${gain} dB.`;
});

// ---------------------------------------------------------------- the room
/** Where the radio stands, and the tip of its rod. */
const SCALE = 1.95;
const at = computed(() => (room.value.window ? { x: 102, y: 172 } : { x: 217, y: 190 }));
const tip = computed(() => ({ x: at.value.x - 8.5 * SCALE, y: at.value.y - 26 * SCALE }));
/** Noise from a source towards the rod: fewer arcs from further away. */
function arcs(x: number, y: number, from: number, count: number): string {
  const angle = Math.atan2(tip.value.y - y, tip.value.x - x);
  const point = (r: number, turn: number) =>
    `${(x + r * Math.cos(angle + turn)).toFixed(1)} ${(y + r * Math.sin(angle + turn)).toFixed(1)}`;
  return Array.from({ length: count }, (_, i) => {
    const r = from + i * 10;
    return `M${point(r, -0.55)}A${r} ${r} 0 0 1 ${point(r, 0.55)}`;
  }).join("");
}
const cable = computed(() =>
  room.value.window
    ? "M127 164C164 164 148 227 184 227H312C344 227 322 186.5 339 186.5"
    : "M242 180C260 180 252 214 278 214H312C338 214 324 186.5 339 186.5",
);
/** The station: a wave from outside to the tip of the rod. */
const wave = computed(() => {
  const [x0, y0] = [-10, 52];
  const [dx, dy] = [tip.value.x - 3 - x0, tip.value.y - 2 - y0];
  const length = Math.hypot(dx, dy);
  const points: string[] = [];
  for (let d = 0; d <= length; d += 1.5) {
    const s = 5 * Math.min(1, (length - d) / 24) * Math.sin((d / 13) * Math.PI * 2);
    points.push(
      `${(x0 + (dx * d - dy * s) / length).toFixed(1)} ${(y0 + (dy * d + dx * s) / length).toFixed(1)}`,
    );
  }
  return `M${points.join("L")}`;
});

// ------------------------------------------------- the noise and the station
const PX = 2.9;
const BOTTOM = 152;
const height = (level: number) => BOTTOM - level * PX;
/** The surface of the noise: the same small teeth in every state. */
const teeth = Array.from(
  { length: 170 },
  (_, i) => `${i * 4} ${[1, -2, 2, -3, 0, -1, 3, -2, 1][(i * 5) % 9]}`,
).join("L");
</script>

<template>
  <LearnFigure stage="room">
    <template #answer>
      <p class="answer"><strong>{{ inWords(now.clearness) }}.</strong> {{ why }}</p>
    </template>

    <div class="scene">
      <div class="sky day">
        <svg
          viewBox="0 0 498 254"
          role="img"
          aria-label="A house in section. A station's signal comes in from the left to a radio with a rod. On the desk and the wall: a phone charger, a laptop with a USB cable to the radio, and an LED lamp, each sending noise to the rod while it is on."
        >
          <path class="earth" d="M-4 240H502V258H-4Z" />
          <path class="inside" d="M34 240V87.4L249 10L464 87.4V240Z" />
          <path class="line" d="M14 94.6L249 10L484 94.6M34 88V240M464 88V240" />
          <!-- window and sill, desk -->
          <rect class="pane" x="60" y="96" width="84" height="76" />
          <path class="line" d="M60 96H144V172H60ZM102 96V172M52 172H152" />
          <g transform="translate(452 190) scale(1.15) translate(-442 -190)">
            <path class="line" d="M202 190H442M218 190V233M426 190V233" />
            <!-- socket, charger, phone -->
            <rect class="thing" x="285" y="112" width="24" height="24" rx="4" />
            <template v-if="room.charger">
              <path class="line" d="M297 134C297 162 330 158 320 186" />
              <rect class="thing" x="289" y="116" width="16" height="20" rx="3" />
            </template>
            <path v-else class="line holes" d="M293 124H293.1M301 124H301.1" />
            <rect class="thing" x="284" y="183" width="36" height="7" rx="2.5" />
            <!-- laptop -->
            <rect class="thing" x="348" y="152" width="48" height="32" rx="3" />
            <path class="thing" d="M342 190L348 184H396L402 190Z" />
            <!-- lamp -->
            <path class="line" d="M412 190H438M425 190L433 142L399 102" />
            <path class="thing" :class="{ lit: room.lamp }" d="M393 92L407 105L391 132L363 106Z" />
          </g>
          <!-- noise on its way -->
          <path
            v-if="room.charger"
            class="noise-arc"
            :d="arcs(285, 116, 25, room.window ? 2 : 3)"
          />
          <path v-if="room.lamp" class="noise-arc" :d="arcs(385, 100, 38, room.window ? 1 : 2)" />
          <template v-if="room.usb">
            <path class="line" :d="cable" />
            <path class="noise-arc creeping" :d="cable" />
          </template>
          <!-- the station, the wire, the radio -->
          <path class="ray likely wave" :d="wave" />
          <path
            v-if="room.wire"
            class="wire"
            :d="room.window ? `M${tip.x} ${tip.y}L78 84L200 70` : `M${tip.x} ${tip.y}L192 70L72 84`"
          />
          <RadioSet :x="at.x" :y="at.y" :scale="SCALE" />
        </svg>
      </div>

      <div class="display readout">
        <div class="says">
          <p class="signal">
            SIGNAL:<span class="strength">{{ two(now.strength) }}</span>/<span class="clearness">{{
              two(now.clearness)
            }}</span>
          </p>
          <p class="key">
            <span class="strength">strength</span> / <span class="clearness">clearness</span>
          </p>
        </div>
        <svg aria-hidden="true">
          <g class="moves" :style="{ transform: `translateY(${height(now.station)}px)` }">
            <rect class="station" x="16" y="0" width="44" height="160" />
            <path class="gap" d="M70 1H78M74 1V160" />
            <text class="station-word" x="16" y="-6">station</text>
          </g>
          <g class="moves" :style="{ transform: `translateY(${height(now.floor)}px)` }">
            <path class="flood" :d="`M-4 160V0L${teeth}L700 160Z`" />
            <path class="surface" :d="`M${teeth}`" />
            <text x="16" y="20">noise floor {{ now.floor }}</text>
            <text class="gap-word" x="84" y="-7">{{ now.clearness }} dB</text>
          </g>
        </svg>
      </div>
    </div>

    <template #controls>
      <div class="switches">
        <div v-for="c in CONTROLS" :key="c.key" class="switch">
          <span>{{ c.label }}</span>
          <Segmented
            v-model="choice[c.key]"
            :label="c.label"
            :options="
              c.first === 'on'
                ? [
                    { value: 'on', label: c.on },
                    { value: 'off', label: c.off },
                  ]
                : [
                    { value: 'off', label: c.off },
                    { value: 'on', label: c.on },
                  ]
            "
          />
        </div>
        <button type="button" class="back" @click="Object.assign(choice, start)">
          Put everything back
        </button>
      </div>
    </template>
    <template #caption>
      Made-up but typical-looking numbers; yours will differ. The rules: all noises add up as
      powers, the window takes 10 dB off the charger and the lamp, the wire adds 10 dB to the
      station and to all noise from outside the radio.
    </template>
  </LearnFigure>
</template>

<style scoped>
/* Two lines on a phone, so that the picture stays where it is. */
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
.scene {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 196px;
}
.inside {
  fill: var(--vp-c-bg-soft);
}
.pane {
  fill: var(--sky-low);
}
.wave {
  stroke-width: 2;
}
.lit {
  fill: #facc15;
}
.dark .lit {
  stroke: #1f2937;
}
.holes {
  stroke-width: 3;
}
.creeping {
  stroke-width: 4.5;
  stroke-dasharray: 0.1 10;
}
.wire {
  fill: none;
  stroke: var(--set, #0f766e);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* The reading, in the colours of the radio's plot. */
.readout {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.says {
  padding: 16px 16px 0;
}
.readout p {
  margin: 0;
}
.signal {
  font: 700 21px/28px var(--mono);
  white-space: nowrap;
}
.key {
  font-size: 13px;
  line-height: 20px;
  color: var(--display-dim);
}
.strength {
  color: var(--display-green);
}
.clearness {
  color: var(--display-yellow);
}
.readout svg {
  display: block;
  width: 100%;
  height: 152px;
}
.readout text {
  font-size: 13px;
  font-weight: 600;
  fill: #fff;
}
.readout .station-word {
  fill: var(--display-green);
}
.readout .gap-word {
  fill: var(--display-yellow);
}
.station {
  fill: var(--display-green);
}
.gap {
  fill: none;
  stroke: var(--display-yellow);
  stroke-width: 2;
}
.flood {
  fill: #7a1a1a;
}
.surface {
  fill: none;
  stroke: #ff6a61;
  stroke-width: 2;
  stroke-linejoin: round;
}
.moves {
  transition: transform 0.4s ease-out;
}
@media (prefers-reduced-motion: reduce) {
  .moves {
    transition: none;
  }
}

.switches {
  display: grid;
  grid-template-rows: repeat(3, auto);
  grid-auto-flow: column;
  gap: 10px 32px;
  justify-content: space-between;
}
.switch {
  display: grid;
  grid-template-columns: 112px auto;
  gap: 12px;
  align-items: center;
  justify-content: start;
  font-size: 15px;
  font-weight: 500;
  line-height: 24px;
}
.back {
  justify-self: start;
  font-size: 15px;
  font-weight: 500;
  line-height: 24px;
  text-decoration: underline;
  text-decoration-color: var(--vp-c-brand-1);
  text-underline-offset: 4px;
  color: var(--vp-c-brand-1);
}
@media (max-width: 639px) {
  .scene {
    grid-template-columns: minmax(0, 1fr);
  }
  .says {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    padding-top: 12px;
  }
  .switches {
    grid-template-rows: none;
    grid-auto-flow: row;
    justify-content: stretch;
  }
  .switch {
    justify-content: space-between;
  }
}
</style>
