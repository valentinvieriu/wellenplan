<script setup lang="ts">
// The whole station in this window, for the detail drawer: which of its
// frequencies are on air at the selected time, when each language runs and
// where, and one strip per frequency.
import { computed } from "vue";
import type { Slot, Window } from "../../domain/types.ts";
import { sampleAt } from "../dial.ts";
import { untilText } from "../rows.ts";
import { fmtLocal, LEVEL_RANK, levelGradient, slotKey } from "../helpers.ts";

const props = defineProps<{
  /** The broadcast the drawer is open on. */
  slot: Slot;
  /** Every broadcast in the window, unfiltered. */
  allSlots: readonly Slot[];
  window: Window;
  /** The selected time. */
  at: Date;
  langName: (code: string) => string;
  targetName: (code: string) => string;
  siteName: (key: string | undefined) => string | undefined;
}>();
const emit = defineEmits<{ select: [Slot] }>();

const w0 = computed(() => props.window.from.getTime());
const w1 = computed(() => props.window.to.getTime());
const pct = (t: number) => ((t - w0.value) / Math.max(1, w1.value - w0.value)) * 100;
const endText = (d: Date) => (d.getTime() >= w1.value ? `${fmtLocal(d)}+` : fmtLocal(d));

const station = computed(() => props.slot.broadcast.station);
const mine = computed(() => props.allSlots.filter((s) => s.broadcast.station === station.value));
const freqs = computed(() =>
  [...new Set(mine.value.map((s) => s.broadcast.khz))].sort((a, b) => a - b),
);
const here = computed(() => slotKey(props.slot));

// ------------------------------------------------- on air at the selected time
const now = computed(() => {
  const t = props.at.getTime();
  return mine.value
    .filter((s) => s.from.getTime() <= t && t < s.to.getTime())
    .map((s) => {
      const p = sampleAt(s.samples, t)?.prediction;
      const site = props.siteName(s.broadcast.siteKey);
      const km = p?.distanceKm;
      return {
        slot: s,
        score: p?.score ?? 0,
        level: p?.level ?? "unlikely",
        lang: props.langName(s.broadcast.lang),
        meta: [
          s.broadcast.target.key ? `to ${props.targetName(s.broadcast.target.key)}` : "",
          site ? `${site}${km ? `, ${Math.round(km).toLocaleString()} km` : ""}` : "",
        ]
          .filter(Boolean)
          .join(" · "),
      };
    })
    .sort((a, b) => b.score - a.score);
});
const nextUp = computed(() => {
  const t = props.at.getTime();
  let n: Slot | undefined;
  for (const s of mine.value) if (s.from.getTime() > t && (!n || s.from < n.from)) n = s;
  return n;
});

// ------------------------------------------------------------ by language
const byLanguage = computed(() => {
  const langs = new Map<string, Slot[]>();
  for (const s of mine.value) {
    const l = langs.get(s.broadcast.lang);
    if (l) l.push(s);
    else langs.set(s.broadcast.lang, [s]);
  }
  const t = props.at.getTime();
  return [...langs.entries()]
    .map(([code, list]) => {
      const ranges = new Map<string, Slot[]>();
      for (const s of list) {
        const k = `${s.from.getTime()}-${s.to.getTime()}`;
        const l = ranges.get(k);
        if (l) l.push(s);
        else ranges.set(k, [s]);
      }
      const rows = [...ranges.values()]
        .map((ss) => ({
          from: ss[0].from,
          to: ss[0].to,
          current: ss[0].from.getTime() <= t && t < ss[0].to.getTime(),
          slots: ss
            .map((s) => {
              const p =
                s.from.getTime() <= t && t < s.to.getTime()
                  ? sampleAt(s.samples, t)?.prediction
                  : undefined;
              return { slot: s, level: p?.level ?? s.bestLevel, score: p?.score ?? s.best };
            })
            .sort((a, b) => b.score - a.score),
        }))
        .sort((a, b) => a.from.getTime() - b.from.getTime());
      return { code, name: props.langName(code) || "–", first: rows[0].from.getTime(), rows };
    })
    .sort((a, b) => a.first - b.first);
});

// ----------------------------------------------------------- by frequency
const strips = computed(() =>
  freqs.value.map((khz) => {
    const list = mine.value.filter((s) => s.broadcast.khz === khz);
    return {
      khz,
      first: [...list].sort(
        (a, b) => LEVEL_RANK[b.bestLevel] - LEVEL_RANK[a.bestLevel] || b.best - a.best,
      )[0],
      segs: list.map((s) => ({
        key: slotKey(s),
        slot: s,
        left: `${pct(s.from.getTime())}%`,
        width: `calc(${pct(s.to.getTime()) - pct(s.from.getTime())}% - 1px)`,
        bg: levelGradient(s.samples, s.from, s.to, "right", true),
        title: `${fmtLocal(s.from)}–${endText(s.to)} ${props.langName(s.broadcast.lang)} (${s.bestLevel})`,
      })),
    };
  }),
);
const axis = computed(() => {
  const hours = (w1.value - w0.value) / 3600_000;
  const step = hours > 14 ? 6 : 2;
  const out: { left: string; label: string }[] = [];
  for (let h = 0; h <= hours; h += step) {
    const d = new Date(w0.value + h * 3600_000);
    out.push({ left: `${(h / hours) * 100}%`, label: String(d.getHours()).padStart(2, "0") });
  }
  return out;
});
const cur = computed(() => `${Math.min(100, Math.max(0, pct(props.at.getTime())))}%`);
</script>

<template>
  <div class="st" :style="{ '--cur': cur }">
    <p class="lead">
      {{ freqs.length }} {{ freqs.length === 1 ? "frequency" : "frequencies" }} in this window,
      {{ now.length }} on air at {{ fmtLocal(at) }}.
    </p>

    <h5>On air at {{ fmtLocal(at) }}, best first</h5>
    <ul v-if="now.length" class="now">
      <li v-for="(n, i) in now" :key="slotKey(n.slot)" :class="{ here: here === slotKey(n.slot) }">
        <button class="kf" @click="emit('select', n.slot)">{{ n.slot.broadcast.khz }}</button>
        <i
          class="m"
          :class="n.level"
          :style="{ '--s': n.score + '%' }"
          :title="`${n.level} (${Math.round(n.score)} of 100)`"
        />
        <span class="what">
          {{ n.lang }} <small>{{ n.meta }}</small>
          <em v-if="i === 0 && LEVEL_RANK[n.level] >= 1">best bet</em>
        </span>
        <small class="until">{{ untilText(n.slot) }}</small>
      </li>
    </ul>
    <p v-else class="hint">
      Not on air at {{ fmtLocal(at) }}.
      <template v-if="nextUp">
        Next: {{ fmtLocal(nextUp.from) }} on {{ nextUp.broadcast.khz }} kHz,
        {{ langName(nextUp.broadcast.lang) }}.
      </template>
    </p>

    <h5>By language</h5>
    <div class="scroll">
      <div v-for="l in byLanguage" :key="l.code" class="lg">
        <div class="lg-n">{{ l.name }}</div>
        <div>
          <div
            v-for="r in l.rows"
            :key="r.from.getTime() + '-' + r.to.getTime()"
            class="rng"
            :class="{ cur: r.current }"
          >
            <span class="tm">{{ fmtLocal(r.from) }}–{{ endText(r.to) }}</span>
            <button
              v-for="{ slot: s, level, score } in r.slots"
              :key="slotKey(s)"
              class="kf"
              :class="[level, { here: here === slotKey(s) }]"
              :title="`${r.current ? fmtLocal(at) : 'At best'} · ${level} (${Math.round(score)})`"
              @click="emit('select', s)"
            >
              <i class="dot" />{{ s.broadcast.khz }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <h5>By frequency</h5>
    <div class="scroll">
      <div class="fr axis" aria-hidden="true">
        <span />
        <div class="ax">
          <span v-for="a in axis" :key="a.left" :style="{ left: a.left }">{{ a.label }}</span>
        </div>
      </div>
      <div v-for="f in strips" :key="f.khz" class="fr">
        <button class="kf" @click="emit('select', f.first)">{{ f.khz }}</button>
        <div class="strip">
          <button
            v-for="s in f.segs"
            :key="s.key"
            class="sg"
            :class="{ here: here === s.key }"
            :style="{ left: s.left, width: s.width, background: s.bg }"
            :title="s.title"
            @click="emit('select', s.slot)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.st {
  --mono: var(--vp-font-family-mono, ui-monospace, Menlo, monospace);
  --line2: color-mix(in srgb, var(--vp-c-divider) 55%, transparent);
}
.likely {
  --c: var(--ex-likely);
}
.possible {
  --c: var(--ex-possible);
}
.unlikely {
  --c: var(--ex-unlikely);
}
.lead,
.hint {
  margin: 0 0 4px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
}
h5 {
  margin: 10px 0 4px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--vp-c-text-3);
}
.now {
  list-style: none;
  margin: 0;
  padding: 0;
}
.now li {
  display: grid;
  grid-template-columns: 52px 30px minmax(0, 1fr) auto;
  gap: 2px 8px;
  align-items: center;
  margin: 0;
  padding: 2px 0;
  font-size: 12.5px;
  line-height: 1.4;
}
.now li.here {
  background: var(--vp-c-brand-soft);
  border-radius: 4px;
}
.now small,
.until {
  font-size: 11.5px;
  color: var(--vp-c-text-3);
}
.now em {
  margin-left: 4px;
  padding: 0 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  font-size: 10.5px;
  font-style: normal;
  color: var(--vp-c-text-2);
  white-space: nowrap;
}
.m {
  display: inline-block;
  width: 30px;
  height: 6px;
  border-radius: 3px;
  background: var(--vp-c-divider);
  position: relative;
  overflow: hidden;
}
.m::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: var(--s);
  background: var(--c);
}
.kf {
  display: inline-flex;
  align-items: center;
  font: 700 12.5px/20px var(--mono);
  color: var(--vp-c-text-1);
  cursor: pointer;
}
.now .kf,
.fr .kf {
  justify-content: flex-end;
}
.kf:hover {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
}
.kf.here {
  color: var(--vp-c-brand-1);
}
.dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 4px;
  border-radius: 50%;
  background: var(--c);
}
.scroll {
  max-height: 232px;
  overflow: auto;
}
.lg {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  gap: 0 10px;
  padding: 3px 0;
  border-bottom: 1px solid var(--line2);
  font-size: 12.5px;
}
.lg-n {
  font-weight: 600;
  line-height: 20px;
  overflow-wrap: break-word;
}
.rng {
  display: flex;
  flex-wrap: wrap;
  gap: 0 10px;
  align-items: center;
}
.tm {
  min-width: 84px;
  font: 500 11.5px/20px var(--mono);
  color: var(--vp-c-text-2);
}
.rng.cur .tm {
  font-weight: 700;
  color: var(--vp-c-text-1);
}
.fr {
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr);
  gap: 0 8px;
  align-items: center;
  padding: 2px 0;
}
.ax {
  position: relative;
  height: 14px;
  font: 500 10px/14px var(--mono);
  color: var(--vp-c-text-3);
}
.ax span {
  position: absolute;
  transform: translateX(-50%);
}
.ax span:first-child {
  transform: none;
}
.ax span:last-child {
  transform: translateX(-100%);
}
.strip {
  position: relative;
  height: 14px;
  border-radius: 2px;
  background: var(--vp-c-bg-soft);
  overflow: hidden;
}
.strip::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--cur, 0%);
  width: 2px;
  margin-left: -1px;
  background: var(--vp-c-danger-1, #e11d48);
  pointer-events: none;
}
.sg {
  position: absolute;
  top: 0;
  bottom: 0;
  cursor: pointer;
}
.sg.here {
  outline: 2px solid var(--vp-c-text-1);
  outline-offset: -2px;
}
button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
</style>
