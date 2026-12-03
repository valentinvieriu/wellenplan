<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { withBase } from "vitepress";
import type {
  FmStation,
  ListItem,
  Mode,
  Place,
  PredictionSample,
  RuntimeSchedule,
  Slot,
  Window,
} from "../../domain/types.ts";
import type { ReceiverProfile } from "../../ports/index.ts";
import { BANDS } from "../../domain/bands.ts";
import { codeName, lastHeardText, scheduleText, statusText } from "../../domain/schedule.ts";
import StationOverview from "./station-overview.vue";
import WhipFigure from "./whip-figure.vue";
import AntennaAdvice from "./antenna-advice.vue";
import type { AntennaSetup } from "../composables/use-antenna.ts";
import {
  EVIDENCE,
  evidenceDetail,
  fmKey,
  fmSummary,
  POLARIZATION_LABEL,
  PROXIMITY_HINT,
  PROXIMITY_LABEL,
  sameChannelAs,
  sameProgramme,
} from "../../app/fm.ts";
import {
  bearing,
  compass,
  copyText,
  distKm,
  fmColor,
  fmtLocal,
  fmtMinutes,
  fmtUtc,
  focusSample,
  langShort,
  LEVEL_LABEL,
  levelColor,
  shortName,
  type Selection,
} from "../helpers.ts";

const props = defineProps<{
  selection: Selection;
  allSlots: readonly Slot[];
  schedule: RuntimeSchedule;
  /** Every FM station for the place, to find the same programme and the same channel elsewhere. */
  fm: readonly FmStation[];
  /** The planning window and the selected time, for the station overview. */
  window: Window;
  at: Date;
  place: Place;
  list: readonly ListItem[];
  canAsk: boolean;
  receiver: ReceiverProfile;
  /** The listener's antennas and the one in use. */
  antenna: AntennaSetup;
  /** The assistant panel is open next to the drawer (wide screens). */
  shift?: boolean;
}>();
const emit = defineEmits<{
  close: [];
  add: [ListItem];
  remove: [string];
  ask: [Slot];
  select: [Slot];
  selectFm: [FmStation];
}>();

const optionValues = reactive<Record<string, number>>({});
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

// ------------------------------------------------------------ slot data
const slot = computed(() => (props.selection.kind === "slot" ? props.selection.slot : undefined));
const act = computed(() =>
  props.selection.kind === "activity" ? props.selection.activity : undefined,
);
const fm = computed(() => (props.selection.kind === "fm" ? props.selection.station : undefined));

const sample = computed<PredictionSample | undefined>(() => {
  const s = slot.value?.samples ?? act.value?.samples;
  return s ? focusSample(s, props.at) : undefined;
});
const reasons = computed(() =>
  [...(sample.value?.prediction.reasons ?? [])].sort(
    (a, b) => Math.abs(b.effect) - Math.abs(a.effect),
  ),
);

const site = computed(() => {
  const b = slot.value?.broadcast;
  return b?.siteKey ? props.schedule.sites[b.siteKey] : undefined;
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

// --------------------------------------------------------------- FM data
const tx = computed(() => fm.value?.transmitter);
const fmElsewhere = computed(() => (fm.value ? sameProgramme(fm.value, props.fm) : []));
const fmCoChannel = computed(() => (fm.value ? sameChannelAs(fm.value, props.fm) : []));
/** The records behind the station, those of one kind and source as one line. */
const evidence = computed(() => {
  const groups = new Map<
    string,
    { label: string; detail: string; caveat?: string; names: string[] }
  >();
  for (const e of fm.value?.evidence ?? []) {
    const detail = evidenceDetail(e);
    const key = `${e.verified}|${detail}`;
    const g = groups.get(key) ?? { ...EVIDENCE[e.verified], detail, names: [] };
    if (e.name !== fm.value!.name && !g.names.includes(e.name)) g.names.push(e.name);
    groups.set(key, g);
  }
  return [...groups.values()];
});
const mapUrl = computed(() => {
  const t = tx.value;
  return t
    ? `https://www.openstreetmap.org/?mlat=${t.lat}&mlon=${t.lon}#map=13/${t.lat}/${t.lon}`
    : undefined;
});
const coord = (v: number, pos: string, neg: string) =>
  `${Math.abs(v).toFixed(4)}° ${v >= 0 ? pos : neg}`;
const unusual = computed(() => (slot.value ? statusText(slot.value.broadcast) : undefined));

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
/** The list item this selection stands for, and the band it sits in. */
const target = computed(() => {
  if (fm.value) {
    const khz = Math.round(fm.value.mhz * 1000);
    const item: ListItem = {
      key: `fm${fm.value.mhz}`,
      kind: "fm",
      khz,
      mode: "FM",
      label: fm.value.name,
    };
    return { item, band: BANDS.find((b) => b.kind === "fm")! };
  }
  if (act.value) {
    const a = act.value;
    // Single sideband: LSB below 10 MHz, USB above, when the lane says plain AM.
    const mode: Mode =
      a.mode === "AM" || a.mode === "FM" ? (a.fromKhz < 10000 ? "LSB" : "USB") : a.mode;
    const item: ListItem = {
      key: `act${a.id}`,
      kind: "activity",
      khz: a.fromKhz,
      mode,
      label: a.label,
    };
    return { item, band: a.band };
  }
  const s = slot.value!;
  const item: ListItem = {
    key: `b${s.broadcast.station}@${s.broadcast.khz}`,
    kind: "broadcast",
    khz: s.broadcast.khz,
    mode: "AM",
    label: s.broadcast.station,
  };
  return { item, band: s.band };
});
const item = computed(() => target.value.item);
const hint = computed(() =>
  props.receiver.tuningHint({
    khz: item.value.khz,
    mode: item.value.mode,
    band: target.value.band,
  }),
);
const stepText = computed(() => `${hint.value.stepKhz} kHz`);

const optKey = (eid: string, oid: string) => `${eid}.${oid}`;
/** The single-item output of each exporter: data lines only (the header line is dropped). */
const lines = computed(() =>
  props.receiver.exporters.map((e) => {
    const options: Record<string, number> = {};
    for (const o of e.options ?? []) {
      const v = Math.round(optionValues[optKey(e.id, o.id)] ?? o.default);
      options[o.id] = Math.min(
        o.max ?? Infinity,
        Math.max(o.min ?? -Infinity, Number.isFinite(v) ? v : o.default),
      );
    }
    const out = e.build([item.value], options);
    const all = out.text.split("\n").filter(Boolean);
    // A header line only counts when something follows it; with nothing to write the exporter's warnings say why.
    const data = all.length > 1 ? all.slice(1) : out.warnings.length ? [] : all;
    return { exporter: e, text: data.join("\n"), warnings: out.warnings };
  }),
);

const inList = computed(() => props.list.some((i) => i.key === item.value.key));
function toggleList() {
  if (inList.value) return emit("remove", item.value.key);
  emit("add", item.value);
}

const lang = (c: string) => codeName(props.schedule.labels.lang, c);
const country = (c: string) => codeName(props.schedule.labels.country, c);
const targetName = (c: string) => codeName(props.schedule.labels.target, c);
const langBrief = (c: string) => langShort(props.schedule.labels.lang, c);
const targetBrief = (c: string) => shortName(targetName(c));
const siteName = (key: string | undefined) => (key ? props.schedule.sites[key]?.name : undefined);
</script>

<template>
  <aside
    class="drawer"
    :class="{ shift }"
    role="dialog"
    aria-label="Details"
    @keydown.esc.stop="emit('close')"
  >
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
          <dt>On air</dt>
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
            <small>{{ scheduleText(slot.broadcast) }}</small>
          </dd>
          <dt>Language</dt>
          <dd>{{ lang(slot.broadcast.lang) }} <small>({{ slot.broadcast.lang }})</small></dd>
          <dt>Target</dt>
          <dd>
            {{ targetName(slot.broadcast.target.key) }}
            <small>({{ slot.broadcast.target.key }})</small>
          </dd>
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
        <h4>
          Local FM station
          <span v-if="tx" class="tier" :title="PROXIMITY_HINT[tx.proximity]">
            <i class="px" :style="{ background: fmColor(fm) }" />{{ PROXIMITY_LABEL[tx.proximity] }}
          </span>
        </h4>
        <p>On air around the clock.</p>
        <p v-if="fm.note">{{ fm.note }}</p>
        <p v-if="fm.programmeUrl" class="hint">
          <a :href="fm.programmeUrl" target="_blank" rel="noopener">About the programme</a>
        </p>
      </section>

      <section v-if="fm">
        <h4>Transmitter</h4>
        <dl v-if="tx">
          <dt>Site</dt>
          <dd>
            <a v-if="tx.siteUrl" :href="tx.siteUrl" target="_blank" rel="noopener">{{
              tx.site ?? "Site"
            }}</a>
            <template v-else>{{ tx.site ?? "not named" }}</template>
          </dd>
          <dt>Distance</dt>
          <dd>
            {{ Math.round(tx.distanceKm).toLocaleString() }} km, bearing
            {{ Math.round(tx.bearingDeg) }}° {{ compass(tx.bearingDeg) }}
            <small class="more">{{ PROXIMITY_HINT[tx.proximity] }}.</small>
          </dd>
          <dt>Power</dt>
          <dd>
            <template v-if="tx.erpKw !== undefined">{{ tx.erpKw }} kW ERP</template>
            <template v-else>not recorded</template>
            <small class="more">Estimated reach about {{ tx.reachKm }} km.</small>
          </dd>
          <template v-if="tx.polarization">
            <dt>Polarization</dt>
            <dd>
              {{ POLARIZATION_LABEL[tx.polarization] }}
              <WhipFigure :polarization="tx.polarization" :bearing-deg="tx.bearingDeg" />
            </dd>
          </template>
          <template v-if="tx.region">
            <dt>State</dt>
            <dd>{{ tx.region }}</dd>
          </template>
          <dt>Position</dt>
          <dd>
            {{ coord(tx.lat, "N", "S") }}, {{ coord(tx.lon, "E", "W") }}
            <a :href="mapUrl" target="_blank" rel="noopener">Map</a>
          </dd>
        </dl>
        <p v-else class="caveat">
          The transmitter is not known: only a scan has this station, and no listed transmitter
          within reach is on this frequency. Distance, power and polarization cannot be shown.
        </p>
      </section>

      <section v-if="fm">
        <h4>Where this comes from</h4>
        <ul class="evid">
          <li v-for="(e, i) in evidence" :key="i">
            <b>{{ e.label }}</b>
            <span v-if="e.detail"> · {{ e.detail }}</span>
            <small v-if="e.caveat || e.names.length">
              {{ e.caveat }}
              <template v-if="e.names.length">Named there: {{ e.names.join(", ") }}.</template>
            </small>
          </li>
        </ul>
        <p class="hint">
          <a :href="withBase('/planner/sources')">About the FM data and its licences</a>
        </p>
      </section>

      <section v-if="fm && fmElsewhere.length">
        <h4>Same programme on other frequencies</h4>
        <ul class="others">
          <li v-for="o in fmElsewhere" :key="fmKey(o)">
            <button @click="emit('selectFm', o)">
              <i class="px" :style="{ background: fmColor(o) }" />
              <b>{{ o.mhz.toFixed(1) }}</b> {{ fmSummary(o) }}
            </button>
          </li>
        </ul>
      </section>

      <section v-if="fm && fmCoChannel.length">
        <h4>Also on this channel</h4>
        <ul class="others">
          <li v-for="o in fmCoChannel" :key="fmKey(o)">
            <button @click="emit('selectFm', o)">
              <i class="px" :style="{ background: fmColor(o) }" />
              <b>{{ o.name }}</b> {{ fmSummary(o) }}
            </button>
          </li>
        </ul>
        <p class="hint">
          Stations sharing {{ fm.mhz.toFixed(1) }} MHz within reach: the stronger one usually wins,
          and at the edge they interfere.
        </p>
      </section>

      <!-- same frequency -->
      <section v-if="slot">
        <h4>Other broadcasts on {{ slot.broadcast.khz }} kHz in this window</h4>
        <p v-if="!others.length" class="hint">None in this window.</p>
        <ul v-else class="others">
          <li v-for="o in others" :key="o.slot.broadcast.id + o.slot.from.getTime()">
            <button @click="emit('select', o.slot)">
              <b>{{ fmtLocal(o.slot.from) }}–{{ fmtLocal(o.slot.to) }}</b>
              {{ o.slot.broadcast.station }}
              <small>({{ o.slot.broadcast.lang }}, {{ o.slot.bestLevel }})</small>
            </button>
            <span v-if="o.overlap" class="clash">overlaps: expect interference</span>
          </li>
        </ul>
      </section>

      <!-- the whole station -->
      <section v-if="slot">
        <h4>{{ slot.broadcast.station }} in this window</h4>
        <StationOverview
          :slot="slot"
          :all-slots="allSlots"
          :window="window"
          :at="at"
          :lang-name="langBrief"
          :target-name="targetBrief"
          :site-name="siteName"
          @select="emit('select', $event)"
        />
      </section>

      <!-- the antenna's size for this frequency -->
      <section v-if="antenna.selected">
        <h4>Antenna</h4>
        <AntennaAdvice :setup="antenna" :khz="item.khz" :input="receiver.antennaInput" />
      </section>

      <!-- tuning -->
      <section class="tune">
        <h4>Tune it on your {{ receiver.label }}</h4>
        <table>
          <tbody>
            <tr>
              <th>Mode</th>
              <td>{{ hint.mode }}</td>
            </tr>
            <tr>
              <th>Step</th>
              <td>{{ stepText }}</td>
            </tr>
            <tr v-if="hint.bandwidth">
              <th>Bandwidth</th>
              <td>{{ hint.bandwidth }}</td>
            </tr>
          </tbody>
        </table>
        <ul v-if="hint.notes.length" class="notes">
          <li v-for="n in hint.notes" :key="n">{{ n }}</li>
        </ul>
        <p v-if="receiver.docsPath" class="hint">
          <a :href="withBase(receiver.docsPath)">More about this radio</a>
        </p>

        <div v-for="l in lines" :key="l.exporter.id" class="copy">
          <label>
            {{ l.exporter.label }}
            <template v-for="o in l.exporter.options ?? []" :key="o.id">
              , {{ o.label.toLowerCase() }}
              <input
                v-model.number="optionValues[optKey(l.exporter.id, o.id)]"
                type="number"
                :min="o.min"
                :max="o.max"
                :placeholder="String(o.default)"
              />
            </template>
          </label>
          <div v-if="l.text" class="line">
            <code>{{ l.text }}</code
            ><button @click="copy(l.exporter.id, l.text)">
              {{ copied === l.exporter.id ? "Copied" : "Copy" }}
            </button>
          </div>
          <p v-for="(w, i) in l.warnings" :key="i" class="hint">{{ w }}</p>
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
.drawer.shift {
  right: 0;
}
@media (min-width: 1500px) {
  .drawer.shift {
    right: min(460px, 100vw);
  }
}
.notes {
  margin: 4px 0 0;
  padding-left: 18px;
  font-size: 12.5px;
}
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
/* The proximity tier: a dot in the tier's colour, the word in the text colour. */
.tier {
  padding: 0 8px 0 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  font-size: 11px;
  text-transform: none;
  letter-spacing: 0;
  color: var(--vp-c-text-1);
}
.evid {
  margin: 0;
  padding-left: 18px;
  list-style: disc;
  font-size: 12.5px;
  line-height: 1.5;
}
.evid b {
  font-weight: 600;
}
.evid li + li {
  margin-top: 4px;
}
.evid small,
small.more {
  display: block;
  font-size: 12px;
  line-height: 1.4;
}
.px {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 4px;
  border-radius: 50%;
}
dd a,
.hint a {
  color: var(--vp-c-brand-1);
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
