<script setup lang="ts">
import { computed, ref } from "vue";
import type { ImportedStation } from "../../domain/types.ts";
import type { Importer, ReceiverProfile } from "../../ports/index.ts";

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
  done.value = `Imported ${parsed.value.length} station(s) for ${props.placeLabel}.`;
  parsed.value = undefined;
}
const fmtKhz = (s: ImportedStation) =>
  s.mode === "FM" ? `${(s.khz / 1000).toFixed(1)} MHz` : `${s.khz} kHz ${s.mode}`;
</script>

<template>
  <div class="scrim" @click.self="emit('close')" @keydown.esc.stop="emit('close')">
    <div class="dlg" role="dialog" aria-modal="true" aria-label="Import from radio">
      <header>
        <h3>Import from your {{ receiver.label }}</h3>
        <button class="x" aria-label="Close" @click="emit('close')">&times;</button>
      </header>
      <div class="scroll">
        <p class="hint">
          Stations you imported are measured at this place ({{ placeLabel }}). FM ones join the FM
          band; others mark the matching frequency in the schedule. Files stay in your browser.
        </p>
        <label class="field"
          >File type
          <select v-model="importerId" @change="reset">
            <option v-for="i in receiver.importers" :key="i.id" :value="i.id">{{ i.label }}</option>
          </select>
        </label>
        <label class="field"
          >File
          <input :key="importerId" type="file" :accept="importer?.accept" @change="onFile" />
        </label>
        <p v-if="error" class="warn">{{ error }}</p>
        <div v-if="parsed" class="preview">
          <p>
            <strong>{{ parsed.length }}</strong> station(s) in {{ fileName }}: {{ fmN }} FM,
            {{ otherN }} other.
          </p>
          <ul>
            <li v-for="(s, i) in parsed.slice(0, 8)" :key="i">
              {{ fmtKhz(s) }}<span v-if="s.label"> {{ s.label }}</span>
            </li>
            <li v-if="parsed.length > 8">… and {{ parsed.length - 8 }} more</li>
          </ul>
          <button class="primary" @click="confirm">Import {{ parsed.length }} station(s)</button>
        </div>
        <p v-if="done" class="ok" role="status">{{ done }}</p>

        <h4>Imported for this place</h4>
        <p v-if="!fmCount && !other.length" class="hint">Nothing yet.</p>
        <template v-else>
          <p>{{ fmCount }} FM station(s), {{ other.length }} other.</p>
          <ul v-if="other.length" class="others">
            <li v-for="(s, i) in other" :key="i">
              {{ fmtKhz(s) }}<span v-if="s.label"> {{ s.label }}</span>
            </li>
          </ul>
        </template>
      </div>
      <footer>
        <button :disabled="!fmCount && !other.length" @click="emit('clear')">Clear imported</button>
        <button @click="emit('close')">Done</button>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.scrim {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.4);
}
.dlg {
  display: flex;
  flex-direction: column;
  width: min(520px, 100%);
  max-height: 88vh;
  border-radius: 10px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.3);
}
header,
footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 16px;
}
header {
  border-bottom: 1px solid var(--vp-c-divider);
}
footer {
  border-top: 1px solid var(--vp-c-divider);
  justify-content: flex-end;
}
h3 {
  margin: 0;
  font-size: 16px;
}
h4 {
  margin: 14px 0 4px;
  font-size: 13px;
}
.scroll {
  overflow: auto;
  padding: 10px 16px 14px;
  font-size: 13px;
}
.field {
  display: grid;
  gap: 2px;
  margin: 8px 0;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
select,
input[type="file"] {
  padding: 4px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 13px;
}
.preview {
  padding: 8px 10px;
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
}
.preview p {
  margin: 0 0 4px;
}
ul {
  margin: 4px 0 8px;
  padding-left: 18px;
}
.others {
  max-height: 140px;
  overflow: auto;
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
.x {
  border: 0;
  background: none;
  padding: 0 6px;
  font-size: 18px;
  color: var(--vp-c-text-2);
}
.hint {
  font-size: 12px;
  color: var(--vp-c-text-3);
  line-height: 1.5;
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
</style>
