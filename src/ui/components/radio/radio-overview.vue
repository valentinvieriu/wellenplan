<script setup lang="ts">
// The Radio page's first tab: what the radio is doing now, its screen, a scan,
// its files, and where the three lists stand.
import { computed, onBeforeUnmount, ref } from "vue";
import type { ImportedStation, Mode } from "../../../domain/types.ts";
import type { LinkCommand, LinkStations } from "../../../ports/index.ts";
import { changeText } from "../../../app/radio-edit.ts";
import type { RadioDocs } from "../../composables/use-radio-docs.ts";
import type { RadioSession, Run } from "../../composables/use-radio.ts";

const props = defineProps<{ radio: RadioSession; docs: RadioDocs; placeLabel: string }>();
const emit = defineEmits<{ importScan: [readonly ImportedStation[]]; open: [string] }>();

const link = computed(() => props.radio.link!);
const receiver = computed(() => props.radio.receiver);

const shot = ref("");
const scan = ref<LinkStations>();
const fileName = ref("");
const fileText = ref<string>();
const tuneValue = ref("");
const tuneMode = ref<Mode>("FM");

const modes = computed(() => [
  ...new Set(receiver.value.capabilities.ranges.flatMap((r) => r.modes)),
]);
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
const readAt = computed(() =>
  props.radio.statusAt
    ? new Date(props.radio.statusAt).toLocaleTimeString([], { hour12: false })
    : "",
);
/** The three lists, for the summary card. */
const lists = computed(() =>
  [
    { id: "settings", label: "Settings", list: props.docs.settings, on: !!link.value.settings },
    { id: "memories", label: "Memories", list: props.docs.memories, on: !!link.value.memories },
    { id: "stations", label: "Stations", list: props.docs.stations, on: !!link.value.stations },
  ].filter((row) => row.on),
);
const megabytes = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(3)} MB`;

const fmtKhz = (s: { khz: number; mode: Mode }) =>
  s.mode === "FM" ? `${(s.khz / 1000).toFixed(2)} MHz` : `${s.khz} kHz ${s.mode}`;
const each = async (run: Run, commands: readonly LinkCommand<void>[]) => {
  for (const command of commands) await run(command);
};

onBeforeUnmount(() => {
  if (shot.value) URL.revokeObjectURL(shot.value);
});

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
  });

const startScan = () =>
  props.radio.ask(
    "Scanning (this can take a minute)",
    async (run) => void (scan.value = await run(link.value.scan!())),
  );
const lastScan = () =>
  props.radio.ask("Fetching the last scan", async (run) => {
    scan.value = await run(link.value.lastScan!());
    if (!scan.value.stations.length)
      props.radio.tell("The radio holds no scan result. Start a scan first.");
  });
function importScan() {
  if (!scan.value?.stations.length) return;
  emit("importScan", scan.value.stations);
  props.radio.tell(
    `Imported ${scan.value.stations.length} station(s) for ${props.placeLabel}. The Planner shows them.`,
  );
}

function readFile() {
  const name = fileName.value.trim();
  fileText.value = undefined;
  let command: LinkCommand<string | undefined>;
  try {
    command = link.value.readFile!(name);
  } catch (e) {
    props.radio.fail(e instanceof Error ? e.message : String(e));
    return;
  }
  void props.radio.ask(`Reading ${name}`, async (run) => {
    const text = await run(command);
    if (text === undefined) props.radio.tell(`The radio has no file named ${name}.`);
    else fileText.value = text;
  });
}
</script>

<template>
  <div class="grid" :class="{ off: !radio.connected }">
    <section v-if="lists.length" class="wide">
      <h2>Your radio's lists</h2>
      <p class="hint">
        Read them from the radio, change them here in the browser, then sync them back. A draft
        stays in this browser until you sync or discard it.
      </p>
      <ul class="lists">
        <li v-for="row in lists" :key="row.id">
          <button class="text name" @click="emit('open', row.id)">{{ row.label }}</button>
          <span v-if="!row.list.readAt" class="dim">not read yet</span>
          <template v-else>
            <span>{{ row.list.draft.length }} in the draft</span>
            <span class="count" :class="{ dirty: row.list.dirty }">{{
              row.list.dirty ? changeText(row.list.changes.size) : "In sync"
            }}</span>
          </template>
        </li>
      </ul>
      <div class="row">
        <button class="primary" :disabled="radio.locked" @click="docs.readAll">
          Read all from the radio
        </button>
      </div>
    </section>

    <section>
      <h2>Now</h2>
      <template v-if="radio.status && readout">
        <p class="dial">
          <b>{{ readout.value }}</b>
          <span class="unit">{{ readout.unit }}</span>
          <span v-for="t in readout.tags" :key="t" class="tag">{{ t }}</span>
        </p>
        <dl class="stats">
          <div v-if="radio.status.rssi !== undefined">
            <dt>RSSI / SNR</dt>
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
        <p class="hint">Read at {{ readAt }}. The page does not follow the radio's knob.</p>
      </template>
      <p v-else class="hint">Not read yet.</p>
      <div class="row">
        <button :disabled="radio.locked" @click="radio.refresh">Read status</button>
        <button v-if="link.setClock" :disabled="radio.locked" @click="setClock">
          Set the clock
        </button>
      </div>
      <form v-if="link.tune" class="row" @submit.prevent="tune">
        <input
          v-model="tuneValue"
          inputmode="decimal"
          :placeholder="tuneMode === 'FM' ? 'MHz' : 'kHz'"
          aria-label="Frequency"
        />
        <select v-model="tuneMode" aria-label="Mode">
          <option v-for="m in modes" :key="m" :value="m">{{ m }}</option>
        </select>
        <button :disabled="radio.locked">Tune</button>
      </form>
      <p v-if="link.tune" class="hint">
        Tuning changes the band if needed; the radio keeps its own mode within AM and SSB.
      </p>
    </section>

    <section v-if="link.screenshot">
      <h2>Screen</h2>
      <img v-if="shot" :src="shot" alt="The radio's screen" />
      <p v-else class="hint">A picture of what the radio shows.</p>
      <div class="row">
        <button :disabled="radio.locked" @click="screenshot">Take a screenshot</button>
      </div>
    </section>

    <section v-if="link.scan || link.lastScan">
      <h2>Scan</h2>
      <p class="hint">
        The radio scans the band it is in and reports what it found. It leaves its current station
        while it does.
      </p>
      <div class="row">
        <button v-if="link.scan" :disabled="radio.locked" @click="startScan">Start a scan</button>
        <button v-if="link.lastScan" :disabled="radio.locked" @click="lastScan">
          Fetch the last scan
        </button>
      </div>
      <template v-if="scan?.stations.length">
        <ul class="list">
          <li v-for="(s, i) in scan.stations" :key="i">
            {{ fmtKhz(s) }}<span v-if="s.label"> {{ s.label }}</span
            ><span v-if="s.level !== undefined" class="dim"> level {{ s.level }}</span>
          </li>
        </ul>
        <button class="primary" @click="importScan">
          Import {{ scan.stations.length }} station(s) for {{ placeLabel }}
        </button>
      </template>
    </section>

    <section v-if="link.drive">
      <h2>Drive</h2>
      <template v-if="radio.drive">
        <p v-if="radio.drive.freeBytes !== undefined" class="free">
          <b>{{ megabytes(radio.drive.freeBytes) }}</b> free<template
            v-if="radio.drive.totalBytes !== undefined"
          >
            of {{ megabytes(radio.drive.totalBytes) }}</template
          >
        </p>
        <ul class="list files">
          <li v-for="f in radio.drive.files" :key="f.name">
            <span>{{ f.name }}</span> <span class="dim">{{ f.bytes }} bytes</span>
          </li>
        </ul>
      </template>
      <p v-else class="hint">
        The files on the radio's own storage and the room that is left. The page checks the room
        before it writes a file.
      </p>
      <div class="row">
        <button :disabled="radio.locked" @click="radio.readDrive">Read the drive</button>
      </div>
    </section>

    <section v-if="link.readFile">
      <h2>Files</h2>
      <form class="row" @submit.prevent="readFile">
        <input
          v-model="fileName"
          list="radio-files"
          placeholder="File name"
          aria-label="File name"
        />
        <datalist id="radio-files">
          <option v-for="f in textFiles" :key="f" :value="f" />
        </datalist>
        <button :disabled="radio.locked || !fileName.trim()">Read</button>
      </form>
      <pre v-if="fileText !== undefined">{{ fileText || "(empty file)" }}</pre>
    </section>
  </div>
</template>

<style scoped>
.wide {
  grid-column: 1 / -1;
}
.lists {
  display: grid;
  gap: 4px;
  margin: 8px 0;
  padding: 0;
  list-style: none;
}
.lists li {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 14px;
  padding: 6px 10px;
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
}
.lists .name {
  min-width: 90px;
  font-weight: 600;
  text-align: left;
}
.count {
  padding: 1px 9px;
  border-radius: 999px;
  background: var(--ex-likely-soft);
  font-size: 12px;
  font-weight: 600;
}
.count.dirty {
  background: var(--ex-possible-soft);
}
.free {
  margin: 0 0 4px;
}
.free b {
  font-size: 18px;
  font-weight: 600;
}
.files li {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}
</style>
