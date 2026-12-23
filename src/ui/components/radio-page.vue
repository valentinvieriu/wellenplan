<script setup lang="ts">
// The Radio Control page: talks to the receiver over USB serial, straight from the
// browser (Web Serial). The listener picks the port speed, connects, and
// disconnects again; in between the page holds the port. The tabs read the
// radio's settings, memories and station list, let the listener change them
// in the browser, and sync them back. Everything shown comes from the receiver
// profile's `link`. Local copies only (`vp run dev`): see `local` below.
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { withBase } from "vitepress";
import config from "../../../wellenplan.config.ts";
import type { ImportedStation } from "../../domain/types.ts";
import { createStore } from "../../app/storage.ts";
import { usePlace } from "../composables/use-place.ts";
import { useList } from "../composables/use-list.ts";
import { useImported } from "../composables/use-imported.ts";
import { useRadio } from "../composables/use-radio.ts";
import { useRadioDocs } from "../composables/use-radio-docs.ts";
import { useStationInfo } from "../composables/use-station-info.ts";
import RadioOverview from "./radio/radio-overview.vue";
import RadioSettings from "./radio/radio-settings.vue";
import RadioMemories from "./radio/radio-memories.vue";
import RadioStations from "./radio/radio-stations.vue";
import RadioFiles from "./radio/radio-files.vue";

// The page writes to a radio, and the command set was measured on one unit.
// It therefore runs on a local copy only; set this to true to publish it.
const local = import.meta.env.DEV;

const receiver = config.receiver;
const link = receiver.link;
const store = createStore(config.storagePrefix);
const { place, restore: restorePlace } = usePlace(config.region.defaultPlace, store);
const { list, restore: restoreList } = useList(store);
const imported = useImported(store, place);
const radio = useRadio(receiver, store, local);
const docs = useRadioDocs(radio, store);
const stationInfo = useStationInfo({
  config,
  place,
  favourites: list,
  measuredFm: imported.measuredFm,
});

const tabs = computed(() =>
  [
    { id: "overview", label: "Overview", changes: 0, on: true, docs: undefined },
    {
      id: "settings",
      label: link?.settings?.title ?? "Settings",
      changes: docs.settings.changes.size,
      on: !!link?.settings,
      docs: link?.settings?.docs,
    },
    {
      id: "memories",
      label: link?.memories?.title ?? "Memories",
      changes: docs.memories.changes.size,
      on: !!link?.memories,
      docs: link?.memories?.docs,
    },
    {
      id: "stations",
      label: link?.stations?.title ?? "Stations",
      changes: docs.stations.changes.size,
      on: !!link?.stations,
      docs: link?.stations?.docs,
    },
    {
      id: "files",
      label: link?.files?.title ?? "Files",
      changes: 0,
      on: !!(link?.drive || link?.readFile),
      docs: link?.files?.docs,
    },
  ].filter((t) => t.on),
);
const current = computed(() => tabs.value.find((t) => t.id === tab.value));
const tab = ref("overview");
function open(id: string) {
  tab.value = tabs.value.some((t) => t.id === id) ? id : "overview";
  if (typeof history !== "undefined") history.replaceState(history.state, "", `#${tab.value}`);
}
const fromHash = () => {
  const id = location.hash.slice(1);
  if (tabs.value.some((t) => t.id === id)) tab.value = id;
};

const glance = computed(() => {
  const now = radio.status;
  if (!now) return "";
  return now.mode === "FM" ? `${(now.khz / 1000).toFixed(2)} MHz FM` : `${now.khz} kHz ${now.mode}`;
});

onMounted(() => {
  restorePlace();
  restoreList();
  imported.restore();
  docs.restore();
  fromHash();
  window.addEventListener("hashchange", fromHash);
  // The lists show what our own data knows about each frequency.
  void stationInfo.load();
});
onBeforeUnmount(() => window.removeEventListener("hashchange", fromHash));

const importScan = (stations: readonly ImportedStation[]) =>
  imported.importStations({ label: "Radio scan" }, stations);
</script>

<template>
  <div class="radio">
    <h1>Radio Control</h1>
    <p v-if="!link" class="hint">
      The configured receiver ({{ receiver.label }}) has no USB serial link in its profile.
    </p>
    <section v-else-if="!local" class="explain" aria-labelledby="radio-explain">
      <h2 id="radio-explain">Control your {{ receiver.label }} from the browser</h2>
      <p>
        Radio Control talks to the radio over its USB cable, straight from the browser. With it you
        can:
      </p>
      <ul>
        <li>read what the radio is doing now: frequency, band, signal, battery and its screen;</li>
        <li>
          read the settings, the memories and the station directory, change them in a draft, see the
          difference and sync them back, with a read-back to check that the radio took them;
        </li>
        <li>put your Planner favourites (My list) onto the radio;</li>
        <li>run a scan and send what it found to the Planner;</li>
        <li>look at the files on the radio's drive.</li>
      </ul>
      <h3>What you need</h3>
      <ul>
        <li>
          A computer with Chrome, Edge or Opera. Other browsers cannot reach USB serial ports.
        </li>
        <li>The radio and a USB data cable.</li>
        <li>
          A local copy of this site, started with <code>vp run dev</code>. Open Radio Control there.
        </li>
      </ul>
      <h3>Why only on a local copy</h3>
      <p>
        Radio Control writes to the radio, and its commands were verified on one unit only. It
        therefore stays off the published site; nothing here can reach your radio.
      </p>
      <p class="links">
        <a :href="withBase('/radio-control/using')">Using Radio Control</a>
        <a :href="withBase('/planner/from-plan-to-radio')">From plan to radio</a>
        <a v-if="receiver.docsPath" :href="withBase(receiver.docsPath)"
          >The {{ receiver.label }} guide</a
        >
      </p>
    </section>
    <p v-else-if="!radio.supported" class="warn">
      This browser cannot reach USB serial devices. Use Chrome, Edge or Opera on a computer.
    </p>
    <template v-else>
      <div
        class="strip"
        :class="{ on: radio.connected, busy: radio.connected && !!radio.busy }"
        role="status"
        aria-label="Radio status"
      >
        <span class="pill" :class="{ on: radio.connected, pending: radio.connecting }">
          <i class="dot" aria-hidden="true"></i>
          <template v-if="radio.connected">Connected · {{ radio.baud }} Bd</template>
          <template v-else-if="radio.connecting">Connecting…</template>
          <template v-else>Not connected</template>
        </span>
        <span
          v-if="glance && tab !== 'overview'"
          class="glance"
          :class="{ stale: !radio.connected }"
          >{{ glance }}</span
        >
        <span class="activity">{{ radio.activity }}</span>
        <button v-if="radio.surveying" class="leave" @click="radio.endSurvey">
          Stop the check
        </button>
        <button v-if="radio.connected" class="leave" @click="radio.disconnect">Disconnect</button>
        <span
          class="gap"
          :class="{ talking: radio.progress.phase === 'talking', rest: !radio.busy }"
          :style="{ transform: `scaleX(${radio.connected && radio.busy ? radio.gap : 0})` }"
          aria-hidden="true"
        ></span>
      </div>
      <p v-if="radio.error" class="warn" role="alert">
        {{ radio.error }}
        <template v-if="radio.connected && !radio.answered">
          The port is open at {{ radio.baud }} Bd. If the radio stays silent, disconnect and try
          another baud rate.
        </template>
      </p>
      <p v-if="radio.note" class="ok" role="status">{{ radio.note }}</p>

      <section v-if="!radio.connected" class="connect" aria-labelledby="radio-connect">
        <div class="pitch">
          <svg class="mark" viewBox="0 0 48 48" aria-hidden="true">
            <rect x="1" y="1" width="46" height="46" rx="11" />
            <circle cx="24" cy="24" r="3.2" />
            <path d="M17.5 17.5a9.2 9.2 0 0 0 0 13M30.5 17.5a9.2 9.2 0 0 1 0 13" />
            <path d="M12.6 12.6a16.1 16.1 0 0 0 0 22.8M35.4 12.6a16.1 16.1 0 0 1 0 22.8" />
          </svg>
          <div>
            <h2 id="radio-connect">Connect your {{ receiver.label }}</h2>
            <p>
              Over the USB cable, straight from this browser tab. There is no server in between and
              nothing leaves your computer.
            </p>
          </div>
        </div>
        <ol class="steps">
          <li>Plug the radio in with a data cable and switch it on.</li>
          <li>Close other programs that use the radio's port.</li>
          <li>Pick the baud rate, then connect.</li>
        </ol>
        <div class="controls">
          <label class="field" for="radio-baud">Baud rate</label>
          <select id="radio-baud" v-model.number="radio.baud" :disabled="radio.connecting">
            <option v-for="r in radio.rates" :key="r" :value="r">
              {{ r }} Bd{{ r === link.baudRate ? " (usual)" : "" }}
            </option>
          </select>
          <button class="primary big" :disabled="radio.connecting" @click="radio.connect()">
            {{ radio.connecting ? "Connecting…" : "Connect" }}
          </button>
        </div>
        <p class="found" :class="{ yes: radio.granted }">
          <i class="dot" aria-hidden="true"></i>
          <span v-if="radio.granted">
            Radio found on USB.
            <button class="text" :disabled="radio.connecting" @click="radio.connect(true)">
              Choose another port
            </button>
          </span>
          <span v-else>The browser will ask you to choose the radio's port.</span>
        </p>
        <p class="hint">
          Start with {{ link.baudRate }} Bd, the speed in the receiver profile. If the radio does
          not answer after you connect, disconnect and try another. Tuning is quick; for everything
          else the radio needs about {{ radio.quiet }} seconds between two commands, and the bar at
          the top shows the wait. The connection stays open when you go to the Planner.
        </p>
      </section>

      <div class="tabs" role="tablist" aria-label="Radio Control">
        <button
          v-for="t in tabs"
          :id="`radio-tab-${t.id}`"
          :key="t.id"
          role="tab"
          :aria-selected="tab === t.id"
          :aria-controls="`radio-panel-${t.id}`"
          @click="open(t.id)"
        >
          {{ t.label }}
          <span v-if="t.changes" class="badge" :title="`${t.changes} not synced yet`">{{
            t.changes
          }}</span>
        </button>
      </div>
      <div
        :id="`radio-panel-${tab}`"
        class="panel"
        role="tabpanel"
        :aria-labelledby="`radio-tab-${tab}`"
      >
        <p v-if="current?.docs" class="hint about">
          <a :href="withBase(current.docs)"
            >About {{ current.label.toLowerCase() }} on the {{ receiver.label }}</a
          >
        </p>
        <RadioOverview
          v-if="tab === 'overview'"
          :radio="radio"
          :docs="docs"
          :place-label="place.label"
          @import-scan="importScan"
          @open="open"
        />
        <RadioSettings v-else-if="tab === 'settings'" :radio="radio" :docs="docs" :place="place" />
        <RadioMemories
          v-else-if="tab === 'memories'"
          :radio="radio"
          :docs="docs"
          :favourites="list"
          :info="stationInfo.info.value"
          :now="stationInfo.now.value"
        />
        <RadioStations
          v-else-if="tab === 'stations'"
          :radio="radio"
          :docs="docs"
          :favourites="list"
          :info="stationInfo.info.value"
          :now="stationInfo.now.value"
        />
        <RadioFiles v-else-if="tab === 'files'" :radio="radio" />
      </div>
      <p v-if="link.commands?.docs" class="hint foot">
        What the commands do:
        <a :href="withBase(link.commands.docs)">{{ link.commands.title ?? "Commands" }}</a>.
      </p>
    </template>
  </div>
</template>

<!-- Not scoped: the tabs are components of their own and share these rules. -->
<style>
.radio {
  max-width: 1100px;
  margin: 0 auto;
  font-size: 13.5px;
}
.radio h1 {
  margin: 4px 0 6px;
  font-size: 22px;
  font-weight: 600;
}
.radio h2 {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 600;
}
.radio section {
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  min-width: 0;
}
/* The status strip: stays in view, so the wait is visible from every card. */
.radio .strip {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 14px;
  min-height: 44px;
  padding: 6px 8px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  overflow: hidden;
}
@media (min-width: 960px) {
  .radio .strip {
    top: var(--vp-nav-height);
  }
}
.radio .strip.on {
  border-color: color-mix(in srgb, var(--ex-likely) 45%, var(--vp-c-divider));
}
.radio .strip .pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 3px 11px 3px 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.radio .strip .pill.on {
  border-color: transparent;
  background: var(--ex-likely-soft);
}
.radio .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ex-unlikely);
  flex: none;
}
.radio .strip .pill.on .dot,
.radio .connect .found.yes .dot {
  background: var(--ex-likely);
}
.radio .strip .pill.pending .dot {
  background: var(--ex-possible);
  animation: blink 0.9s ease-in-out infinite;
}
.radio .strip .glance {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.radio .strip .glance.stale {
  color: var(--vp-c-text-3);
}
.radio .strip .activity {
  flex: 1 1 160px;
  min-width: 0;
  color: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
}
.radio .strip .leave {
  margin-left: auto;
}
.radio .strip .leave + .leave {
  margin-left: 0;
}
/* The radio's quiet time between two commands, filling up. */
.radio .strip .gap {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: var(--vp-c-brand-1);
  transform-origin: left;
  transition: transform 0.25s linear;
}
.radio .strip .gap.talking {
  animation: blink 1.1s ease-in-out infinite;
}
.radio .strip .gap.rest {
  transition: none;
}
@keyframes blink {
  50% {
    opacity: 0.35;
  }
}
@media (prefers-reduced-motion: reduce) {
  .radio .strip .gap,
  .radio .strip .gap.talking,
  .radio .strip .pill.pending .dot {
    transition: none;
    animation: none;
  }
}

/* The connect card. */
.radio .connect {
  display: grid;
  gap: 14px;
  margin-top: 12px;
  padding: 20px 22px;
  border-radius: 14px;
}
.radio .connect .pitch {
  display: flex;
  align-items: center;
  gap: 14px;
}
.radio .connect .pitch h2 {
  margin: 0 0 2px;
  font-size: 19px;
}
.radio .connect .pitch p {
  margin: 0;
  color: var(--vp-c-text-2);
  line-height: 1.45;
}
.radio .connect .mark {
  flex: none;
  width: 48px;
  height: 48px;
  fill: none;
  stroke: var(--vp-c-brand-1);
  stroke-width: 2.4;
  stroke-linecap: round;
}
.radio .connect .mark rect {
  fill: var(--vp-c-brand-soft);
  stroke: none;
}
.radio .connect .mark circle {
  fill: var(--vp-c-brand-1);
  stroke: none;
}
.radio .connect .steps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: step;
}
.radio .connect .steps li {
  display: flex;
  gap: 9px;
  padding: 9px 11px;
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  line-height: 1.4;
  counter-increment: step;
}
.radio .connect .steps li::before {
  content: counter(step);
  flex: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  font-weight: 600;
  line-height: 20px;
  text-align: center;
}
.radio .connect .controls {
  display: grid;
  grid-template-columns: minmax(170px, 230px) 1fr;
  gap: 4px 12px;
}
.radio .connect .controls .field {
  grid-column: 1 / -1;
  margin: 0;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.radio .connect .controls select,
.radio button.big {
  height: 42px;
  font-size: 14.5px;
}
.radio button.big {
  border-radius: 8px;
  font-weight: 600;
}
@media (max-width: 520px) {
  .radio .connect .controls {
    grid-template-columns: 1fr;
  }
}
.radio .connect .found {
  display: flex;
  align-items: baseline;
  gap: 7px;
  margin: 0;
  color: var(--vp-c-text-2);
}
.radio button.text {
  padding: 0;
  border: 0;
  background: none;
  color: var(--vp-c-brand-1);
  font-size: inherit;
  text-decoration: underline;
}
.radio .connect .hint {
  margin: 0;
  max-width: 78ch;
}

.radio .tag {
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  font-size: 12px;
  font-weight: 500;
}
.radio .row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 8px 0 4px;
}
.radio .box {
  padding: 8px 10px;
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
}
.radio .box p {
  margin: 0 0 6px;
}
.radio dt {
  color: var(--vp-c-text-2);
}
.radio dd {
  margin: 0;
  font-variant-numeric: tabular-nums;
}
.radio .field {
  display: grid;
  gap: 2px;
  margin: 6px 0;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.radio input,
.radio select {
  padding: 4px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background-color: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
  min-width: 0;
}
.radio select {
  appearance: none;
  padding-right: 26px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23888' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
}
.radio .row input {
  flex: 1 1 90px;
}
.radio button {
  padding: 5px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  font-size: 13px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  cursor: pointer;
}
.radio a.button {
  display: inline-block;
  padding: 5px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  font-size: 13px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  text-decoration: none;
}
.radio button.primary {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-bg);
}
.radio button:focus-visible,
.radio select:focus-visible,
.radio input:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.radio button:disabled {
  opacity: 0.5;
  cursor: default;
}
.radio pre {
  max-height: 220px;
  overflow: auto;
  margin: 6px 0;
  padding: 8px 10px;
  border-radius: 6px;
  background: var(--vp-c-bg-alt);
  font-size: 12px;
  line-height: 1.45;
}
.radio .list {
  max-height: 220px;
  overflow: auto;
  margin: 6px 0;
  padding-left: 18px;
  font-variant-numeric: tabular-nums;
}
.radio img {
  display: block;
  width: 100%;
  max-width: 480px;
  border-radius: 6px;
  image-rendering: pixelated;
}
.radio .hint {
  font-size: 12px;
  color: var(--vp-c-text-2);
  line-height: 1.5;
}
.radio .dim {
  color: var(--vp-c-text-3);
}
.radio .warn {
  margin: 8px 0 0;
  font-size: 12.5px;
  padding: 6px 10px;
  border-radius: 6px;
  background: var(--ex-possible-soft);
}
.radio .ok {
  margin: 8px 0 0;
  font-size: 12.5px;
  padding: 6px 10px;
  border-radius: 6px;
  background: var(--ex-likely-soft);
}
.radio a {
  color: var(--vp-c-brand-1);
}

/* The tabs. */
.radio .tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 12px;
  border-bottom: 1px solid var(--vp-c-divider);
}
.radio .tabs button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-bottom: -1px;
  padding: 7px 14px;
  border: 1px solid transparent;
  border-bottom: 0;
  border-radius: 8px 8px 0 0;
  background: none;
  color: var(--vp-c-text-2);
  font-size: 13.5px;
  font-weight: 500;
}
.radio .tabs button[aria-selected="true"] {
  border-color: var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
.radio .tabs .badge {
  min-width: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--ex-possible-soft);
  color: var(--vp-c-text-1);
  font-size: 11.5px;
  font-weight: 600;
  line-height: 18px;
  text-align: center;
}
.radio .explain {
  max-width: 78ch;
  margin-top: 12px;
  padding: 18px 22px;
  line-height: 1.55;
}
.radio .explain h2 {
  font-size: 19px;
}
.radio .explain h3 {
  margin: 14px 0 4px;
  font-size: 14px;
  font-weight: 600;
}
.radio .explain p,
.radio .explain ul {
  margin: 6px 0;
}
.radio .explain ul {
  padding-left: 20px;
}
.radio .explain .links {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  margin-top: 14px;
}
.radio .about {
  margin: 0 0 8px;
}
.radio .foot {
  margin-top: 12px;
}
.radio .panel {
  margin-top: 12px;
}
</style>
