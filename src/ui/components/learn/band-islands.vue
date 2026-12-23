<script setup lang="ts">
// Shortwave from 2 to 30 MHz, folded into three strips that each cover the
// same factor of 2.4: the 14 broadcast bands as green islands between
// amateurs, CB and other services, and their exact limits as text below.
import { NEIGHBOURS, SHORTWAVE_BANDS, placeBetween } from "../../spectrum.ts";
import { MOON, SUN } from "../scene/glyphs.ts";
import LearnFigure from "./learn-figure.vue";

const FIRST = 2150;
const FACTOR = 2.4;
const ROWS = [
  { sign: MOON, says: "After dark", mhz: [2.5, 3, 4, 5] },
  {
    sign: "",
    says: "49 and 41 m after dark, 31 m around sunrise and sunset, 25 m by day",
    mhz: [6, 7, 8, 9, 10, 12],
  },
  { sign: SUN, says: "By day, the last three only with an active sun", mhz: [13, 15, 20, 25, 29] },
].map((row, i) => {
  const from = FIRST * FACTOR ** i;
  const to = from * FACTOR;
  const inRow = (r: { fromKhz: number; toKhz: number }) => r.fromKhz < to && r.toKhz > from;
  const span = (r: { fromKhz: number; toKhz: number }) => {
    const at = Math.max(0, placeBetween(r.fromKhz, from, to));
    return { "--at": at, "--wide": Math.min(1, placeBetween(r.toKhz, from, to)) - at };
  };
  return {
    ...row,
    marks: row.mhz.map((mhz) => ({ mhz, "--at": placeBetween(mhz * 1000, from, to) })),
    others: NEIGHBOURS.filter(inRow).map((n) => ({ user: n.user, style: span(n) })),
    bands: SHORTWAVE_BANDS.filter(inRow).map((b) => ({ ...b, style: span(b) })),
    example: i === 2 ? placeBetween(17_490, from, to) : undefined,
  };
});
</script>

<template>
  <LearnFigure stage="display">
    <div class="islands">
      <section v-for="row in ROWS" :key="row.says">
        <p class="when">
          <svg v-if="row.sign" viewBox="0 0 16 16" aria-hidden="true"><path :d="row.sign" /></svg>
          {{ row.says }}
        </p>
        <div class="strip" aria-hidden="true">
          <i v-for="(o, i) in row.others" :key="i" :class="o.user" :style="o.style"></i>
          <b v-for="b in row.bands" :key="b.id" :style="b.style">
            <span>{{ b.label.replace(" m", "") }}<small> m</small></span>
          </b>
          <em v-if="row.example" :style="{ '--at': row.example }"></em>
          <span v-for="m in row.marks" :key="m.mhz" class="mark" :style="m">{{ m.mhz }}</span>
        </div>
        <dl>
          <div v-for="b in row.bands" :key="b.id">
            <dt>{{ b.label }}</dt>
            <dd>{{ b.fromKhz }} to {{ b.toKhz }}</dd>
          </div>
        </dl>
      </section>
    </div>
    <template #caption>
      <span class="legend">
        <span><i class="broadcast"></i>broadcasters, limits in kHz</span>
        <span><i class="amateur"></i>radio amateurs</span>
        <span><i class="service"></i>ships, aircraft, military</span>
        <span><i class="cb"></i>CB radio</span>
      </span>
      One dial from 2 to 30 MHz in three pieces. The numbers under each strip are MHz, the red
      pointer is the example.
    </template>
  </LearnFigure>
</template>

<style scoped>
.islands {
  padding: 16px 18px 18px;
  font-variant-numeric: tabular-nums;
}
section + section {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid #2b313b;
}
.islands .when {
  display: flex;
  gap: 8px;
  align-items: center;
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  color: var(--display-ink);
}
.when svg {
  flex: none;
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* The strip: a line of water, low neighbours, high islands. */
.strip {
  position: relative;
  height: 74px;
  margin-top: 4px;
}
.strip::after {
  content: "";
  position: absolute;
  top: 48px;
  right: 0;
  left: 0;
  height: 1.5px;
  background: var(--display-dim);
}
.strip > * {
  position: absolute;
  left: calc(var(--at) * 100%);
}
.strip b,
.strip i {
  width: max(2px, calc(var(--wide) * 100%));
}
.strip b {
  top: 24px;
  height: 24px;
  border-radius: 2px 2px 0 0;
  background: var(--display-green);
}
.strip b span {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  font-size: 13px;
  font-weight: 600;
  line-height: 20px;
  white-space: nowrap;
}
.strip small {
  font-size: inherit;
}
.strip i {
  top: 40px;
  height: 8px;
}
i.amateur {
  background: #ff86d0;
}
i.service {
  background: #7f8a9a;
}
i.cb {
  background: #7da2ff;
}
i.broadcast {
  background: #22e02b;
}
.strip em {
  top: 24px;
  z-index: 1;
  width: 2px;
  height: 32px;
  margin-left: -1px;
  background: var(--display-red);
}
.strip em::after {
  content: "";
  position: absolute;
  top: 100%;
  left: -5px;
  border: 6px solid transparent;
  border-top: 0;
  border-bottom: 9px solid var(--display-red);
  margin-top: -5px;
}
.strip .mark {
  top: 52px;
  font-size: 12px;
  line-height: 18px;
  color: var(--display-dim);
  transform: translateX(-50%);
}
.strip .mark::before {
  content: "";
  position: absolute;
  bottom: calc(100% - 1px);
  left: 50%;
  width: 1.5px;
  height: 5px;
  background: var(--display-dim);
}

dl {
  display: grid;
  grid-template-columns: repeat(4, auto);
  gap: 2px 14px;
  justify-content: space-between;
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
}
section:last-child dl {
  grid-template-columns: repeat(3, auto);
}
dl > div {
  display: flex;
  gap: 7px;
}
dt {
  font-weight: 600;
  color: var(--display-green);
}
dd {
  margin: 0;
  color: var(--display-ink);
}
@media (max-width: 519px) {
  .islands {
    padding: 14px 14px 16px;
  }
  /* 16 m and 15 m stand too close for their unit. */
  .strip small {
    display: none;
  }
}
@media (max-width: 639px) {
  dl,
  section:last-child dl {
    grid-template-columns: repeat(2, auto);
    gap: 2px 12px;
  }
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 18px;
  margin-bottom: 4px;
}
.legend > span {
  display: inline-flex;
  gap: 7px;
  align-items: center;
}
.legend i {
  width: 12px;
  height: 10px;
  border-radius: 2px;
}
</style>
