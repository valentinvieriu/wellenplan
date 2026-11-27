<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { EibiDataset, Place, PredictionSample, Slot } from "../../domain/types.ts";
import { codeName, isUnusual } from "../../domain/schedule.ts";
import {
  asciiFold,
  bearing,
  compass,
  copyText,
  daysText,
  distKm,
  fmtLocal,
  fmtMinutes,
  fmtUtc,
  focusSample,
  lastHeardText,
  LEVEL_LABEL,
  levelColor,
  memFields,
  memLine,
  shortLabel,
  userLine,
  type ListItem,
  type Selection,
} from "../helpers.ts";

const props = defineProps<{
  selection: Selection;
  allSlots: readonly Slot[];
  dataset: EibiDataset;
  place: Place;
  list: readonly ListItem[];
  canAsk: boolean;
}>();
const emit = defineEmits<{
  close: [];
  add: [ListItem];
  remove: [string];
  ask: [Slot];
  select: [Slot];
}>();

const memSlot = ref(50);
const copied = ref("");
watch(
  () => props.selection,
  () => (copied.value = ""),
);

async function copy(id: string, text: string) {
  const ok = await copyText(text);
  copied.value = ok ? id : "failed";
  setTimeout(() => (copied.value = ""), 1800);
}
const memN = computed(() => Math.min(64, Math.max(1, Math.round(memSlot.value) || 1)));

// ------------------------------------------------------------ slot data
const slot = computed(() => (props.selection.kind === "slot" ? props.selection.slot : undefined));
const act = computed(() =>
  props.selection.kind === "activity" ? props.selection.activity : undefined,
);
const fm = computed(() => (props.selection.kind === "fm" ? props.selection.station : undefined));

const sample = computed<PredictionSample | undefined>(() => {
  const s = slot.value?.samples ?? act.value?.samples;
  return s ? focusSample(s) : undefined;
});
const reasons = computed(() =>
  [...(sample.value?.prediction.reasons ?? [])].sort(
    (a, b) => Math.abs(b.effect) - Math.abs(a.effect),
  ),
);

const site = computed(() => {
  const b = slot.value?.broadcast;
  return b?.siteKey ? props.dataset.sites[b.siteKey] : undefined;
});
const path = computed(() => {
  const s = site.value;
  if (!s) return undefined;
  return {
    km: Math.round(distKm(props.place.lat, props.place.lon, s.lat, s.lon)),
    deg: Math.round(bearing(props.place.lat, props.place.lon, s.lat, s.lon)),
  };
});

const others = computed(() => {
  const s = slot.value;
  if (!s) return [];
  return props.allSlots
    .filter(
      (o) => o !== s && o.broadcast.khz === s.broadcast.khz && o.broadcast.id !== s.broadcast.id,
    )
    .map((o) => ({ slot: o, overlap: o.from < s.to && o.to > s.from }))
    .sort((a, b) => a.slot.from.getTime() - b.slot.from.getTime());
});

const unusual = computed(() => (slot.value ? isUnusual(slot.value.broadcast) : undefined));

const title = computed(
  () =>
    slot.value?.broadcast.station ??
    act.value?.label ??
    (fm.value ? `${fm.value.mhz.toFixed(1)} MHz ${fm.value.name}` : ""),
);
const subtitle = computed(() => {
  if (slot.value) return `${slot.value.broadcast.khz} kHz · ${slot.value.band.label}`;
  if (act.value)
    return `${act.value.fromKhz}${act.value.toKhz !== act.value.fromKhz ? "–" + act.value.toKhz : ""} kHz · ${act.value.band.label} · ${act.value.mode}`;
  return "FM broadcast band";
});

// -------------------------------------------------------------- chart
const chart = computed(() => {
  const s = slot.value?.samples ?? act.value?.samples ?? [];
  const n = s.length;
  if (!n) return undefined;
  const w = 100 / n;
  return {
    bars: s.map((x, i) => ({
      x: i * w,
      w: Math.max(0.4, w - 0.4),
      h: Math.max(2, (x.prediction.score / 100) * 40),
      c: levelColor(x.prediction.level),
      tip: `${fmtLocal(x.at)} local / ${fmtUtc(x.at)} UTC: ${LEVEL_LABEL[x.prediction.level]} (${Math.round(x.prediction.score)})`,
    })),
    from: s[0].at,
    to: s[n - 1].at,
  };
});

// ---------------------------------------------------------- tune data
const tune = computed(() => {
  if (fm.value) {
    const item = { khz: fm.value.mhz * 1000, ...memFields("fm", fm.value.mhz * 1000, "FM") };
    return {
      mode: "FM",
      step: "100 kHz",
      bw: "auto",
      item,
      user: undefined as string | undefined,
      kind: "fm" as const,
    };
  }
  if (act.value) {
    const a = act.value;
    const sideband = a.fromKhz < 10000 ? "LSB" : "USB";
    const mode = a.mode === "AM" || a.mode === "FM" ? sideband : a.mode;
    return {
      mode,
      step: "0.1 kHz (fine tuning / BFO)",
      bw: "2.2 to 3 kHz",
      item: { khz: a.fromKhz, ...memFields("activity", a.fromKhz, mode) },
      user: undefined as string | undefined,
      kind: "activity" as const,
    };
  }
  const s = slot.value!;
  const khz = s.broadcast.khz;
  return {
    mode: "AM",
    step: s.band.kind === "mw" ? "9 kHz" : "5 kHz",
    bw: "about 4 kHz",
    item: { khz, ...memFields("broadcast", khz, "AM") },
    user: userLine(khz, s.broadcast.station),
    kind: "broadcast" as const,
  };
});
const memText = computed(() => memLine(memN.value, tune.value.item));

const itemKey = computed(() => {
  if (fm.value) return `fm${fm.value.mhz}`;
  if (act.value) return `act${act.value.id}`;
  return `b${slot.value!.broadcast.station}@${slot.value!.broadcast.khz}`;
});
const inList = computed(() => props.list.some((i) => i.key === itemKey.value));
function toggleList() {
  if (inList.value) return emit("remove", itemKey.value);
  const t = tune.value;
  const label = fm.value
    ? fm.value.name
    : act.value
      ? act.value.label
      : slot.value!.broadcast.station;
  emit("add", { key: itemKey.value, kind: t.kind, label: shortLabel(label), ...t.item });
}

const lang = (c: string) => codeName(props.dataset.codes.languages, c);
const country = (c: string) => codeName(props.dataset.codes.countries, c);
const target = (c: string) => codeName(props.dataset.codes.targets, c);
const ascii = asciiFold;
</script>

<template>
  <aside class="drawer" role="dialog" aria-label="Details" @keydown.esc.stop="emit('close')">
    <header class="d-head">
      <div>
        <h3>{{ title }}</h3>
        <p class="sub">{{ subtitle }}</p>
      </div>
      <button class="x" aria-label="Close details" @click="emit('close')">&times;</button>
    </header>

    <div class="d-scroll">
      <!-- audibility -->
      <section v-if="sample">
        <h4>
          Audibility
          <span class="lvl" :style="{ background: levelColor(sample.prediction.level) }">
            {{ LEVEL_LABEL[sample.prediction.level] }}
          </span>
        </h4>
        <svg
          v-if="chart"
          class="chart"
          viewBox="0 0 100 40"
          preserveAspectRatio="none"
          role="img"
          aria-label="Audibility over time"
        >
          <rect
            v-for="(b, i) in chart.bars"
            :key="i"
            :x="b.x"
            :y="40 - b.h"
            :width="b.w"
            :height="b.h"
            :fill="b.c"
          >
            <title>{{ b.tip }}</title>
          </rect>
        </svg>
        <div v-if="chart" class="chart-axis">
          <span>{{ fmtLocal(chart.from) }}</span
          ><span>local ({{ fmtUtc(chart.from) }}–{{ fmtUtc(chart.to) }} UTC)</span
          ><span>{{ fmtLocal(chart.to) }}</span>
        </div>
        <ul class="reasons">
          <li v-for="(r, i) in reasons" :key="i" :class="{ pos: r.effect > 0, neg: r.effect < 0 }">
            <b
              >{{ r.effect > 0 ? "+" : r.effect < 0 ? "−" : ""
              }}{{ Math.abs(Math.round(r.effect)) }}</b
            >
            <span>{{ r.text }}</span>
          </li>
        </ul>
        <p class="hint">Explained for {{ fmtLocal(sample.at) }} local.</p>
      </section>

      <!-- facts -->
      <section v-if="slot">
        <h4>Broadcast</h4>
        <dl>
          <dt>On air tonight</dt>
          <dd>
            {{ fmtLocal(slot.from) }}–{{ fmtLocal(slot.to) }} local<br /><small
              >{{ fmtUtc(slot.from) }}–{{ fmtUtc(slot.to) }} UTC</small
            >
          </dd>
          <dt>Schedule</dt>
          <dd>
            {{ fmtMinutes(slot.broadcast.startUtc) }}–{{
              fmtMinutes(slot.broadcast.endUtc)
            }}
            UTC<br />
            <small
              >{{ daysText(slot.broadcast.days)
              }}<template v-if="slot.broadcast.days">
                (raw: {{ slot.broadcast.days }})</template
              ></small
            >
          </dd>
          <dt>Language</dt>
          <dd>
            {{ lang(slot.broadcast.language) }} <small>({{ slot.broadcast.language }})</small>
          </dd>
          <dt>Target</dt>
          <dd>{{ target(slot.broadcast.target) }} <small>({{ slot.broadcast.target }})</small></dd>
          <dt>Country</dt>
          <dd>
            {{ country(slot.broadcast.country) }} <small>({{ slot.broadcast.country }})</small>
          </dd>
          <dt>Transmitter</dt>
          <dd>
            <template v-if="site">
              {{ site.name
              }}<template v-if="path"
                >, {{ path.km.toLocaleString() }} km, bearing {{ path.deg }}°
                {{ compass(path.deg) }}</template
              >
              <div v-if="slot.broadcast.siteGuessed" class="caveat">
                Site is a best guess (the schedule does not name it), so distance and direction are
                approximate.
              </div>
            </template>
            <template v-else
              >unknown
              <div class="caveat">No site known; the path is estimated roughly.</div></template
            >
          </dd>
          <template v-if="slot.broadcast.lastHeard">
            <dt>Last heard</dt>
            <dd>{{ lastHeardText(slot.broadcast.lastHeard) }}</dd>
          </template>
        </dl>
        <p v-if="unusual" class="warn">{{ unusual }}</p>
      </section>

      <section v-else-if="act">
        <h4>Activity, not a schedule</h4>
        <p>{{ act.note }}</p>
        <p class="hint">
          Mode {{ act.mode }}. Single sideband: use LSB below 10 MHz and USB above. Step 0.1 kHz,
          bandwidth 2.2 to 3 kHz.
        </p>
      </section>

      <section v-else-if="fm">
        <h4>Local FM station</h4>
        <p>
          {{ fm.mhz.toFixed(1) }} MHz, on air around the clock.
          <span v-if="fm.note">{{ fm.note }}</span>
        </p>
      </section>

      <!-- same frequency -->
      <section v-if="slot">
        <h4>Other broadcasts on {{ slot.broadcast.khz }} kHz tonight</h4>
        <p v-if="!others.length" class="hint">None in this window.</p>
        <ul v-else class="others">
          <li v-for="o in others" :key="o.slot.broadcast.id + o.slot.from.getTime()">
            <button @click="emit('select', o.slot)">
              <b>{{ fmtLocal(o.slot.from) }}–{{ fmtLocal(o.slot.to) }}</b>
              {{ o.slot.broadcast.station }}
              <small>({{ o.slot.broadcast.language }}, {{ o.slot.bestLevel }})</small>
            </button>
            <span v-if="o.overlap" class="clash">overlaps: expect interference</span>
          </li>
        </ul>
      </section>

      <!-- tuning -->
      <section class="tune">
        <h4>Tune it on the ATS Mini</h4>
        <table>
          <tbody>
            <tr>
              <th>Band</th>
              <td>{{ fm ? "FM" : "ALL" }}</td>
            </tr>
            <tr>
              <th>Mode</th>
              <td>{{ tune.mode }}</td>
            </tr>
            <tr>
              <th>Step</th>
              <td>{{ tune.step }}</td>
            </tr>
            <tr>
              <th>Bandwidth</th>
              <td>{{ tune.bw }}</td>
            </tr>
          </tbody>
        </table>

        <div v-if="tune.user" class="copy">
          <label>user.txt line</label>
          <div class="line">
            <code>{{ tune.user }}</code
            ><button @click="copy('user', tune.user!)">
              {{ copied === "user" ? "Copied" : "Copy" }}
            </button>
          </div>
          <p v-if="slot && ascii(slot.broadcast.station) !== slot.broadcast.station" class="hint">
            Label folded to ASCII.
          </p>
        </div>
        <p v-else-if="fm" class="hint">
          FM names are not stored in user.txt; the radio reads RDS. Use a memory slot instead.
        </p>

        <div class="copy">
          <label
            >mem.txt line, slot
            <input v-model.number="memSlot" type="number" min="1" max="64" />
          </label>
          <div class="line">
            <code>{{ memText }}</code
            ><button @click="copy('mem', memText)">
              {{ copied === "mem" ? "Copied" : "Copy" }}
            </button>
          </div>
          <p class="hint">
            Preserve your existing slots: check your latest memo.txt first and pick an unused number
            (01 to 64).
          </p>
        </div>
        <p v-if="copied === 'failed'" class="warn">
          Copy failed; select the text and copy it by hand.
        </p>
      </section>
    </div>

    <footer class="d-foot">
      <button class="btn" :class="{ on: inList }" @click="toggleList">
        {{ inList ? "★ In my list" : "☆ Add to my list" }}
      </button>
      <button v-if="slot" class="btn ai" :disabled="!canAsk" @click="emit('ask', slot)">
        Ask the assistant about this
      </button>
    </footer>
  </aside>
</template>

<style scoped>
.drawer {
  position: fixed;
  z-index: 50;
  top: var(--vp-nav-height, 64px);
  right: 0;
  bottom: 0;
  width: min(420px, 100vw);
  display: flex;
  flex-direction: column;
  background: var(--vp-c-bg);
  border-left: 1px solid var(--vp-c-divider);
  box-shadow: -8px 0 24px rgba(0, 0, 0, 0.12);
}
.d-head {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px 8px;
  border-bottom: 1px solid var(--vp-c-divider);
}
h3 {
  margin: 0;
  font-size: 16px;
  line-height: 1.3;
}
.sub {
  margin: 2px 0 0;
  font-size: 12.5px;
  color: var(--vp-c-text-2);
}
.x {
  width: 30px;
  height: 30px;
  font-size: 22px;
  line-height: 1;
  color: var(--vp-c-text-2);
  cursor: pointer;
  border-radius: 6px;
}
.x:hover {
  background: var(--vp-c-bg-soft);
}
.d-scroll {
  flex: 1;
  overflow: auto;
  padding: 4px 14px 12px;
}
section {
  padding: 10px 0;
  border-bottom: 1px solid var(--vp-c-divider);
}
section:last-child {
  border-bottom: 0;
}
h4 {
  display: flex;
  gap: 8px;
  align-items: center;
  margin: 0 0 6px;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--vp-c-text-2);
}
.lvl {
  padding: 0 7px;
  border-radius: 999px;
  font-size: 11px;
  text-transform: none;
  letter-spacing: 0;
  color: #fff;
}
p {
  margin: 4px 0;
  font-size: 13px;
  line-height: 1.5;
}
.hint {
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.chart {
  display: block;
  width: 100%;
  height: 54px;
  background: var(--vp-c-bg-soft);
  border-radius: 4px;
}
.chart-axis {
  display: flex;
  justify-content: space-between;
  font-size: 10.5px;
  color: var(--vp-c-text-3);
}
.reasons {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
}
.reasons li {
  display: flex;
  gap: 8px;
  padding: 2px 0;
  font-size: 12.5px;
  line-height: 1.4;
}
.reasons b {
  flex: none;
  width: 32px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.reasons .pos b {
  color: var(--ex-likely);
}
.reasons .neg b {
  color: #dc2626;
}
dl {
  display: grid;
  grid-template-columns: 96px 1fr;
  gap: 5px 10px;
  margin: 0;
  font-size: 13px;
}
dt {
  color: var(--vp-c-text-3);
}
dd {
  margin: 0;
}
small {
  color: var(--vp-c-text-3);
}
.caveat,
.warn {
  margin-top: 4px;
  padding: 5px 8px;
  border-radius: 5px;
  font-size: 12px;
  background: var(--ex-possible-soft);
}
.others {
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 12.5px;
}
.others li {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  padding: 2px 0;
}
.others button {
  text-align: left;
  color: var(--vp-c-brand-1);
  cursor: pointer;
}
.clash {
  font-size: 11px;
  color: #b45309;
  background: var(--ex-possible-soft);
  padding: 0 6px;
  border-radius: 999px;
}
table {
  margin: 0 0 8px;
  display: table;
  font-size: 13px;
}
th,
td {
  padding: 2px 12px 2px 0;
  border: 0;
  background: none;
  text-align: left;
}
th {
  color: var(--vp-c-text-3);
  font-weight: 500;
}
.copy label {
  display: block;
  font-size: 12px;
  color: var(--vp-c-text-3);
  margin-top: 8px;
}
.copy input {
  width: 56px;
  margin-left: 6px;
  padding: 1px 4px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
.line {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-top: 3px;
}
code {
  flex: 1;
  padding: 4px 8px;
  border-radius: 5px;
  font-size: 12.5px;
  background: var(--vp-c-bg-soft);
  user-select: all;
  overflow-x: auto;
  white-space: nowrap;
}
.line button,
.btn {
  padding: 4px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  font-size: 12.5px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  cursor: pointer;
}
.d-foot {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 14px calc(10px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid var(--vp-c-divider);
}
.btn.on {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.btn.ai {
  margin-left: auto;
  border-color: var(--ex-ai);
  background: var(--ex-ai-soft);
  color: var(--ex-ai);
}
.btn:disabled {
  opacity: 0.5;
  cursor: default;
}
button:focus-visible,
input:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
@media (max-width: 720px) {
  .drawer {
    top: auto;
    left: 0;
    width: 100vw;
    height: 68vh;
    border-left: 0;
    border-top: 1px solid var(--vp-c-divider);
    border-radius: 14px 14px 0 0;
    box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.18);
  }
}
</style>
