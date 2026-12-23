<script setup lang="ts">
// The Details tab: how to tune the selection, why it should or should not be
// audible, what else is on its frequency, and where else the station is.
import { computed, ref, watch } from "vue";
import { withBase } from "vitepress";
import type {
  Conditions,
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
import { nearestWeather } from "../../domain/propagation.ts";
import { candidatesAt, isCloseCall, sampleAt } from "../dial.ts";
import { nearestAudible, type Near } from "../find.ts";
import {
  compass,
  fmColor,
  fmtKhz,
  fmtLocal,
  fmtMinutes,
  focusSample,
  LEVEL_LABEL,
  plural,
  unitOf,
  type Selection,
} from "../helpers.ts";
import type { Lanes } from "../lanes.ts";
import {
  audibleRivals,
  byFrequency,
  currentOrNext,
  isOnAir,
  listItemOf,
  noiseTag,
  untilText,
} from "../rows.ts";
import { dialKey } from "../../app/radio-tune.ts";
import type { AntennaSetup } from "../composables/use-antenna.ts";
import type { RadioSession } from "../composables/use-radio.ts";
import { isFmKhz } from "../find.ts";
import { isFresh, targetOf } from "../on-radio.ts";
import { useExports } from "../composables/use-exports.ts";
import AntennaAdvice from "./antenna-advice.vue";
import ReceptionForecast from "./reception-forecast.vue";
import ReceptionFactors from "./reception-factors.vue";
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
  conditions: Conditions;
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
const { station: mapStation, open: mapOpen, signal } = useSignalMap();
const broadcast = computed(() => mapStation.value?.sample?.broadcast ?? slot.value?.broadcast);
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
const missing = computed(() => {
  const x = sample.value;
  if (!x || x.prediction.reasons.some((r) => r.code === "site-unknown")) return "";
  const c = props.conditions;
  const gaps: string[] = [];
  if (x.prediction.mufKhz !== undefined) {
    if (c.sfi === undefined) gaps.push("solar flux assumed at 100");
    if (c.kp === undefined) gaps.push("Kp unavailable");
  }
  if (!nearestWeather(c, x.at)) gaps.push("no local weather for this hour");
  return gaps.join(" · ");
});

// --------------------------------------------------- frequency, elsewhere
const t = computed(() => props.at.getTime());
const here = computed(() => props.allSlots.filter((s) => s.broadcast.khz === khz.value));
const current = computed(() => candidatesAt(here.value, t.value));
const rival = computed(() => {
  if (!slot.value || !onAir.value) return;
  return audibleRivals(current.value, slot.value)[0];
});
const close = computed(() => isCloseCall(current.value, slot.value));
const onFrequency = computed(() =>
  here.value
    .map((s) => {
      const now = isOnAir(s, props.at) ? sampleAt(s.samples, t.value)?.prediction : undefined;
      return { s, now };
    })
    .toSorted(
      (a, b) =>
        Number(!!b.now) - Number(!!a.now) ||
        (b.now?.score ?? 0) - (a.now?.score ?? 0) ||
        a.s.from.getTime() - b.s.from.getTime(),
    ),
);
const showAll = ref(false);
watch(khz, () => {
  showAll.value = false;
});
const elsewhere = computed(() => {
  const name = broadcast.value?.station;
  if (!name) return [];
  const by = byFrequency(
    props.allSlots.filter((s) => s.broadcast.station === name && s.broadcast.khz !== khz.value),
  );
  return [...by.values()]
    .flatMap((l) => candidatesAt(l, t.value).slice(0, 1))
    .toSorted((a, b) => b.score - a.score);
});
const alternative = computed(() => {
  const b = broadcast.value;
  if (!b || b.service || !onAir.value || level.value === "likely") return;
  return elsewhere.value.find(
    (c) => c.level === "likely" && c.slot.broadcast.lang === b.lang && !c.slot.broadcast.service,
  );
});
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
const unusual = computed(() => broadcast.value && statusText(broadcast.value));
const heard = computed(() => {
  const ym = broadcast.value?.lastHeard;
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
          <svg
            width="15"
            height="15"
            viewBox="0 0 16 16"
            :fill="inList ? 'currentColor' : 'none'"
            stroke="currentColor"
            stroke-width="1.4"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path
              d="M8 1 10.1 5.4 15 6.1 11.5 9.5 12.3 14.5 8 12.1 3.7 14.5 4.5 9.5 1 6.1 5.9 5.4Z"
            />
          </svg>
          {{ inList ? "In my list" : "Add to list" }}
        </button>
      </div>
      <h2>{{ title }}</h2>
      <p v-if="slot" class="pl-muted">
        {{ langName(slot.broadcast.lang)
        }}<template v-if="slot.broadcast.target.key">
          · {{ targetName(slot.broadcast.target.key) }}</template
        >
        ·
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

    <ReceptionForecast
      v-if="sample"
      :sample="sample"
      :slot="slot"
      :at="at"
      @at="emit('at', $event)"
    >
      <p v-if="broadcast && noiseTag(broadcast.service)">
        {{ broadcast.service === "digital" ? "Digital signal" : "Jammer" }} · Expect noise on an
        analogue radio.
      </p>
      <p v-if="rival" class="clash">
        <b>{{
          close
            ? "Close call"
            : rival.score > sample.prediction.score
              ? "May be stronger"
              : "May interfere"
        }}</b>
        ·
        <button class="pl-link" type="button" @click="pick(rival.slot)">
          {{ rival.slot.broadcast.station }}
        </button>
        ({{ noiseTag(rival.slot.broadcast.service) || langName(rival.slot.broadcast.lang) }},
        {{ Math.round(rival.score) }})
      </p>
      <p v-if="alternative">
        Also in {{ langName(alternative.slot.broadcast.lang) }} ·
        <button type="button" class="pl-link" @click="pick(alternative.slot)">
          Try {{ alternative.slot.broadcast.khz }} kHz (likely) →
        </button>
      </p>
      <p v-if="slot && !signal">No known site. Only the schedule and reception reports count.</p>
      <p v-else-if="signal?.station.rough">The transmitter location is approximate.</p>
      <p
        v-if="
          broadcast &&
          sample.prediction.reasons.some((r) => r.code === 'power') &&
          broadcast.powerKw === undefined
        "
      >
        Power unknown. The forecast assumes a small transmitter.
      </p>
      <p v-if="missing" class="pl-muted pl-small">{{ missing }}</p>
      <p v-if="unusual">{{ unusual }}. This broadcast may be off air.</p>
      <p v-if="heard?.old">Last heard in {{ heard.text }}. It may have left the air since.</p>
    </ReceptionForecast>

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
      <p v-if="broadcast?.service === 'utility' && listenMode(broadcast) === 'USB'" class="pl-note">
        Use USB for this single-sideband service. In AM the voice sounds garbled.
      </p>
      <p v-if="hint.notes.length" class="pl-muted pl-small">{{ hint.notes.join(" · ") }}</p>
    </section>

    <ReceptionFactors
      v-if="sample"
      :prediction="sample.prediction"
      :sampled-at="sample.at"
      :broadcast="broadcast"
      :aim="signal?.aim"
      :schedule="schedule"
      :conditions="conditions"
    />

    <TransmitterPath
      v-if="slot"
      :slot="slot"
      :schedule="schedule"
      :place="place"
      :web-receivers="webReceivers"
    />

    <p v-if="act">{{ act.note }}</p>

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

    <template v-if="slot || selection.kind === 'khz'">
      <section v-if="here.length">
        <h3>On {{ khz }} in these hours</h3>
        <ul class="rows">
          <li
            v-for="{ s, now: forecast } in showAll ? onFrequency : onFrequency.slice(0, 8)"
            :key="s.broadcast.id + s.from.getTime()"
          >
            <button
              type="button"
              :class="{ cur: s === slot }"
              :aria-current="s === slot || undefined"
              @click="pick(s)"
            >
              <i
                class="pl-lvl"
                :class="forecast?.level ?? s.bestLevel"
                :title="forecast?.level ?? 'Best during airing: ' + s.bestLevel"
              />
              <span class="k">{{ forecast ? fmtLocal(at) : fmtLocal(s.from) }}</span>
              <span class="n">
                {{ s.broadcast.station }}
                <span class="pl-muted">{{ langName(s.broadcast.lang) }}</span>
              </span>
              <span v-if="forecast" class="pl-pill" :class="forecast.level"
                >{{ Math.round(forecast.score)
                }}<span class="sr"> {{ forecast.level }}, {{ untilText(s) }}</span></span
              >
              <span v-else class="pl-muted">{{ untilText(s) }}</span>
            </button>
          </li>
        </ul>
        <button
          v-if="here.length > 8"
          type="button"
          class="pl-link"
          :aria-expanded="showAll"
          @click="showAll = !showAll"
        >
          {{ showAll ? "Show fewer" : "Show all " + here.length + " broadcasts" }}
        </button>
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
        <li v-for="c in elsewhere.slice(0, 5)" :key="c.slot.broadcast.id">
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
      <details v-if="slot && broadcast" class="pl-fold">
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
            {{ fmtMinutes(broadcast.startUtc) }} to {{ fmtMinutes(broadcast.endUtc) }} UTC
            <small>{{ scheduleText(broadcast) }}</small>
          </dd>
          <dt>Language</dt>
          <dd>
            {{
              broadcast.lang
                .split(",")
                .map((c) => codeName(labels.lang, c.trim()))
                .join("; ")
            }}
          </dd>
          <dt>Target</dt>
          <dd>{{ codeName(labels.target, broadcast.target.key) }}</dd>
          <dt>Country</dt>
          <dd>{{ codeName(labels.country, broadcast.country) }}</dd>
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
  gap: 14px;
  padding: 16px 18px 20px;
}
/* Put the globe in sight beside the map, including on short screens. */
.mapped > header,
.mapped > .forecast,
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
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.khz {
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
}
.khz .pl-mono {
  font-size: 30px;
  line-height: 36px;
  letter-spacing: -0.5px;
}
h2 {
  margin: 4px 0 2px;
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
.dp .forecast {
  gap: 6px;
}
.clash b {
  font-weight: 600;
}
.factors,
.tp {
  border-top: 1px solid var(--line);
  padding-top: 12px;
}
.near {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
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
  flex-wrap: wrap;
  gap: 10px;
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
.rows {
  padding: 0;
  list-style: none;
}
.rows button {
  display: flex;
  align-items: center;
  gap: 8px;
  width: calc(100% + 12px);
  min-height: 32px;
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
