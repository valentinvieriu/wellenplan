<script setup lang="ts">
// The Files tab: what is on the radio's drive, how much room is left, and the
// text files, one at a time, read-only.
import { computed, ref } from "vue";
import type { RadioSession } from "../../composables/use-radio.ts";

const props = defineProps<{ radio: RadioSession }>();

const link = computed(() => props.radio.link!);
const receiver = computed(() => props.radio.receiver);
const fileName = ref("");
const fileText = ref<string>();

const textFiles = computed(() =>
  (receiver.value.backup?.files ?? []).filter((f) => f.endsWith(".txt")),
);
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
  <div class="files-tab" :class="{ off: !radio.connected }">
    <section aria-labelledby="ov-drive">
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
</template>

<style scoped>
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
.files-tab.off section {
  background: var(--vp-c-bg-soft);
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
.viewed pre {
  max-height: 60vh;
}
</style>
