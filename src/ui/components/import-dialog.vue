<script setup lang="ts">
import { computed, ref } from "vue";
import type { ImportedStation } from "../../domain/types.ts";
import type { Importer, ReceiverProfile } from "../../ports/index.ts";
import { plural } from "../helpers.ts";
import ModalDialog from "./modal-dialog.vue";

const props = defineProps<{
  receiver: ReceiverProfile;
  placeLabel: string;
  /** Already imported for this place. */
  fmCount: number;
  other: readonly ImportedStation[];
}>();
const emit = defineEmits<{
  close: [];
  import: [Importer, ImportedStation[]];
  clear: [];
}>();

const importerId = ref(props.receiver.importers[0]?.id ?? "");
const importer = computed(() => props.receiver.importers.find((i) => i.id === importerId.value));
const parsed = ref<ImportedStation[]>();
const fileName = ref("");
const error = ref("");
const done = ref("");

const fmN = computed(() => parsed.value?.filter((s) => s.mode === "FM").length ?? 0);
const otherN = computed(() => (parsed.value?.length ?? 0) - fmN.value);

function reset() {
  parsed.value = undefined;
  fileName.value = "";
  error.value = "";
  done.value = "";
}
async function onFile(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  reset();
  if (!file || !importer.value) return;
  fileName.value = file.name;
  try {
    const list = importer.value.parse(await file.text());
    if (!list.length) error.value = "No stations found in this file. Is it the right file type?";
    else parsed.value = list;
  } catch (err) {
    error.value = `Could not read the file: ${err instanceof Error ? err.message : String(err)}`;
  }
}
function confirm() {
  if (!importer.value || !parsed.value) return;
  emit("import", importer.value, parsed.value);
  done.value = `Imported ${plural(parsed.value.length, "station")} for ${props.placeLabel}.`;
  parsed.value = undefined;
}
/** Clearing cannot be undone, so it takes a second click. */
const asking = ref(false);
function clearAll() {
  if (!asking.value) return void (asking.value = true);
  asking.value = false;
  done.value = "";
  emit("clear");
}
const fmtKhz = (s: ImportedStation) =>
  s.mode === "FM" ? `${(s.khz / 1000).toFixed(1)} MHz` : `${s.khz} kHz ${s.mode}`;
</script>

<template>
  <ModalDialog :title="`Import from your ${receiver.label}`" @close="emit('close')">
    <div class="imp">
      <p class="pl-muted">
        Stations you import were measured here, at {{ placeLabel }}. FM stations join the FM list;
        the others mark their frequency in the plan. The files stay in your browser.
      </p>
      <label
        >File type
        <select v-model="importerId" class="pl-input" @change="reset">
          <option v-for="i in receiver.importers" :key="i.id" :value="i.id">{{ i.label }}</option>
        </select>
      </label>
      <label
        >File
        <input
          :key="importerId"
          class="pl-input file"
          type="file"
          :accept="importer?.accept"
          @change="onFile"
        />
      </label>
      <p v-if="error" class="pl-note" role="alert">{{ error }}</p>
      <div v-if="parsed" class="preview">
        <p>
          <b>{{ plural(parsed.length, "station") }}</b> in {{ fileName }}: {{ fmN }} FM,
          {{ otherN }} other.
        </p>
        <ul>
          <li v-for="(s, i) in parsed.slice(0, 8)" :key="i">
            {{ fmtKhz(s) }} <span v-if="s.label">{{ s.label }}</span>
          </li>
          <li v-if="parsed.length > 8">and {{ parsed.length - 8 }} more</li>
        </ul>
        <button type="button" class="pl-btn primary" @click="confirm">
          Import {{ plural(parsed.length, "station") }}
        </button>
      </div>
      <p v-if="done" class="ok" role="status">{{ done }}</p>

      <h3>Imported at this place</h3>
      <p v-if="!fmCount && !other.length" class="pl-muted">Nothing yet.</p>
      <template v-else>
        <p>{{ plural(fmCount, "FM station") }}, {{ other.length }} other.</p>
        <ul v-if="other.length" class="others">
          <li v-for="(s, i) in other" :key="i">
            {{ fmtKhz(s) }} <span v-if="s.label">{{ s.label }}</span>
          </li>
        </ul>
      </template>
    </div>
    <template #footer>
      <span class="clear">
        <button
          type="button"
          class="pl-btn"
          :disabled="!fmCount && !other.length"
          @click="clearAll"
        >
          {{ asking ? "Yes, clear them" : "Clear imported" }}
        </button>
        <button v-if="asking" type="button" class="pl-btn quiet" @click="asking = false">
          Keep them
        </button>
      </span>
    </template>
  </ModalDialog>
</template>

<style scoped>
.imp {
  display: grid;
  gap: 12px;
}
label {
  display: grid;
  gap: 3px;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.file {
  height: auto;
  padding: 6px 8px;
}
h3 {
  margin-top: 6px !important;
  font-size: 13px;
  font-weight: 600;
}
.preview {
  display: grid;
  gap: 8px;
  justify-items: start;
  padding: 10px 12px;
  border-radius: 6px;
  background: var(--soft);
}
ul {
  padding-left: 18px;
  list-style: disc;
}
.others {
  max-height: 140px;
  overflow: auto;
}
.ok {
  color: var(--ex-likely-text);
}
.clear {
  display: flex;
  gap: 4px;
}
</style>
