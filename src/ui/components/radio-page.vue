<script setup lang="ts">
// The Radio page: talks to the receiver over USB serial, straight from the
// browser (Web Serial). It shows the operations the receiver profile's `link`
// offers and nothing else. Local copies only (`vp run dev`): see `local` below.
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { withBase } from "vitepress";
import config from "../../../wellenplan.config.ts";
import type { ImportedStation, Mode } from "../../domain/types.ts";
import type { LinkCommand, LinkStations, LinkStatus } from "../../ports/index.ts";
import { createStore } from "../../app/storage.ts";
import { createRadioLink, type LinkProgress, type RadioLink } from "../../app/radio-link.ts";
import { radioGranted, requestRadio, serialSupported, webSerial } from "../../app/web-serial.ts";
import { usePlace } from "../composables/use-place.ts";
import { useList } from "../composables/use-list.ts";
import { useImported } from "../composables/use-imported.ts";

// The page writes to a radio, and the command set was measured on one unit.
// It therefore runs on a local copy only; set this to true to publish it.
const local = import.meta.env.DEV;

const receiver = config.receiver;
const link = receiver.link;
const store = createStore(config.storagePrefix);
const { place, restore: restorePlace } = usePlace(config.region.defaultPlace, store);
const { list, restore: restoreList } = useList(store);
const imported = useImported(store, place);

const supported = ref(false);
const granted = ref(false);
const progress = ref<LinkProgress>({ phase: "idle", pending: 0 });
const clock = ref(Date.now());
const busy = ref("");
const error = ref("");
const note = ref("");
let radio: RadioLink | undefined;
let ticker: ReturnType<typeof setInterval> | undefined;

const status = ref<LinkStatus>();
const statusAt = ref(0);
const shot = ref("");
const memories = ref<LinkStations>();
const scan = ref<LinkStations>();
const stations = ref<LinkStations>();
const fileName = ref("");
const fileText = ref<string>();
const tuneValue = ref("");
const tuneMode = ref<Mode>("FM");
const options = ref<Record<string, number>>(
  Object.fromEntries((link?.memoryOptions ?? []).map((o) => [o.id, o.default])),
);

const modes = computed(() => [...new Set(receiver.capabilities.ranges.flatMap((r) => r.modes))]);
const seconds = computed(() =>
  Math.max(0, Math.ceil(((progress.value.until ?? 0) - clock.value) / 1000)),
);
const quiet = computed(() => Math.round((link?.quietMs ?? 0) / 1000));
const preview = computed(() => link?.writeMemories?.(list.value, options.value));
const records = computed(() =>
  preview.value?.command ? preview.value.text.split("\n").length - 1 : 0,
);
const textFiles = computed(() => (receiver.backup?.files ?? []).filter((f) => f.endsWith(".txt")));

const fmtKhz = (s: { khz: number; mode: Mode }) =>
  s.mode === "FM" ? `${(s.khz / 1000).toFixed(2)} MHz` : `${s.khz} kHz ${s.mode}`;
const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

onMounted(async () => {
  restorePlace();
  restoreList();
  imported.restore();
  supported.value = serialSupported();
  if (!link || !supported.value || !local) return;
  granted.value = await radioGranted(link);
  radio = createRadioLink(link, webSerial(link), { onProgress: (p) => (progress.value = p) });
  ticker = setInterval(() => (clock.value = Date.now()), 500);
});
onBeforeUnmount(() => {
  clearInterval(ticker);
  if (shot.value) URL.revokeObjectURL(shot.value);
  void radio?.close();
});

async function connect() {
  if (!link) return;
  error.value = "";
  await requestRadio(link);
  granted.value = await radioGranted(link);
  if (granted.value) await refresh();
}

/** Runs one piece of work on the radio; one at a time, errors land in the banner. */
async function ask(label: string, work: (run: RadioLink["run"]) => Promise<void>) {
  if (!radio || busy.value) return;
  busy.value = label;
  error.value = "";
  note.value = "";
  try {
    await work((command) => radio!.run(command));
  } catch (e) {
    error.value = message(e);
  } finally {
    busy.value = "";
  }
}
const each = async (run: RadioLink["run"], commands: readonly LinkCommand<void>[]) => {
  for (const command of commands) await run(command);
};
const readStatus = async (run: RadioLink["run"]) => {
  status.value = await run(link!.status());
  statusAt.value = Date.now();
  return status.value;
};

const refresh = () => ask("Reading the status", async (run) => void (await readStatus(run)));

function tune() {
  const value = Number(tuneValue.value.replace(",", "."));
  if (!link?.tune || !Number.isFinite(value) || value <= 0) {
    error.value = "Enter a frequency: MHz for FM, kHz for everything else.";
    return;
  }
  const target = { khz: tuneMode.value === "FM" ? value * 1000 : value, mode: tuneMode.value };
  void ask(`Tuning to ${fmtKhz(target)}`, async (run) => {
    // The commands depend on the band the radio is in; a knob may have moved it.
    const now =
      status.value && Date.now() - statusAt.value < 60_000 ? status.value : await readStatus(run);
    await each(run, link.tune!(target, now));
    await readStatus(run);
  });
}

const setClock = () =>
  ask("Setting the clock", async (run) => {
    await each(run, link!.setClock!(new Date()));
    note.value = "Clock set from this computer.";
  });

const screenshot = () =>
  ask("Taking a screenshot", async (run) => {
    const { type, command } = link!.screenshot!();
    const bytes = await run(command);
    if (shot.value) URL.revokeObjectURL(shot.value);
    shot.value = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type }));
  });

const readMemories = () =>
  ask(
    "Reading the memories",
    async (run) => void (memories.value = await run(link!.readMemories!())),
  );

function writeMemories() {
  const out = preview.value;
  const command = out?.command;
  if (!out || !command) return;
  void ask(`Writing ${records.value} memories`, async (run) => {
    await run(command);
    if (!link!.readMemories) {
      note.value = `The radio confirmed ${records.value} memories.`;
      return;
    }
    // Read them back: every record sent should be in what the radio returns.
    memories.value = await run(link!.readMemories());
    const back = new Set(memories.value.text.split("\n").map((line) => line.trim()));
    const lines = out.text.split("\n").slice(1);
    const found = lines.filter((line) => back.has(line.trim())).length;
    note.value =
      found === lines.length
        ? `Written and read back: all ${found} memories are on the radio.`
        : `The radio confirmed the import, but only ${found} of ${lines.length} records were found when reading back. Check the list below.`;
  });
}

const startScan = () =>
  ask(
    "Scanning (this can take a minute)",
    async (run) => void (scan.value = await run(link!.scan!())),
  );
const lastScan = () =>
  ask("Fetching the last scan", async (run) => {
    scan.value = await run(link!.lastScan!());
    if (!scan.value.stations.length)
      note.value = "The radio holds no scan result. Start a scan first.";
  });
function importScan() {
  if (!scan.value?.stations.length) return;
  imported.importStations({ label: "Radio scan" }, scan.value.stations as ImportedStation[]);
  note.value = `Imported ${scan.value.stations.length} station(s) for ${place.value.label}. The Planner shows them.`;
}

const readStations = () =>
  ask(
    "Reading the station list",
    async (run) => void (stations.value = await run(link!.readStations!())),
  );

function readFile() {
  const name = fileName.value.trim();
  fileText.value = undefined;
  let command: LinkCommand<string | undefined>;
  try {
    command = link!.readFile!(name);
  } catch (e) {
    error.value = message(e);
    return;
  }
  void ask(`Reading ${name}`, async (run) => {
    const text = await run(command);
    if (text === undefined) note.value = `The radio has no file named ${name}.`;
    else fileText.value = text;
  });
}
</script>

<template>
  <div class="radio">
    <h1>Radio</h1>
    <p v-if="!link" class="hint">
      The configured receiver ({{ receiver.label }}) has no USB serial link in its profile.
    </p>
    <p v-else-if="!local" class="hint">
      This page talks to a {{ receiver.label }} over USB and can write to it, so it runs on a local
      copy of the site only: start it with <code>vp run dev</code>.
    </p>
    <p v-else-if="!supported" class="warn">
      This browser cannot reach USB serial devices. Use Chrome, Edge or Opera on a computer.
    </p>
    <template v-else>
      <p class="hint">
        Your {{ receiver.label }} over USB, straight from this browser tab. Nothing leaves your
        computer. The radio takes one command about every {{ quiet }} seconds, so each button below
        needs a moment. Close other programs that use the radio's port.
      </p>

      <div class="bar" role="status">
        <button class="primary" :disabled="!!busy" @click="connect">
          {{ granted ? "Choose another port" : "Connect radio" }}
        </button>
        <span v-if="!granted"
          >Plug the radio in with a data cable, switch it on, then connect.</span
        >
        <span v-else-if="busy">
          {{ busy
          }}<template v-if="progress.phase === 'waiting'"
            >: the radio is ready in {{ seconds }} s</template
          ><template v-else>…</template>
        </span>
        <span v-else>Ready.</span>
      </div>
      <p v-if="error" class="warn" role="alert">{{ error }}</p>
      <p v-if="note" class="ok" role="status">{{ note }}</p>

      <div v-if="granted" class="grid">
        <section>
          <h2>Now</h2>
          <dl v-if="status">
            <dt>Frequency</dt>
            <dd>{{ fmtKhz(status) }}</dd>
            <template v-if="status.band"
              ><dt>Band</dt>
              <dd>{{ status.band }}</dd></template
            >
            <template v-if="status.volume !== undefined"
              ><dt>Volume</dt>
              <dd>{{ status.volume }}</dd></template
            >
            <template v-if="status.rssi !== undefined"
              ><dt>Signal</dt>
              <dd>{{ status.rssi }} / {{ status.snr ?? "?" }} (RSSI / SNR)</dd></template
            >
            <template v-if="status.batteryV !== undefined"
              ><dt>Battery</dt>
              <dd>{{ status.batteryV.toFixed(2) }} V</dd></template
            >
          </dl>
          <p v-else class="hint">Not read yet.</p>
          <div class="row">
            <button :disabled="!!busy" @click="refresh">Read status</button>
            <button v-if="link.setClock" :disabled="!!busy" @click="setClock">Set the clock</button>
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
            <button :disabled="!!busy">Tune</button>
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
            <button :disabled="!!busy" @click="screenshot">Take a screenshot</button>
          </div>
        </section>

        <section v-if="link.readMemories || link.writeMemories">
          <h2>Memories</h2>
          <div v-if="link.writeMemories" class="box">
            <p>
              <strong>My list</strong> holds {{ list.length }} station(s).
              <a :href="withBase('/tools/planner')">Edit it in the Planner.</a>
            </p>
            <label v-for="o in link.memoryOptions ?? []" :key="o.id" class="field"
              >{{ o.label }}
              <input v-model.number="options[o.id]" type="number" :min="o.min" :max="o.max" />
            </label>
            <template v-if="preview && records">
              <pre>{{ preview.text }}</pre>
              <p v-for="w in preview.warnings" :key="w" class="warn">{{ w }}</p>
              <button class="primary" :disabled="!!busy" @click="writeMemories">
                Write {{ records }} memories to the radio
              </button>
            </template>
            <p v-else class="hint">Nothing to write yet: add stations to My list first.</p>
          </div>
          <div class="row">
            <button v-if="link.readMemories" :disabled="!!busy" @click="readMemories">
              Read the memories
            </button>
          </div>
          <ul v-if="memories" class="list">
            <li v-for="(s, i) in memories.stations" :key="i">{{ s.label }}: {{ fmtKhz(s) }}</li>
            <li v-if="!memories.stations.length">No memories stored.</li>
          </ul>
        </section>

        <section v-if="link.scan || link.lastScan">
          <h2>Scan</h2>
          <p class="hint">
            The radio scans the band it is in and reports what it found. It leaves its current
            station while it does.
          </p>
          <div class="row">
            <button v-if="link.scan" :disabled="!!busy" @click="startScan">Start a scan</button>
            <button v-if="link.lastScan" :disabled="!!busy" @click="lastScan">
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
              Import {{ scan.stations.length }} station(s) for {{ place.label }}
            </button>
          </template>
        </section>

        <section v-if="link.readStations">
          <h2>Station list</h2>
          <p class="hint">The names the radio shows on its dial.</p>
          <div class="row">
            <button :disabled="!!busy" @click="readStations">Read the station list</button>
          </div>
          <ul v-if="stations" class="list">
            <li v-for="(s, i) in stations.stations" :key="i">{{ s.khz }} kHz {{ s.label }}</li>
          </ul>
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
            <button :disabled="!!busy || !fileName.trim()">Read</button>
          </form>
          <pre v-if="fileText !== undefined">{{ fileText || "(empty file)" }}</pre>
        </section>
      </div>
      <p v-if="receiver.docsPath" class="hint">
        What the commands do:
        <a :href="withBase(`${receiver.docsPath}remote-control`)">Remote control</a>.
      </p>
    </template>
  </div>
</template>

<style scoped>
.radio {
  max-width: 1100px;
  margin: 0 auto;
  font-size: 13.5px;
}
h1 {
  margin: 4px 0 6px;
  font-size: 22px;
  font-weight: 600;
}
h2 {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 600;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 12px;
  margin-top: 12px;
}
section {
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  min-width: 0;
}
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 8px 0 4px;
}
.box {
  padding: 8px 10px;
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
}
.box p {
  margin: 0 0 6px;
}
dl {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 2px 12px;
  margin: 0;
}
dt {
  color: var(--vp-c-text-2);
}
dd {
  margin: 0;
  font-variant-numeric: tabular-nums;
}
.field {
  display: grid;
  gap: 2px;
  margin: 6px 0;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
input,
select {
  padding: 4px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
  min-width: 0;
}
.row input {
  flex: 1 1 90px;
}
button {
  padding: 4px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  font-size: 12.5px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  cursor: pointer;
}
button.primary {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #fff;
}
button:disabled {
  opacity: 0.5;
  cursor: default;
}
pre {
  max-height: 220px;
  overflow: auto;
  margin: 6px 0;
  padding: 8px 10px;
  border-radius: 6px;
  background: var(--vp-c-bg-alt);
  font-size: 12px;
  line-height: 1.45;
}
.list {
  max-height: 220px;
  overflow: auto;
  margin: 6px 0;
  padding-left: 18px;
  font-variant-numeric: tabular-nums;
}
img {
  display: block;
  width: 100%;
  max-width: 480px;
  border-radius: 6px;
  image-rendering: pixelated;
}
.hint {
  font-size: 12px;
  color: var(--vp-c-text-3);
  line-height: 1.5;
}
.dim {
  color: var(--vp-c-text-3);
}
.warn {
  font-size: 12px;
  padding: 5px 8px;
  border-radius: 5px;
  background: var(--ex-possible-soft);
}
.ok {
  font-size: 12.5px;
  color: var(--ex-likely);
}
a {
  color: var(--vp-c-brand-1);
}
</style>
