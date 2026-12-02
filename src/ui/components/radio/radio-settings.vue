<script setup lang="ts">
// The Radio page's settings tab: every setting the receiver profile knows,
// with what it does, and a switch per setting. A setting that is set becomes
// a line in the draft; one that is not set keeps whatever the radio has.
// The draft syncs back through the bar at the top.
import { computed, ref } from "vue";
import { withBase } from "vitepress";
import type { Place } from "../../../domain/types.ts";
import type { LinkBasis, SettingField, SettingLine } from "../../../ports/index.ts";
import { putSetting, removeSetting, settingValue } from "../../../app/radio-edit.ts";
import { downloadText } from "../../helpers.ts";
import type { RadioDocs } from "../../composables/use-radio-docs.ts";
import type { RadioSession } from "../../composables/use-radio.ts";
import RadioSyncBar from "./radio-sync-bar.vue";

const props = defineProps<{ radio: RadioSession; docs: RadioDocs; place: Place }>();

const settings = computed(() => props.radio.link!.settings!);
const list = computed(() => props.docs.settings);
const draft = computed(() => list.value.draft);
const write = computed(() => settings.value.write(draft.value));
const blocked = computed(() => write.value.problems[0]);
/** Editing needs a read: a sync compares with what the radio held. */
const editable = computed(() => !!list.value.readAt);

const writable = computed(() => settings.value.fields.filter((f) => f.writable !== false));
const reportOnly = computed(() => settings.value.fields.filter((f) => f.writable === false));
const writableKeys = computed(() => new Set(writable.value.map((f) => f.key)));

function grouped(fields: readonly SettingField[]) {
  const out: { name: string; fields: SettingField[] }[] = [];
  for (const field of fields) {
    let group = out.find((g) => g.name === field.group);
    if (!group) out.push((group = { name: field.group, fields: [] }));
    group.fields.push(field);
  }
  return out;
}

const onlySet = ref(false);
const valueOf = (key: string) => settingValue(draft.value, key);
const isSet = (key: string) => valueOf(key) !== undefined;
const setCount = computed(() => writable.value.filter((f) => isSet(f.key)).length);
/** With "only what is set": the set rows, and the ones a sync would remove. */
const groups = computed(() =>
  grouped(
    onlySet.value
      ? writable.value.filter((f) => isSet(f.key) || list.value.changes.has(f.key))
      : writable.value,
  ),
);
const reportGroups = computed(() => grouped(reportOnly.value));

/** The radio's own value from its last export, if it wrote one out. */
const exportedValue = (key: string) =>
  props.docs.exported ? settingValue(props.docs.exported, key) : undefined;
/** What the radio's file held at the last read. */
const baseValue = (key: string) => settingValue(list.value.base ?? [], key);

/** A value as the listener reads it: the choice's label, the switch's word. */
function shown(field: SettingField, value: string | undefined): string {
  if (value === undefined) return "";
  const v = value.trim();
  switch (field.input.kind) {
    case "choice":
      return field.input.choices.find((c) => String(c.value) === v)?.label ?? v;
    case "switch":
      return v === "1" ? field.input.on : v === "0" ? field.input.off : v;
    case "number":
      return field.input.unit ? `${v} ${field.input.unit}` : v;
    default:
      return v;
  }
}

const round3 = (n: number) => String(Number(n.toFixed(3)));
const placeValue = () => `${round3(props.place.lat)}, ${round3(props.place.lon)}`;

/** Latitude and longitude as typed; lenient about the separator. */
function positionParts(value: string | undefined): [string, string] {
  const parts = (value ?? "").split(/[\s,;]+/).filter(Boolean);
  return [parts[0] ?? "", parts[1] ?? ""];
}

/** The value a setting starts with when it is switched on. */
function startValue(field: SettingField): string {
  const theirs = exportedValue(field.key);
  if (theirs !== undefined) return theirs;
  const input = field.input;
  switch (input.kind) {
    case "number":
      return String(input.min <= 0 && input.max >= 0 ? 0 : input.min);
    case "choice":
      return String(input.choices[0]?.value ?? 0);
    case "switch":
      return "0";
    default:
      return placeValue();
  }
}

const edit = (lines: readonly SettingLine[]) => {
  if (editable.value) list.value.edit(lines);
};
const setValue = (key: string, value: string) => edit(putSetting(draft.value, key, value));
const toggle = (field: SettingField, on: boolean) =>
  edit(
    on
      ? putSetting(draft.value, field.key, startValue(field))
      : removeSetting(draft.value, field.key),
  );
const target = (e: Event) => e.target as HTMLInputElement | HTMLSelectElement;
const setLat = (key: string, lat: string) =>
  setValue(key, `${lat}, ${positionParts(valueOf(key))[1]}`);
const setLon = (key: string, lon: string) =>
  setValue(key, `${positionParts(valueOf(key))[0]}, ${lon}`);

const problemOf = (key: string) => {
  const value = valueOf(key);
  return value === undefined ? undefined : settings.value.problem({ key, value });
};
/** A value the choice list does not hold, so the select can still show it. */
function strayChoice(field: SettingField): string | undefined {
  const value = valueOf(field.key);
  if (value === undefined || field.input.kind !== "choice") return undefined;
  return field.input.choices.some((c) => String(c.value) === value.trim()) ? undefined : value;
}

const CHANGE_WORDS = {
  added: "will be set",
  changed: "will change",
  removed: "will be removed",
} as const;
const changeOf = (key: string) => list.value.changes.get(key);

const BASIS: Record<LinkBasis, { word: string; title: string }> = {
  documented: {
    word: "from the author's notes",
    title: "The firmware's author describes this setting in the documentation.",
  },
  read: {
    word: "read from the firmware",
    title:
      "The key and its values were read from the firmware itself; the author has not confirmed them.",
  },
  observed: {
    word: "seen on a radio",
    title: "This was tried on a real radio and behaved as described.",
  },
  inferred: {
    word: "inferred",
    title: "The meaning is a guess from the key's name and range; treat it with care.",
  },
};

// ------------------------------------------------------------ other lines

/**
 * Lines that have no row of their own: keys the profile does not know or
 * cannot set, and a second line for a key that already has one.
 */
const others = computed(() => {
  const seen = new Set<string>();
  const out: { line: SettingLine; index: number }[] = [];
  draft.value.forEach((line, index) => {
    if (writableKeys.value.has(line.key) && !seen.has(line.key)) seen.add(line.key);
    else out.push({ line, index });
  });
  return out;
});
const editLine = (index: number, change: Partial<SettingLine>) =>
  edit(draft.value.map((line, i) => (i === index ? { ...line, ...change } : line)));
const removeLine = (index: number) => edit(draft.value.filter((_, i) => i !== index));

const newKey = ref("");
const newValue = ref("");
const addError = ref("");
function addLine() {
  const key = newKey.value.trim();
  addError.value = "";
  if (!/^[A-Za-z]+$/.test(key)) addError.value = "A key is one word of letters.";
  else if (writableKeys.value.has(key)) addError.value = `${key} has its own row above.`;
  else if (draft.value.some((line) => line.key === key))
    addError.value = `${key} is already listed.`;
  if (addError.value) return;
  edit([...draft.value, { key, value: newValue.value.trim() }]);
  newKey.value = "";
  newValue.value = "";
}

// ------------------------------------------------------------ the bar

const download = () => downloadText(write.value.filename, write.value.text);
</script>

<template>
  <div class="settings">
    <RadioSyncBar
      what="settings"
      :read-at="list.readAt"
      :changes="list.changes.size"
      :connected="radio.connected"
      :locked="radio.locked"
      :blocked="blocked"
      :previous="!!list.previous"
      :filename="write.filename"
      @read="docs.readSettings"
      @sync="docs.syncSettings"
      @discard="list.discard"
      @download="download"
      @restore="list.restorePrevious"
    />

    <p class="intro">{{ settings.about }}</p>

    <p v-if="!editable" class="warn">
      Read the settings from the radio first. Until then this is a preview of what you can set.
    </p>

    <div class="tools">
      <label class="only">
        <input v-model="onlySet" type="checkbox" />
        Only what is set
      </label>
      <span class="count"><b>{{ setCount }}</b> of {{ writable.length }} set</span>
      <span class="hint">A setting that is not set keeps whatever the radio has.</span>
    </div>
    <p v-if="!docs.exported && settings.current" class="hint">
      Each row can show the value the radio has now, from its own export.
      {{ settings.current.note }}
    </p>

    <p v-if="onlySet && !groups.length" class="hint empty">
      Nothing is set. The radio keeps all of its own values.
    </p>

    <section v-for="group in groups" :key="group.name" class="group">
      <h2>{{ group.name }}</h2>
      <ul class="fields">
        <li
          v-for="field in group.fields"
          :key="field.key"
          class="field-row"
          :class="{ on: isSet(field.key), changed: !!changeOf(field.key) }"
        >
          <div class="about">
            <div class="head">
              <label class="name">
                <input
                  class="switch"
                  type="checkbox"
                  role="switch"
                  :checked="isSet(field.key)"
                  :disabled="!editable"
                  @change="toggle(field, target($event).checked === true)"
                />
                <span>{{ field.label }}</span>
              </label>
              <span class="basis" :title="BASIS[field.basis].title">{{
                BASIS[field.basis].word
              }}</span>
              <span v-if="changeOf(field.key)" class="change">{{
                CHANGE_WORDS[changeOf(field.key)!]
              }}</span>
              <span
                v-if="
                  changeOf(field.key) &&
                  changeOf(field.key) !== 'added' &&
                  baseValue(field.key) !== undefined
                "
                class="was"
                >now {{ shown(field, baseValue(field.key)) || "empty" }} in
                {{ write.filename }}</span
              >
            </div>
            <p class="help">
              {{ field.help }}
              <a v-if="field.docs" :href="withBase(field.docs)">more</a>
            </p>
          </div>

          <div class="value">
            <template v-if="isSet(field.key)">
              <div v-if="field.input.kind === 'number'" class="line">
                <label class="sr" :for="`rs-${field.key}`">{{ field.label }}</label>
                <input
                  :id="`rs-${field.key}`"
                  class="num"
                  type="number"
                  :min="field.input.min"
                  :max="field.input.max"
                  step="1"
                  :value="valueOf(field.key)"
                  :disabled="!editable"
                  @input="setValue(field.key, target($event).value)"
                />
                <span v-if="field.input.unit" class="unit">{{ field.input.unit }}</span>
                <span class="range">{{ field.input.min }} to {{ field.input.max }}</span>
              </div>

              <div v-else-if="field.input.kind === 'choice'" class="line">
                <label class="sr" :for="`rs-${field.key}`">{{ field.label }}</label>
                <select
                  :id="`rs-${field.key}`"
                  :value="valueOf(field.key)?.trim()"
                  :disabled="!editable"
                  @change="setValue(field.key, target($event).value)"
                >
                  <option v-if="strayChoice(field) !== undefined" :value="strayChoice(field)">
                    {{ strayChoice(field) }} (not a known value)
                  </option>
                  <option v-for="c in field.input.choices" :key="c.value" :value="String(c.value)">
                    {{ c.label }}
                  </option>
                </select>
              </div>

              <div
                v-else-if="field.input.kind === 'switch'"
                class="segs"
                role="radiogroup"
                :aria-label="field.label"
              >
                <label
                  v-for="opt in [
                    { value: '0', text: field.input.off },
                    { value: '1', text: field.input.on },
                  ]"
                  :key="opt.value"
                  class="seg"
                >
                  <input
                    type="radio"
                    :name="`rs-${field.key}`"
                    :value="opt.value"
                    :checked="valueOf(field.key)?.trim() === opt.value"
                    :disabled="!editable"
                    @change="setValue(field.key, opt.value)"
                  />
                  {{ opt.text }}
                </label>
              </div>

              <div v-else class="pos">
                <div class="line">
                  <label class="small" :for="`rs-${field.key}-lat`">
                    Latitude
                    <input
                      :id="`rs-${field.key}-lat`"
                      class="num"
                      type="number"
                      min="-90"
                      max="90"
                      step="0.001"
                      :value="positionParts(valueOf(field.key))[0]"
                      :disabled="!editable"
                      @input="setLat(field.key, target($event).value)"
                    />
                  </label>
                  <label class="small" :for="`rs-${field.key}-lon`">
                    Longitude
                    <input
                      :id="`rs-${field.key}-lon`"
                      class="num"
                      type="number"
                      min="-180"
                      max="180"
                      step="0.001"
                      :value="positionParts(valueOf(field.key))[1]"
                      :disabled="!editable"
                      @input="setLon(field.key, target($event).value)"
                    />
                  </label>
                </div>
                <button
                  class="text"
                  :disabled="!editable"
                  @click="setValue(field.key, placeValue())"
                >
                  Use the Planner's place ({{ place.label }})
                </button>
                <span class="range">A town centre is exact enough.</span>
              </div>
            </template>
            <span v-else class="dim unset">Not set</span>

            <p v-if="exportedValue(field.key) !== undefined" class="theirs">
              On the radio: <b>{{ shown(field, exportedValue(field.key)) || "empty" }}</b>
              <button
                v-if="valueOf(field.key) !== exportedValue(field.key)"
                class="text"
                :disabled="!editable"
                :aria-label="`Set ${field.label} to the radio's value`"
                @click="setValue(field.key, exportedValue(field.key)!)"
              >
                Use this
              </button>
            </p>
          </div>

          <p v-if="isSet(field.key) && field.caution" class="warn note">{{ field.caution }}</p>
          <p v-if="problemOf(field.key)" class="warn note problem">
            {{ problemOf(field.key) }}
          </p>
        </li>
      </ul>
    </section>

    <section v-if="editable || others.length" class="group">
      <h2>Other lines</h2>
      <p class="hint">
        Lines with a key that has no row above go to the radio as they are. The radio ignores keys
        it does not know.
      </p>
      <ul v-if="others.length" class="others">
        <li
          v-for="{ line, index } in others"
          :key="index"
          :class="{ changed: !!list.changes.get(line.key) }"
        >
          <div class="line">
            <label class="sr" :for="`rs-other-key-${index}`">Key</label>
            <input
              :id="`rs-other-key-${index}`"
              class="key"
              :value="line.key"
              :disabled="!editable"
              spellcheck="false"
              @input="editLine(index, { key: target($event).value.trim() })"
            />
            <label class="sr" :for="`rs-other-value-${index}`">Value of {{ line.key }}</label>
            <input
              :id="`rs-other-value-${index}`"
              class="text-value"
              :value="line.value"
              :disabled="!editable"
              spellcheck="false"
              @input="editLine(index, { value: target($event).value })"
            />
            <button
              :disabled="!editable"
              :aria-label="`Remove the line ${line.key}`"
              @click="removeLine(index)"
            >
              Remove
            </button>
            <span v-if="list.changes.get(line.key)" class="change">{{
              CHANGE_WORDS[list.changes.get(line.key)!]
            }}</span>
          </div>
          <p v-if="settings.problem(line)" class="warn note problem">
            {{ settings.problem(line) }}
          </p>
        </li>
      </ul>
      <form v-if="editable" class="line add" @submit.prevent="addLine">
        <label class="small" for="rs-new-key">
          Key
          <input
            id="rs-new-key"
            v-model="newKey"
            class="key"
            spellcheck="false"
            autocomplete="off"
          />
        </label>
        <label class="small" for="rs-new-value">
          Value
          <input
            id="rs-new-value"
            v-model="newValue"
            class="text-value"
            spellcheck="false"
            autocomplete="off"
          />
        </label>
        <button :disabled="!newKey.trim()">Add the line</button>
      </form>
      <p v-if="addError" class="warn">{{ addError }}</p>
    </section>

    <section v-for="group in reportGroups" :key="group.name" class="group report">
      <h2>{{ group.name }}</h2>
      <p class="hint">The radio writes these out but does not take them back.</p>
      <ul class="fields">
        <li v-for="field in group.fields" :key="field.key" class="field-row">
          <div class="about">
            <p class="head">
              <span class="name">{{ field.label }}</span>
              <span class="basis" :title="BASIS[field.basis].title">{{
                BASIS[field.basis].word
              }}</span>
            </p>
            <p class="help">
              {{ field.help }}
              <a v-if="field.docs" :href="withBase(field.docs)">more</a>
            </p>
          </div>
          <p class="value">
            <span v-if="exportedValue(field.key) !== undefined" class="theirs"
              >On the radio: <b>{{ shown(field, exportedValue(field.key)) || "empty" }}</b></span
            >
            <span v-else class="dim">Not exported yet</span>
          </p>
        </li>
      </ul>
    </section>

    <details class="file">
      <summary>The file: {{ write.filename }}</summary>
      <pre>{{ write.text }}</pre>
      <ul v-if="write.warnings.length" class="notes">
        <li v-for="w in write.warnings" :key="w">{{ w }}</li>
      </ul>
      <p v-for="p in write.problems" :key="p" class="warn">{{ p }}</p>
    </details>
  </div>
</template>

<style scoped>
.settings {
  display: grid;
  gap: 12px;
}
.intro {
  margin: 0;
  max-width: 78ch;
  color: var(--vp-c-text-2);
  line-height: 1.5;
}
.settings > .warn,
.settings > .hint {
  margin: 0;
}
.tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 16px;
}
.only {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}
.count {
  padding: 1px 10px;
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
}
.count b {
  font-weight: 600;
}
.tools .hint {
  margin: 0;
}

.group {
  padding: 10px 0 2px;
}
.group h2 {
  padding: 0 14px;
}
.fields,
.others {
  margin: 0;
  padding: 0;
  list-style: none;
}

/* One setting: what it is on the left, its value on the right. */
.field-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(220px, 320px);
  gap: 6px 20px;
  padding: 10px 14px 10px 11px;
  border-top: 1px solid var(--vp-c-divider);
  border-left: 3px solid transparent;
}
.field-row.on {
  border-left-color: var(--vp-c-brand-1);
  background: color-mix(in srgb, var(--vp-c-brand-soft) 45%, transparent);
}
.field-row.changed {
  border-left-color: var(--ex-possible);
}
.field-row > .note {
  grid-column: 1 / -1;
  margin: 0;
}
/* The radio would not take the value: stronger than a caution. */
.problem {
  border-left: 3px solid var(--ex-possible);
}
@media (max-width: 640px) {
  .field-row {
    grid-template-columns: minmax(0, 1fr);
  }
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
}
.name {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-weight: 600;
  color: var(--vp-c-text-1);
  cursor: pointer;
}
.basis {
  padding: 0 7px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  color: var(--vp-c-text-3);
  font-size: 11px;
  font-weight: 400;
  line-height: 17px;
  white-space: nowrap;
  cursor: help;
}
.change {
  padding: 0 8px;
  border-radius: 999px;
  background: var(--ex-possible-soft);
  color: var(--vp-c-text-1);
  font-size: 11.5px;
  font-weight: 600;
  line-height: 18px;
  white-space: nowrap;
}
.was {
  color: var(--vp-c-text-2);
  font-size: 11.5px;
}
.help {
  margin: 3px 0 0;
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  line-height: 1.45;
}
.help a {
  margin-left: 2px;
  white-space: nowrap;
}

.value {
  display: grid;
  align-content: start;
  gap: 5px;
  margin: 0;
  min-width: 0;
}
.value select {
  width: 100%;
}
.line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 8px;
}
.num {
  width: 110px;
  font-variant-numeric: tabular-nums;
}
.unit {
  color: var(--vp-c-text-2);
}
.range {
  color: var(--vp-c-text-3);
  font-size: 11.5px;
}
.unset {
  font-size: 12.5px;
  line-height: 26px;
}
.small {
  display: grid;
  gap: 2px;
  color: var(--vp-c-text-2);
  font-size: 11.5px;
}
.pos {
  display: grid;
  justify-items: start;
  gap: 4px;
}
.theirs {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 12px;
}
.theirs b {
  color: var(--vp-c-text-1);
  font-weight: 500;
}
.theirs button {
  margin-left: 6px;
}

/* The on/off switch of a setting. */
.switch {
  -webkit-appearance: none;
  appearance: none;
  position: relative;
  flex: none;
  width: 30px;
  height: 18px;
  margin: 0;
  padding: 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
  cursor: pointer;
  transition: background-color 0.15s;
}
.switch::before {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--vp-c-text-3);
  transition: transform 0.15s;
}
.switch:checked {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-1);
}
.switch:checked::before {
  transform: translateX(12px);
  background: var(--vp-c-bg);
}
.switch:disabled {
  opacity: 0.5;
  cursor: default;
}
@media (prefers-reduced-motion: reduce) {
  .switch,
  .switch::before {
    transition: none;
  }
}

/* Two words, one choice: a segmented control. */
.segs {
  display: inline-flex;
  justify-self: start;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
}
.seg {
  position: relative;
  padding: 3px 11px;
  color: var(--vp-c-text-2);
  font-size: 12.5px;
  cursor: pointer;
}
.seg:first-child {
  border-radius: 5px 0 0 5px;
}
.seg:last-child {
  border-radius: 0 5px 5px 0;
}
.seg + .seg {
  border-left: 1px solid var(--vp-c-divider);
}
.seg input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}
.seg:has(input:checked) {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-text-1);
  font-weight: 500;
}
.seg:has(input:focus-visible) {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
  z-index: 1;
}
.seg:has(input:disabled) {
  opacity: 0.6;
  cursor: default;
}

/* Other lines. */
.group > .hint {
  margin: 0 14px 8px;
}
.others li {
  padding: 8px 14px 8px 11px;
  border-top: 1px solid var(--vp-c-divider);
  border-left: 3px solid var(--vp-c-brand-1);
  background: color-mix(in srgb, var(--vp-c-brand-soft) 45%, transparent);
}
.others li.changed {
  border-left-color: var(--ex-possible);
}
.others .note {
  margin: 6px 0 0;
}
.key {
  width: 130px;
  font-family: var(--vp-font-family-mono);
}
.text-value {
  flex: 1 1 140px;
  font-family: var(--vp-font-family-mono);
}
.add {
  align-items: end;
  margin: 0;
  padding: 10px 14px 12px;
  border-top: 1px solid var(--vp-c-divider);
}
.add .small:last-of-type {
  flex: 1 1 160px;
}
.group > .warn {
  margin: 0 14px 10px;
}

/* Read-only values. */
.report .field-row {
  border-left-color: transparent;
}
.report .head {
  margin: 0;
}
.report .name {
  cursor: default;
}

.file summary {
  cursor: pointer;
  color: var(--vp-c-text-2);
}
.file summary:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.notes {
  margin: 4px 0;
  padding-left: 18px;
  color: var(--vp-c-text-2);
  font-size: 12.5px;
}

.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
