<script setup lang="ts">
// The Details tab: how to tune the selection, why it should or should not be
// audible, what else is on its frequency, and where else the station is.
import { computed } from "vue";
import { withBase } from "vitepress";
import type {
  FmStation,
  ListItem,
  Place,
  PredictionSample,
  RuntimeSchedule,
  Slot,
  Window,
} from "../../domain/types.ts";
import type { ReceiverProfile, RegionConfig } from "../../ports/index.ts";
import { BANDS, bandFor } from "../../domain/bands.ts";
import {
  codeName,
  lastHeardText,
  listenMode,
  reasonText,
  scheduleText,
  statusText,
  yearsSince,
} from "../../domain/schedule.ts";
import { adviseAntenna } from "../../domain/antenna.ts";
import { adviceText } from "../../app/antenna.ts";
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
import { candidatesAt } from "../dial.ts";
import { nearestAudible, type Near } from "../find.ts";
import {
  compass,
  fmColor,
  fmtKhz,
  fmtLocal,
  fmtMinutes,
  fmtUtc,
  focusSample,
  LEVEL_LABEL,
  plural,
  unitOf,
  type Selection,
} from "../helpers.ts";
import type { Lanes } from "../lanes.ts";
import { currentOrNext, isOnAir, listItemOf, untilText } from "../rows.ts";
import { dialKey } from "../../app/radio-tune.ts";
import type { AntennaSetup } from "../composables/use-antenna.ts";
import type { RadioSession } from "../composables/use-radio.ts";
import { isFmKhz } from "../find.ts";
import { isFresh, targetOf } from "../on-radio.ts";
import { useExports } from "../composables/use-exports.ts";
import AntennaAdvice from "./antenna-advice.vue";
import StationOverview from "./station-overview.vue";
import { useSignalMap } from "../composables/use-signal-map.ts";
import PathActions from "./path-actions.vue";
import TransmitterPath from "./transmitter-path.vue";
import TuneButton from "./tune-button.vue";
import WhipFigure from "./whip-figure.vue";

const props = defineProps<{
  selection: Selection;
  allSlots: readonly Slot[];
  schedule: RuntimeSchedule;
  /** Every FM station for the place: the same programme and the same channel elsewhere. */
  fm: readonly FmStation[];
  lanes: Lanes;
  window: Window;
  at: Date;
  /** The clock: a radio can only be tuned to what is on air now. */
  now: Date;
  /** The radio's connection; absent where there can be none. */
  radio?: RadioSession;
  place: Place;
  inList: boolean;
  canAsk: boolean;
  receiver: ReceiverProfile;
  /** Public receivers to compare with. */
  webReceivers?: RegionConfig["webReceivers"];
  antenna: AntennaSetup;
  langName: (code: string) => string;
  targetName: (code: string) => string;
}>();
const emit = defineEmits<{
  select: [Selection];
  star: [];
  ask: [Slot];
  /** Go to a time inside the plan. */
  at: [Date];
}>();
const pick = (slot: Slot) => emit("select", { kind: "slot", slot });

// -------------------------------------------------------- the selection
const slot = computed(() => (props.selection.kind === "slot" ? props.selection.slot : undefined));
const act = computed(() =>
  props.selection.kind === "activity" ? props.selection.activity : undefined,
);
const fm = computed(() => (props.selection.kind === "fm" ? props.selection.station : undefined));
const khz = computed(() => {
  const s = props.selection;
  if (s.kind === "slot") return s.slot.broadcast.khz;
  if (s.kind === "activity") return s.activity.fromKhz;
  return s.kind === "fm" ? Math.round(s.station.mhz * 1000) : s.khz;
});
const title = computed(
  () =>
    slot.value?.broadcast.station ??
    act.value?.label ??
    fm.value?.name ??
    (isFmKhz(khz.value) ? "No station known here" : `Nothing on air at ${fmtLocal(props.at)}`),
);
const { station: mapStation, open: mapOpen, signal, channel } = useSignalMap();
const onAir = computed(() => !!mapStation.value?.onAir);
const item = computed<ListItem | undefined>(() => listItemOf(props.selection));

const near = computed<{ below?: Near; above?: Near }>(() =>
  fm.value ? {} : nearestAudible(props.allSlots, khz.value, props.at.getTime()),
);

// --------------------------------------------------------------- tuning
const band = computed(
  () =>
    slot.value?.band ??
    act.value?.band ??
    bandFor(khz.value) ??
    BANDS.find((b) => b.id === "sw-other")!,
);
const lane = computed(() => props.lanes.laneOf(khz.value, band.value));
const hint = computed(() =>
  props.receiver.tuningHint({
    khz: khz.value,
    mode: item.value?.mode ?? "AM",
    band: band.value,
  }),
);
const notes = computed(() => {
  const b = slot.value?.broadcast;
  const out: string[] = [];
  if (b?.service === "digital")
    out.push("A digital signal: an analogue radio hears it as steady noise.");
  if (b?.service === "jammer")
    out.push("A jammer: it is there to cover other stations, so expect noise, not a programme.");
  if (b?.service === "utility" && listenMode(b) === "USB")
    out.push("A single-sideband service: use USB; in AM the voice sounds garbled.");
  return [...out, ...hint.value.notes];
});

// ------------------------------------------------------------- the radio
const target = computed(() => targetOf(props.selection));
/** The radio plays what is on air now, whatever time the plan shows. */
const remark = computed(() => {
  const s = slot.value;
  if (!s || isOnAir(s, props.now)) return undefined;
  return s.from > props.now ? `On air from ${fmtLocal(s.from)}.` : "No longer on air.";
});
const reading = computed(() => {
  const r = props.radio?.readings.get(dialKey(target.value));
  return r && isFresh(r, props.now.getTime()) ? r : undefined;
});

// --------------------------------------------------------------- reasons
const sample = computed<PredictionSample | undefined>(() => {
  if (slot.value) return mapStation.value?.sample;
  const s = act.value?.samples;
  return s ? focusSample(s, props.at) : undefined;
});
const level = computed(() => sample.value?.prediction.level ?? "unlikely");
const reasons = computed(() =>
  (sample.value?.prediction.reasons ?? [])
    // A distance too short to cost a point is no reason.
    .filter((r) => r.code !== "distance" || Math.round(r.effect) !== 0)
    .map((r) => {
      const b = slot.value?.broadcast;
      return b ? { ...r, text: reasonText(r, b.target, props.schedule.labels) } : r;
    })
    .toSorted((a, b) => Math.abs(b.effect) - Math.abs(a.effect)),
);
const signed = (n: number) => {
  const r = Math.round(n);
  return r > 0 ? `+${r}` : r < 0 ? `−${-r}` : "0";
};

// --------------------------------------------------- frequency, elsewhere
const t = computed(() => props.at.getTime());
const here = computed(() =>
  props.allSlots
    .filter((s) => s.broadcast.khz === khz.value)
    .toSorted((a, b) => a.from.getTime() - b.from.getTime() || b.best - a.best),
);
/** Others on the air together with the selection. */
const rivals = computed(() => {
  return slot.value && onAir.value ? Math.max(0, channel.value.length - 1) : 0;
});
const elsewhere = computed(() => {
  const name = slot.value?.broadcast.station;
  if (!name) return [];
  return candidatesAtEach(
    props.allSlots.filter((s) => s.broadcast.station === name && s.broadcast.khz !== khz.value),
  ).slice(0, 5);
});
function candidatesAtEach(slots: readonly Slot[]) {
  const by = new Map<number, Slot[]>();
  for (const s of slots) by.set(s.broadcast.khz, [...(by.get(s.broadcast.khz) ?? []), s]);
  return [...by.values()]
    .flatMap((l) => candidatesAt(l, t.value).slice(0, 1))
    .toSorted((a, b) => b.score - a.score);
}
const startText = (s: Slot) =>
  s.from <= props.window.from ? `before ${fmtLocal(props.window.from)}` : fmtLocal(s.from);
const next = computed(() => {
  const s = slot.value;
  if (!s || onAir.value) return undefined;
  const same = props.allSlots.filter(
    (o) =>
      o.broadcast.khz === s.broadcast.khz &&
      o.broadcast.station === s.broadcast.station &&
      o.broadcast.lang === s.broadcast.lang,
  );
  return currentOrNext(same, props.at);
});

// ----------------------------------------------------------------- facts
const labels = computed(() => props.schedule.labels);
const siteName = (key: string | undefined) => (key ? props.schedule.sites[key]?.name : undefined);
const unusual = computed(() => (slot.value ? statusText(slot.value.broadcast) : undefined));
const heard = computed(() => {
  const ym = slot.value?.broadcast.lastHeard;
  return ym ? { text: lastHeardText(ym), old: yearsSince(ym, props.at) >= 2 } : undefined;
});
const station = computed(() => {
  const name = slot.value?.broadcast.station;
  const mine = props.allSlots.filter((s) => s.broadcast.station === name);
  return {
    freqs: new Set(mine.map((s) => s.broadcast.khz)).size,
    langs: new Set(mine.map((s) => s.broadcast.lang)).size,
  };
});
const antennaBrief = computed(() => {
  const a = props.antenna.selected;
  if (!a) return "";
  const socket = props.antenna.input ?? props.receiver.antennaInput ?? "matched";
  return adviceText(a, adviseAntenna(a, khz.value, socket), khz.value)
    .set.replace(/\.$/u, "")
    .toLowerCase();
});

// -------------------------------------------------------------------- FM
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
  const m = tx.value;
  return m
    ? `https://www.openstreetmap.org/?mlat=${m.lat}&mlon=${m.lon}#map=13/${m.lat}/${m.lon}`
    : undefined;
});
const coord = (v: number, pos: string, neg: string) =>
  `${Math.abs(v).toFixed(4)}° ${v >= 0 ? pos : neg}`;

// ---------------------------------------------------------------- export
const { typed, keyOf, files, copied, copy } = useExports(
  () => props.receiver,
  () => (item.value ? [item.value] : []),
);
/** Data lines only: the header counts when something follows it. */
const lines = computed(() =>
  files.value.map((f) => {
    const all = f.text.split("\n").filter(Boolean);
    const data = all.length > 1 ? all.slice(1) : f.warnings.length ? [] : all;
    return { ...f, text: data.join("\n") };
  }),
);
</script>

<template>
  <div class="dp" :class="{ mapped: mapOpen }">
    <header>
      <div class="big">
        <p class="khz"><span class="pl-mono">{{ fmtKhz(khz) }}</span> {{ unitOf(khz) }}</p>
        <button
          v-if="item"
          type="button"
          class="pl-btn"
          :aria-pressed="inList"
          @click="emit('star')"
        >
          {{ inList ? "In my list" : "Add to list" }}
        </button>
      </div>
      <h2>{{ title }}</h2>
      <p v-if="slot" class="pl-muted">
        {{ langName(slot.broadcast.lang)
        }}<template v-if="slot.broadcast.target.key"
          >, to {{ targetName(slot.broadcast.target.key) }}</template
        >,
        <template v-if="onAir">{{ untilText(slot) }}</template>
        <template v-else>{{ startText(slot) }} to {{ fmtLocal(slot.end ?? slot.to) }}</template>
      </p>
      <p v-else-if="act" class="pl-muted">
        {{ act.fromKhz === act.toKhz ? act.fromKhz : `${act.fromKhz} to ${act.toKhz}` }} kHz,
        {{ act.mode }}. An activity, not a schedule.
      </p>
      <p v-else-if="fm" class="pl-muted">
        <span v-if="tx" :title="PROXIMITY_HINT[tx.proximity]"
          ><i class="px" :style="{ background: fmColor(fm) }" />{{
            PROXIMITY_LABEL[tx.proximity]
          }}, </span
        >on air around the clock
      </p>
      <div v-if="near.below || near.above" class="near">
        <span class="pl-muted">Nearest audible</span>
        <button
          v-if="near.below"
          type="button"
          class="pl-btn chip"
          :title="near.below.top.slot.broadcast.station"
          @click="pick(near.below.top.slot)"
        >
          <span aria-hidden="true">←</span> {{ near.below.khz }}
        </button>
        <button
          v-if="near.above"
          type="button"
          class="pl-btn chip"
          :title="near.above.top.slot.broadcast.station"
          @click="pick(near.above.top.slot)"
        >
          {{ near.above.khz }} <span aria-hidden="true">→</span>
        </button>
      </div>
    </header>

    <div v-if="slot && !onAir" class="off">
      <span>Not on air at {{ fmtLocal(at) }}.</span>
      <button
        v-if="next && next.from > at"
        type="button"
        class="pl-btn"
        @click="emit('at', next.from)"
      >
        Go to {{ fmtLocal(next.from) }}
      </button>
    </div>

    <section aria-label="Settings on the radio">
      <dl class="tune">
        <div>
          <dt>Band</dt>
          <dd>
            {{ lane?.label ?? band.label }}
            <small v-if="lane?.other && !lane.catchAll">{{ lane.other }}</small>
          </dd>
        </div>
        <div>
          <dt>Mode</dt>
          <dd>{{ hint.mode }}</dd>
        </div>
        <div>
          <dt>Step</dt>
          <dd>{{ hint.stepKhz }} kHz</dd>
        </div>
        <div v-if="hint.bandwidth">
          <dt>Bandwidth</dt>
          <dd>{{ hint.bandwidth }}</dd>
        </div>
      </dl>
      <TuneButton
        v-if="radio"
        :radio="radio"
        :target="target"
        :name="`${fmtKhz(khz)} ${unitOf(khz)}`"
        :remark="remark"
      />
      <p v-if="reading" class="meas">
        Measured on your radio at {{ fmtLocal(new Date(reading.at)) }}:
        <b>SNR {{ reading.snr }} dB</b
        ><template v-if="!reading.snr">, nothing above the noise</template>.
      </p>
      <ul v-if="notes.length" class="notes">
        <li v-for="n in notes" :key="n">{{ n }}</li>
      </ul>
    </section>

    <section v-if="sample">
      <h3>
        Why {{ LEVEL_LABEL[level].toLowerCase() }}
        <span class="pl-pill" :class="level">{{ Math.round(sample.prediction.score) }} of 100</span>
      </h3>
      <ul class="why">
        <li><b>50</b><span>{{ act ? "Every signal" : "Every broadcast" }} starts here.</span></li>
        <li
          v-for="(r, i) in reasons"
          :key="i"
          :class="{ pos: Math.round(r.effect) > 0, neg: Math.round(r.effect) < 0 }"
        >
          <b>{{ signed(r.effect) }}</b><span>{{ r.text }}</span>
        </li>
      </ul>
      <p v-if="unusual" class="pl-note">{{ unusual }}</p>
      <p v-if="heard?.old" class="pl-note">{{ heard.text }}: it may have left the air since.</p>
    </section>

    <TransmitterPath
      v-if="slot"
      :slot="slot"
      :schedule="schedule"
      :place="place"
      :web-receivers="webReceivers"
    />

    <p v-if="act">{{ act.note }}</p>

    <template v-if="slot || selection.kind === 'khz'">
      <section v-if="here.length">
        <h3>On {{ khz }} in these hours</h3>
        <ul class="rows">
          <li v-for="s in here.slice(0, 8)" :key="s.broadcast.id + s.from.getTime()">
            <button
              type="button"
              :class="{ cur: s === slot }"
              :aria-current="s === slot || undefined"
              @click="pick(s)"
            >
              <i class="pl-lvl" :class="s.bestLevel" :title="s.bestLevel" />
              <span class="k">{{ fmtLocal(s.from) }}</span>
              <span class="n">
                {{ s.broadcast.station }}
                <span class="pl-muted">{{ langName(s.broadcast.lang) }}</span>
              </span>
              <span class="pl-muted">{{ untilText(s) }}</span>
            </button>
          </li>
        </ul>
        <p v-if="here.length > 8" class="pl-muted">and {{ here.length - 8 }} more</p>
        <p v-if="rivals" class="pl-muted">
          {{ plural(rivals, "other") }} at the same time: expect interference, and listen for the
          language.
        </p>
      </section>
      <p v-else>
        <template v-if="isFmKhz(khz)">
          No FM list has a station on {{ fmtKhz(khz) }} MHz near this place. If you hear one, its
          name is on the radio's display (RDS).
        </template>
        <template v-else>
          The schedule has nothing on {{ khz }} kHz in these hours. A signal here may be a local
          noise, a station that is not listed, or one next to it.
        </template>
      </p>
    </template>

    <section v-if="elsewhere.length">
      <h3>{{ title }} elsewhere at {{ fmtLocal(at) }}</h3>
      <ul class="rows">
        <li v-for="c in elsewhere" :key="c.slot.broadcast.id">
          <button type="button" @click="pick(c.slot)">
            <i class="pl-lvl" :class="c.level" :title="c.level" />
            <span class="k">{{ c.slot.broadcast.khz }}</span>
            <span class="n">{{ langName(c.slot.broadcast.lang) }}</span>
            <span class="pl-muted">{{ untilText(c.slot) }}</span>
          </button>
        </li>
      </ul>
    </section>

    <!-- FM -->
    <template v-if="fm">
      <p v-if="fm.note">{{ fm.note }}</p>
      <section>
        <h3>Transmitter</h3>
        <div v-if="signal && !mapOpen" class="actions"><PathActions /></div>
        <dl v-if="tx" class="facts">
          <dt>Site</dt>
          <dd>
            <a v-if="tx.siteUrl" :href="tx.siteUrl" target="_blank" rel="noopener">{{
              tx.site ?? "Site"
            }}</a>
            <template v-else>{{ tx.site ?? "not named" }}</template>
          </dd>
          <dt>Distance</dt>
          <dd>
            {{ Math.round(tx.distanceKm).toLocaleString() }} km, {{ Math.round(tx.bearingDeg) }}°
            {{ compass(tx.bearingDeg) }}
            <small>{{ PROXIMITY_HINT[tx.proximity] }}.</small>
          </dd>
          <dt>Power</dt>
          <dd>
            {{ tx.erpKw === undefined ? "not recorded" : `${tx.erpKw} kW ERP` }}
            <small>Estimated reach about {{ tx.reachKm }} km.</small>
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
            <a :href="mapUrl" target="_blank" rel="noopener">OpenStreetMap ↗</a>
          </dd>
        </dl>
        <p v-else class="pl-note">
          The transmitter is not known: only a scan has this station, and no listed transmitter
          within reach is on this frequency. Distance, power and polarization cannot be shown.
        </p>
      </section>

      <section v-if="fmElsewhere.length">
        <h3>Same programme on other frequencies</h3>
        <ul class="rows">
          <li v-for="o in fmElsewhere" :key="fmKey(o)">
            <button type="button" @click="emit('select', { kind: 'fm', station: o })">
              <i class="px" :style="{ background: fmColor(o) }" />
              <span class="k">{{ o.mhz.toFixed(1) }}</span>
              <span class="n pl-muted">{{ fmSummary(o) }}</span>
            </button>
          </li>
        </ul>
      </section>
      <section v-if="fmCoChannel.length">
        <h3>Also on this channel</h3>
        <ul class="rows">
          <li v-for="o in fmCoChannel" :key="fmKey(o)">
            <button type="button" @click="emit('select', { kind: 'fm', station: o })">
              <i class="px" :style="{ background: fmColor(o) }" />
              <span class="n">{{ o.name }} <span class="pl-muted">{{ fmSummary(o) }}</span></span>
            </button>
          </li>
        </ul>
        <p class="pl-muted">The stronger one usually wins; at the edge of both they interfere.</p>
      </section>
      <section>
        <h3>Where this comes from</h3>
        <ul class="notes">
          <li v-for="(e, i) in evidence" :key="i">
            <b>{{ e.label }}</b><template v-if="e.detail">, {{ e.detail }}</template>.
            <span class="pl-muted">{{ e.caveat }}</span>
            <span v-if="e.names.length" class="pl-muted">
              Named there: {{ e.names.join(", ") }}.</span
            >
          </li>
        </ul>
        <p>
          <a v-if="fm.programmeUrl" :href="fm.programmeUrl" target="_blank" rel="noopener"
            >About the programme</a
          >
          <a :href="withBase('/planner/sources')">FM data and licences</a>
        </p>
      </section>
    </template>

    <button v-if="slot && canAsk" type="button" class="pl-btn ai ask" @click="emit('ask', slot)">
      Ask the assistant about this
    </button>

    <div class="folds">
      <details v-if="slot" class="pl-fold">
        <summary>
          <span
            >Full schedule
            <small
              >{{ plural(station.freqs, "frequency", "frequencies") }},
              {{ plural(station.langs, "language") }}</small
            ></span
          >
          <span class="pl-caret" aria-hidden="true" />
        </summary>
        <dl class="facts">
          <dt>Days, times</dt>
          <dd>
            {{ fmtMinutes(slot.broadcast.startUtc) }} to {{ fmtMinutes(slot.broadcast.endUtc) }} UTC
            <small>{{ scheduleText(slot.broadcast) }}</small>
          </dd>
          <dt>Language</dt>
          <dd>
            {{
              slot.broadcast.lang
                .split(",")
                .map((c) => codeName(labels.lang, c.trim()))
                .join("; ")
            }}
          </dd>
          <dt>Target</dt>
          <dd>{{ codeName(labels.target, slot.broadcast.target.key) }}</dd>
          <dt>Country</dt>
          <dd>{{ codeName(labels.country, slot.broadcast.country) }}</dd>
          <template v-if="heard && !heard.old">
            <dt>Last heard</dt>
            <dd>{{ heard.text }}</dd>
          </template>
        </dl>
        <StationOverview
          :slot="slot"
          :all-slots="allSlots"
          :window="window"
          :at="at"
          :lang-name="langName"
          :target-name="targetName"
          :site-name="siteName"
          @select="pick"
        />
      </details>
      <details v-if="antenna.selected" class="pl-fold">
        <summary>
          <span>Antenna <small>{{ antennaBrief }}</small></span>
          <span class="pl-caret" aria-hidden="true" />
        </summary>
        <AntennaAdvice :setup="antenna" :khz="khz" :input="receiver.antennaInput" />
      </details>
      <details v-if="item && lines.length" class="pl-fold">
        <summary>
          <span
            >Export lines
            <small>{{ lines.map((l) => l.exporter.filename).join(", ") }}</small></span
          >
          <span class="pl-caret" aria-hidden="true" />
        </summary>
        <div class="exp">
          <div v-for="l in lines" :key="l.exporter.id">
            <div class="lab">
              {{ l.exporter.label }}
              <label v-for="o in l.exporter.options ?? []" :key="o.id"
                >{{ o.label }}
                <input
                  v-model.number="typed[keyOf(l.exporter, o)]"
                  class="pl-input"
                  type="number"
                  :min="o.min"
                  :max="o.max"
                  :placeholder="String(o.default)"
                />
              </label>
            </div>
            <div v-if="l.text" class="line">
              <code>{{ l.text }}</code>
              <button type="button" class="pl-btn chip" @click="copy(l.exporter.id, l.text)">
                {{ copied === l.exporter.id ? "Copied" : "Copy" }}
              </button>
            </div>
            <p v-for="(w, i) in l.warnings" :key="i" class="pl-muted">{{ w }}</p>
          </div>
          <p v-if="copied === 'failed'" class="pl-note">
            Copying did not work. Select the text and copy it by hand.
          </p>
        </div>
      </details>
    </div>
    <p class="sr" role="status">
      {{ fmtKhz(khz) }} {{ unitOf(khz) }}, {{ title
      }}<template v-if="slot && !onAir">, off air</template
      ><template v-if="sample">, {{ level }}, {{ Math.round(sample.prediction.score) }}</template>
      <template v-if="signal?.outcome"
        >. {{ signal.outcome.label }}. {{ signal.outcome.why }}</template
      >
    </p>
  </div>
</template>

<style scoped>
.dp {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 14px 18px 18px;
}
/* Put the globe in sight beside the map, including on short screens. */
.mapped > header,
.mapped > .off {
  order: -2;
}
.mapped > .tp {
  order: -1;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.big {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.khz {
  font-size: 16px;
  font-weight: 600;
}
.khz .pl-mono {
  font-size: 30px;
  line-height: 36px;
  letter-spacing: -0.5px;
}
h2 {
  font-size: 17px;
  font-weight: 600;
  line-height: 1.3;
}
h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
}
h3 .pl-muted {
  font-weight: 400;
}
section {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.near {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
}
.near .pl-btn {
  font-variant-numeric: tabular-nums;
}
.off {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 6px;
  background: var(--ex-possible-fill);
  color: var(--ex-possible-text);
}
.tune {
  display: flex;
  gap: 12px;
  margin: 0;
  padding: 9px 12px;
  border-radius: 6px;
  background: var(--soft);
}
.tune > div {
  flex: 1 1 auto;
}
.tune dt {
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.tune dd {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
}
.tune small {
  font-size: 12px;
  font-weight: 400;
  color: var(--vp-c-text-2);
}
.meas b {
  font-weight: 600;
}
.notes {
  padding-left: 17px;
  list-style: disc;
}
.notes b {
  font-weight: 600;
}
.why {
  display: grid;
  gap: 4px;
  padding: 0;
  list-style: none;
}
.why li {
  display: flex;
  gap: 10px;
}
.why b {
  flex: 0 0 28px;
  text-align: right;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-2);
}
.why .pos b {
  color: var(--ex-likely-text);
}
.why .neg b {
  color: var(--ex-error-text);
}
.rows {
  padding: 0;
  list-style: none;
}
.rows button {
  display: flex;
  align-items: center;
  gap: 8px;
  width: calc(100% + 12px);
  min-height: 26px;
  margin: 0 -6px;
  padding: 1px 6px;
  border-radius: 5px;
  text-align: left;
  color: var(--vp-c-text-1);
  cursor: pointer;
}
.rows button:hover {
  background: var(--soft);
}
.rows .cur {
  background: var(--ex-selected);
}
.rows .k {
  flex: 0 0 44px;
  font-family: var(--mono);
  font-weight: 600;
}
.rows .n {
  flex: 1;
  min-width: 0;
  font-weight: 500;
}
.rows .n .pl-muted,
.rows .n.pl-muted {
  font-weight: 400;
}
.px {
  display: inline-block;
  flex: none;
  width: 9px;
  height: 9px;
  margin-right: 5px;
  border-radius: 50%;
}
.facts {
  display: grid;
  grid-template-columns: 88px 1fr;
  gap: 5px 10px;
  margin: 0;
}
.pl-fold .facts {
  margin-bottom: 14px;
}
.facts dt {
  color: var(--vp-c-text-2);
}
.facts dd {
  margin: 0;
}
.facts small {
  display: block;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
a {
  margin-right: 10px;
  color: var(--vp-c-brand-1);
}
a:hover {
  text-decoration: underline;
}
.ask {
  align-self: flex-start;
}
.exp {
  display: grid;
  gap: 10px;
}
.lab {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 10px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.lab input {
  width: 62px;
  height: 26px;
  margin-left: 4px;
}
.line {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
}
code {
  flex: 1;
  min-width: 0;
  padding: 4px 8px;
  border-radius: 5px;
  background: var(--soft);
  font-family: var(--mono);
  font-size: 12.5px;
  white-space: nowrap;
  user-select: all;
  overflow-x: auto;
}
</style>
