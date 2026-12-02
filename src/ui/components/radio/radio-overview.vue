<script setup lang="ts">
// The Radio page's first tab: what the radio is doing now and its screen, where
// the three lists stand, and the tools (a scan, the drive and its files).
import { computed, onBeforeUnmount, ref, watch } from "vue";
import type { ImportedStation, Mode } from "../../../domain/types.ts";
import type { LinkCommand, LinkStations } from "../../../ports/index.ts";
import { changeText } from "../../../app/radio-edit.ts";
import type { RadioDocs } from "../../composables/use-radio-docs.ts";
import type { RadioSession, Run } from "../../composables/use-radio.ts";
import { readTime } from "./when.ts";

const props = defineProps<{ radio: RadioSession; docs: RadioDocs; placeLabel: string }>();
const emit = defineEmits<{ importScan: [readonly ImportedStation[]]; open: [string] }>();

const link = computed(() => props.radio.link!);
const receiver = computed(() => props.radio.receiver);

const shot = ref("");
const scan = ref<LinkStations>();
const shotType = ref("");
const shotAt = ref(0);
const fileName = ref("");
const fileText = ref<string>();
const tuneValue = ref("");
const tuneMode = ref<Mode>("FM");
const modeTouched = ref(false);
const volumeValue = ref("");
// A clock for "3 min ago"; the radio's status is a snapshot, so say how old it is.
const now = ref(Date.now());
const tick = setInterval(() => (now.value = Date.now()), 15_000);

const modes = computed(() => [
  ...new Set(receiver.value.capabilities.ranges.flatMap((r) => r.modes)),
]);
// The modes the tune command can put the radio in.
const tuneModes = computed(() => link.value.tuneModes ?? modes.value);
const textFiles = computed(() =>
  (receiver.value.backup?.files ?? []).filter((f) => f.endsWith(".txt")),
);
const readout = computed(() => {
  const now = props.radio.status;
  if (!now) return undefined;
  const fm = now.mode === "FM";
  return {
    value: fm ? (now.khz / 1000).toFixed(2) : String(now.khz),
    unit: fm ? "MHz" : "kHz",
    tags: [...new Set([now.mode, now.band?.trim()].filter(Boolean))],
  };
});
const clock = (at: number) => new Date(at).toLocaleTimeString([], { hour12: false });
const fresh = computed(() => {
  const at = props.radio.statusAt;
  if (!at || !props.radio.status) return "";
  const minutes = Math.floor((now.value - at) / 60_000);
  return `as of ${clock(at)}${minutes >= 1 ? ` · ${minutes} min ago` : ""}`;
});
const band = computed(() => props.radio.status?.band?.trim() || props.radio.status?.mode);
/** The three lists, one tile each. */
const lists = computed(() =>
  [
    { id: "settings", label: "Settings", list: props.docs.settings, on: !!link.value.settings },
    { id: "memories", label: "Memories", list: props.docs.memories, on: !!link.value.memories },
    { id: "stations", label: "Stations", list: props.docs.stations, on: !!link.value.stations },
  ].filter((row) => row.on),
);
const anyUnread = computed(() => lists.value.some((row) => !row.list.readAt));
const countText = (id: string, list: RadioDocs["settings"]) => {
  if (!list.readAt) return "";
  const n = list.draft.length;
  if (id === "memories") return `${n} of ${link.value.memories?.slots ?? "?"} slots used`;
  if (id === "stations")
    return n || props.docs.builtIn !== true
      ? `${n} ${n === 1 ? "station" : "stations"}`
      : "Built-in directory in use";
  return `${n} ${n === 1 ? "setting" : "settings"}`;
};
const used = computed(() => {
  const d = props.radio.drive;
  if (d?.freeBytes === undefined || d.totalBytes === undefined || d.totalBytes <= 0) return;
  const bytes = Math.max(0, Math.min(d.totalBytes, d.totalBytes - d.freeBytes));
  return { bytes, percent: (bytes / d.totalBytes) * 100, tight: d.freeBytes / d.totalBytes < 0.1 };
});
const size = (bytes: number) =>
  bytes < 1024
    ? `${bytes} bytes`
    : bytes < 1024 * 1024
      ? `${Math.round(bytes / 1024)} kB`
      : `${(bytes / 1024 / 1024).toFixed(2)} MB`;
const megabytes = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(3)} MB`;

const fmtKhz = (s: { khz: number; mode: Mode }) =>
  s.mode === "FM" ? `${(s.khz / 1000).toFixed(2)} MHz` : `${s.khz} kHz ${s.mode}`;
const each = async (run: Run, commands: readonly LinkCommand<void>[]) => {
  for (const command of commands) await run(command);
};

onBeforeUnmount(() => {
  clearInterval(tick);
  if (shot.value) URL.revokeObjectURL(shot.value);
});

// The first reading sets the mode box, unless the listener chose one; every
// reading refills the volume box.
watch(
  () => props.radio.status,
  (status) => {
    if (!status) return;
    if (!modeTouched.value) {
      const offered = tuneModes.value;
      const mode = offered.includes(status.mode)
        ? status.mode
        : status.mode !== "FM" && offered.includes("AM")
          ? "AM"
          : undefined;
      if (mode) tuneMode.value = mode;
    }
    if (status.volume !== undefined) volumeValue.value = String(status.volume);
  },
  { immediate: true },
);

function tune() {
  const value = Number(tuneValue.value.replace(",", "."));
  if (!link.value.tune || !Number.isFinite(value) || value <= 0) {
    props.radio.fail("Enter a frequency: MHz for FM, kHz for everything else.");
    return;
  }
  const target = { khz: tuneMode.value === "FM" ? value * 1000 : value, mode: tuneMode.value };
  void props.radio.ask(`Tuning to ${fmtKhz(target)}`, async (run) => {
    // The commands depend on the band the radio is in; a knob may have moved it.
    const now =
      props.radio.status && Date.now() - props.radio.statusAt < 60_000
        ? props.radio.status
        : await props.radio.readStatus(run);
    await each(run, link.value.tune!(target, now));
    const after = await props.radio.readStatus(run);
    if (!after) return;
    // Both in kHz: 95.50 MHz and 9550 kHz are the same number in the radio's own units.
    const wanted = target.mode === "FM" ? Math.round(target.khz / 10) * 10 : Math.round(target.khz);
    if (Math.round(after.khz) !== wanted) {
      props.radio.fail(
        `The radio is on ${fmtKhz(after)}, not ${fmtKhz(target)}. It did not take the command; try again.`,
      );
    } else if (after.mode !== target.mode) {
      props.radio.tell(
        `The radio is in ${after.mode} mode. The mode is changed on the radio, not from here.`,
      );
    }
  });
}

function setVolume() {
  const n = Number(volumeValue.value);
  if (!link.value.setVolume || volumeValue.value.trim() === "" || !Number.isInteger(n) || n < 0) {
    props.radio.fail("Enter a volume: a whole number from 0.");
    return;
  }
  void props.radio.ask(`Setting the volume to ${n}`, async (run) => {
    await run(link.value.setVolume!(n));
    await props.radio.readStatus(run);
  });
}

const setClock = () =>
  props.radio.ask("Setting the clock", async (run) => {
    await each(run, link.value.setClock!(new Date()));
    props.radio.tell("Clock set from this computer.");
  });

const screenshot = () =>
  props.radio.ask("Taking a screenshot", async (run) => {
    const { type, command } = link.value.screenshot!();
    const bytes = await run(command);
    if (shot.value) URL.revokeObjectURL(shot.value);
    shot.value = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type }));
    shotType.value = type;
    shotAt.value = Date.now();
  });

const shotExt = computed(() =>
  shotType.value === "image/bmp" ? "bmp" : shotType.value.split("/")[1] || "bin",
);

const noScan = () =>
  props.radio.tell(
    ["The radio found no stations.", link.value.notes?.scan].filter(Boolean).join(" "),
  );
const startScan = () =>
  props.radio.ask("Scanning (this can take a minute)", async (run) => {
    scan.value = await run(link.value.scan!());
    if (!scan.value.stations.length) noScan();
  });
const lastScan = () =>
  props.radio.ask("Fetching the last scan", async (run) => {
    scan.value = await run(link.value.lastScan!());
    if (!scan.value.stations.length)
      props.radio.tell(
        ["The radio holds no scan result. Start a scan first.", link.value.notes?.scan]
          .filter(Boolean)
          .join(" "),
      );
  });
function importScan() {
  if (!scan.value?.stations.length) return;
  emit("importScan", scan.value.stations);
  props.radio.tell(
    `Imported ${scan.value.stations.length} station(s) for ${props.placeLabel}. The Planner shows them.`,
  );
}

function viewFile(name: string) {
  fileText.value = undefined;
  fileName.value = name;
  void props.radio.ask(`Reading ${name}`, async (run) => {
    const drive = await props.radio.listDrive(run);
    const text = await run(link.value.readFile!(name, drive));
    if (text === undefined) props.radio.tell(`The radio has no file named ${name}.`);
    else fileText.value = text;
  });
}
const closeFile = () => {
  fileName.value = "";
  fileText.value = undefined;
};
// Files in a folder and hidden files are not offered.
const isText = (name: string) =>
  name.toLowerCase().endsWith(".txt") && !name.includes("/") && !name.startsWith(".");
// What the file list shows: the drive's own list, or the names the radio usually has.
const fileRows = computed(() =>
  props.radio.drive
    ? props.radio.drive.files.map((f) => ({ name: f.name, bytes: f.bytes as number | undefined }))
    : link.value.readFile
      ? textFiles.value.map((name) => ({ name, bytes: undefined as number | undefined }))
      : [],
);
</script>

<template>
  <div class="overview" :class="{ off: !radio.connected }">
    <section class="now" aria-labelledby="ov-now">
      <div class="live">
        <div class="bar">
          <h2 id="ov-now">Now on the radio</h2>
          <span v-if="fresh" class="dim fresh">{{ fresh }}</span>
          <button :disabled="radio.locked" @click="radio.refresh">Refresh</button>
        </div>
        <template v-if="radio.status && readout">
          <p class="dial">
            <b>{{ readout.value }}</b>
            <span class="unit">{{ readout.unit }}</span>
            <span v-for="t in readout.tags" :key="t" class="tag">{{ t }}</span>
          </p>
          <dl class="stats">
            <div v-if="radio.status.rssi !== undefined">
              <dt>Signal (RSSI / SNR)</dt>
              <dd>{{ radio.status.rssi }} / {{ radio.status.snr ?? "?" }}</dd>
            </div>
            <div v-if="radio.status.volume !== undefined">
              <dt>Volume</dt>
              <dd>{{ radio.status.volume }}</dd>
            </div>
            <div v-if="radio.status.batteryV !== undefined">
              <dt>Battery</dt>
              <dd>{{ radio.status.batteryV.toFixed(2) }} V</dd>
            </div>
          </dl>
          <p class="hint">
            A snapshot: the page does not follow the radio's knob. Refresh after you turn it.
          </p>
        </template>
        <p v-else class="hint">
          {{ radio.connected ? "Not read yet." : "Connect the radio to see where it is tuned." }}
        </p>

        <div v-if="link.tune || link.setVolume || link.setClock" class="controls">
          <template v-if="link.tune">
            <label for="ov-tune">Tune to</label>
            <form class="inline" @submit.prevent="tune">
              <input
                id="ov-tune"
                v-model="tuneValue"
                inputmode="decimal"
                :placeholder="tuneMode === 'FM' ? 'MHz, e.g. 98.50' : 'kHz, e.g. 6070'"
              />
              <select v-model="tuneMode" aria-label="Mode" @change="modeTouched = true">
                <option v-for="m in tuneModes" :key="m" :value="m">{{ m }}</option>
              </select>
              <button :disabled="radio.locked">Tune</button>
            </form>
          </template>
          <template v-if="link.setVolume">
            <label for="ov-volume">Volume</label>
            <form class="inline" @submit.prevent="setVolume">
              <input
                id="ov-volume"
                v-model="volumeValue"
                class="narrow"
                type="number"
                min="0"
                step="1"
              />
              <button :disabled="radio.locked">Set</button>
              <span v-if="link.notes?.volume" class="dim note">{{ link.notes.volume }}</span>
            </form>
          </template>
          <template v-if="link.setClock">
            <span class="label">Clock</span>
            <div class="inline">
              <button :disabled="radio.locked" @click="setClock">Set from this computer</button>
              <span v-if="link.notes?.clock" class="dim note">{{ link.notes.clock }}</span>
            </div>
          </template>
        </div>
      </div>

      <div v-if="link.screenshot" class="screen">
        <div class="bar">
          <h2 id="ov-screen">Screen</h2>
          <span v-if="shot" class="dim fresh">taken {{ clock(shotAt) }}</span>
        </div>
        <template v-if="shot">
          <img class="shot" :src="shot" alt="The radio's screen" />
          <div class="row">
            <button :disabled="radio.locked" @click="screenshot">Take another</button>
            <a class="button" :href="shot" :download="`radio-screen.${shotExt}`">Save image</a>
          </div>
        </template>
        <div v-else class="frame">
          <p>A picture of what the radio shows right now.</p>
          <button :disabled="radio.locked" @click="screenshot">Take a screenshot</button>
        </div>
      </div>
    </section>

    <section v-if="lists.length" class="lists" aria-labelledby="ov-lists">
      <div class="bar">
        <h2 id="ov-lists">Lists on the radio</h2>
        <button :class="{ primary: anyUnread }" :disabled="radio.locked" @click="docs.readAll">
          {{ anyUnread ? "Read all from the radio" : "Read all again" }}
        </button>
      </div>
      <p class="hint">
        Read a list, change it here in the browser, then sync it back. A draft stays in this browser
        until you sync or discard it.
      </p>
      <ul class="tiles">
        <li v-for="row in lists" :key="row.id">
          <button
            type="button"
            class="tile"
            :class="{ dirty: row.list.readAt && row.list.dirty }"
            @click="emit('open', row.id)"
          >
            <span class="name">{{ row.label }}<i aria-hidden="true">→</i></span>
            <span v-if="countText(row.id, row.list)">{{ countText(row.id, row.list) }}</span>
            <span class="state">
              <span
                class="count"
                :class="{ unread: !row.list.readAt, dirty: row.list.readAt && row.list.dirty }"
                >{{
                  !row.list.readAt
                    ? "Not read yet"
                    : row.list.dirty
                      ? `${changeText(row.list.changes.size)} to sync`
                      : "In sync"
                }}</span
              >
              <span v-if="row.list.readAt" class="dim when"
                >read {{ readTime(row.list.readAt) }}</span
              >
            </span>
          </button>
        </li>
      </ul>
    </section>

    <div v-if="link.scan || link.lastScan || link.drive || link.readFile" class="tools">
      <section v-if="link.scan || link.lastScan" aria-labelledby="ov-scan">
        <div class="bar"><h2 id="ov-scan">Scan</h2></div>
        <p class="hint">
          The radio scans the band it is in and reports what it found. It leaves its current station
          while it does.<template v-if="radio.status"> It is on {{ band }} now.</template>
        </p>
        <div class="row">
          <button v-if="link.scan" :disabled="radio.locked" @click="startScan">Start a scan</button>
          <button v-if="link.lastScan" :disabled="radio.locked" @click="lastScan">
            Fetch the last scan
          </button>
        </div>
        <template v-if="scan?.stations.length">
          <p class="found">
            {{ scan.stations.length }}
            {{ scan.stations.length === 1 ? "station" : "stations" }} found
          </p>
          <ul class="results">
            <li v-for="(s, i) in scan.stations" :key="i">
              <span class="freq">{{ fmtKhz(s) }}</span>
              <span class="sname">{{ s.label }}</span>
              <span v-if="s.level !== undefined" class="lvl">level {{ s.level }}</span>
            </li>
          </ul>
          <button class="primary" @click="importScan">
            Import {{ scan.stations.length }}
            {{ scan.stations.length === 1 ? "station" : "stations" }} for {{ placeLabel }}
          </button>
        </template>
      </section>

      <section v-if="link.drive || link.readFile" aria-labelledby="ov-drive">
        <div class="bar">
          <h2 id="ov-drive">Drive and files</h2>
          <button v-if="link.drive" :disabled="radio.locked" @click="radio.readDrive">
            {{ radio.drive ? "Read again" : "Read the drive" }}
          </button>
        </div>
        <template v-if="radio.drive && radio.drive.freeBytes !== undefined">
          <p class="free">
            <b>{{ megabytes(radio.drive.freeBytes) }}</b> free<template
              v-if="radio.drive.totalBytes !== undefined"
            >
              of {{ megabytes(radio.drive.totalBytes) }}</template
            >
          </p>
          <div
            v-if="used"
            class="meter"
            role="meter"
            aria-label="Drive space used"
            aria-valuemin="0"
            :aria-valuemax="radio.drive.totalBytes"
            :aria-valuenow="used.bytes"
          >
            <div :class="{ tight: used.tight }" :style="{ width: `${used.percent}%` }"></div>
          </div>
        </template>
        <p v-if="radio.drive && fileRows.length === 0" class="hint">No files on the drive.</p>
        <p v-else-if="!radio.drive && fileRows.length" class="hint">
          The drive was not read yet. Text files the radio usually has:
        </p>
        <p v-else-if="!radio.drive" class="hint">
          The files on the radio's own storage and the room that is left. The page checks the room
          before it writes a file.
        </p>
        <p v-if="!radio.drive && fileRows.length" class="names">
          <button
            v-for="f in fileRows"
            :key="f.name"
            class="small"
            title="View this file"
            :disabled="radio.locked"
            @click="viewFile(f.name)"
          >
            {{ f.name }}
          </button>
        </p>
        <ul v-else-if="fileRows.length" class="files">
          <li v-for="f in fileRows" :key="f.name">
            <span class="fname">{{ f.name }}</span>
            <span v-if="f.bytes !== undefined" class="dim">{{ size(f.bytes) }}</span>
            <button
              v-if="link.readFile && isText(f.name)"
              class="small"
              :disabled="radio.locked"
              @click="viewFile(f.name)"
            >
              View
            </button>
          </li>
        </ul>
        <div v-if="fileName && fileText !== undefined" class="viewed">
          <div class="bar">
            <b>{{ fileName }}</b>
            <button class="small" @click="closeFile">Close</button>
          </div>
          <pre>{{ fileText || "(empty file)" }}</pre>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.overview {
  display: grid;
  gap: 12px;
}
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  min-height: 32px;
  margin-bottom: 6px;
}
.bar h2 {
  margin: 0;
  margin-right: auto;
}
.fresh {
  color: var(--vp-c-text-2);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.overview.off section {
  background: var(--vp-c-bg-soft);
}

/* Now on the radio. */
.now {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  gap: 20px;
}
.now:not(:has(.screen)) {
  grid-template-columns: minmax(0, 1fr);
}
@media (max-width: 760px) {
  .now {
    grid-template-columns: minmax(0, 1fr);
  }
}
.live,
.screen {
  min-width: 0;
}
.dial {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px;
  margin: 2px 0 10px;
  font-variant-numeric: tabular-nums;
}
.dial b {
  font-size: 44px;
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.01em;
}
@media (max-width: 520px) {
  .dial b {
    font-size: 36px;
  }
}
.dial .unit {
  margin-right: 4px;
  color: var(--vp-c-text-2);
  font-size: 15px;
}
.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 0;
  margin: 0 0 8px;
}
.stats div {
  padding: 0 20px;
  border-left: 1px solid var(--vp-c-divider);
}
.stats div:first-child {
  padding-left: 0;
  border-left: 0;
}
.stats dt {
  font-size: 11.5px;
  color: var(--vp-c-text-2);
}
.stats dd {
  font-size: 15px;
  font-weight: 500;
}
.controls {
  display: grid;
  grid-template-columns: max-content 1fr;
  align-items: center;
  gap: 8px 12px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--vp-c-divider);
}
.controls label,
.controls .label {
  color: var(--vp-c-text-2);
  font-size: 12.5px;
}
.inline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin: 0;
}
.inline input:not(.narrow) {
  flex: 0 1 170px;
}
.inline .note {
  flex-basis: 100%;
  font-size: 12.5px;
}
.inline .narrow {
  width: 80px;
}

/* Screen. */
.frame {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  aspect-ratio: 16 / 9;
  padding: 12px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-alt);
  text-align: center;
}
.frame p {
  margin: 0;
  color: var(--vp-c-text-2);
}
.shot {
  max-width: 100%;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  image-rendering: pixelated;
}
.screen .row {
  align-items: center;
  margin: 8px 0 0;
}

/* Lists on the radio. */
.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 10px;
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
}
.tiles li {
  display: flex;
  min-width: 0;
}
.tile {
  display: grid;
  gap: 6px;
  width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  text-align: left;
}
.overview.off .tile {
  background: var(--vp-c-bg);
}
.tile:hover,
.tile:focus-visible {
  border-color: var(--vp-c-brand-1);
}
.tile.dirty {
  border-color: color-mix(in srgb, var(--ex-possible) 55%, var(--vp-c-divider));
}
.tile .name {
  display: flex;
  justify-content: space-between;
  font-size: 14.5px;
  font-weight: 600;
}
.tile .name i {
  font-style: normal;
  color: var(--vp-c-text-2);
}
.tile:hover .name i,
.tile:focus-visible .name i {
  color: var(--vp-c-brand-1);
}
.state {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
}
.count {
  padding: 1px 9px;
  border-radius: 999px;
  background: var(--ex-likely-soft);
  font-size: 12px;
  font-weight: 600;
}
.count.unread {
  background: var(--ex-unlikely-soft);
}
.count.dirty {
  background: var(--ex-possible-soft);
}
.when {
  font-size: 12px;
  color: var(--vp-c-text-2);
}

/* Tools. */
.tools {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr));
  gap: 12px;
  align-items: start;
}
.found {
  margin: 8px 0 0;
  font-size: 12.5px;
  font-weight: 600;
}
.free {
  margin: 0 0 4px;
}
.free b {
  font-size: 18px;
  font-weight: 600;
}
.meter {
  height: 6px;
  margin: 0 0 8px;
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  overflow: hidden;
}
.meter div {
  height: 100%;
  border-radius: 999px;
  background: var(--vp-c-brand-1);
}
.meter div.tight {
  background: var(--ex-possible);
}
.results {
  max-height: 220px;
  overflow: auto;
  margin: 6px 0;
  padding: 0;
  list-style: none;
}
.results li {
  display: flex;
  gap: 10px;
  padding: 2px 0;
}
.results .freq {
  min-width: 92px;
  font-variant-numeric: tabular-nums;
}
.results .sname {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.results .lvl {
  color: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
}
.names {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0 0 4px;
}
.files {
  margin: 6px 0;
  padding: 0;
  list-style: none;
}
.files li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  padding: 3px 0;
}
.files .fname {
  margin-right: auto;
}
button.small {
  padding: 2px 9px;
  font-size: 12px;
}
.viewed {
  margin-top: 8px;
}
.viewed .bar {
  margin-bottom: 0;
}
</style>
