<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import type { ListItem } from "../../domain/types.ts";
import type { Exporter, ReceiverProfile } from "../../ports/index.ts";
import { copyText, downloadText } from "../helpers.ts";

const props = defineProps<{ items: readonly ListItem[]; receiver: ReceiverProfile }>();
const emit = defineEmits<{ close: []; remove: [string]; clear: [] }>();

const copied = ref("");
const sorted = computed(() => [...props.items].sort((a, b) => a.khz - b.khz));

// One value per exporter option, starting at the option's default.
const optionValues = reactive<Record<string, number>>({});
const optKey = (e: Exporter, id: string) => `${e.id}.${id}`;
function optionsOf(e: Exporter): Record<string, number> {
  const out: Record<string, number> = {};
  for (const o of e.options ?? []) {
    const v = Math.round(optionValues[optKey(e, o.id)] ?? o.default);
    out[o.id] = Math.min(
      o.max ?? Infinity,
      Math.max(o.min ?? -Infinity, Number.isFinite(v) ? v : o.default),
    );
  }
  return out;
}
const built = computed(() =>
  props.receiver.exporters.map((e) => ({ exporter: e, ...e.build(props.items, optionsOf(e)) })),
);

async function copy(id: string, text: string) {
  const ok = await copyText(text);
  copied.value = ok ? id : "failed";
  setTimeout(() => (copied.value = ""), 1800);
}
</script>

<template>
  <div class="scrim" @click.self="emit('close')" @keydown.esc.stop="emit('close')">
    <div class="dlg" role="dialog" aria-modal="true" aria-label="My list">
      <header>
        <h3>My list ({{ items.length }})</h3>
        <button class="x" aria-label="Close" @click="emit('close')">&times;</button>
      </header>
      <div class="scroll">
        <p v-if="!items.length" class="hint">
          Nothing here yet. Open a broadcast and press "Add to my list".
        </p>
        <template v-else>
          <ul class="items">
            <li v-for="i in sorted" :key="i.key">
              <span class="f">{{
                i.kind === "fm" ? (i.khz / 1000).toFixed(1) + " MHz" : i.khz + " kHz"
              }}</span>
              <span class="l">{{ i.label }}</span>
              <button aria-label="Remove" @click="emit('remove', i.key)">&times;</button>
            </li>
          </ul>

          <section v-for="b in built" :key="b.exporter.id" class="exp">
            <h4>{{ b.exporter.label }} <small>for your {{ receiver.label }}</small></h4>
            <label v-for="o in b.exporter.options ?? []" :key="o.id" class="start"
              >{{ o.label }}
              <input
                v-model.number="optionValues[optKey(b.exporter, o.id)]"
                type="number"
                :min="o.min"
                :max="o.max"
                :placeholder="String(o.default)"
              />
            </label>
            <pre>{{ b.text }}</pre>
            <ul v-if="b.warnings.length" class="warns">
              <li v-for="(w, i) in b.warnings" :key="i" class="warn">{{ w }}</li>
            </ul>
            <div class="acts">
              <button @click="copy(b.exporter.id, b.text)">
                {{ copied === b.exporter.id ? "Copied" : "Copy" }}
              </button>
              <button @click="downloadText(b.exporter.filename, b.text)">
                Download {{ b.exporter.filename }}
              </button>
            </div>
          </section>
          <p v-if="copied === 'failed'" class="warn">
            Copy failed; select the text and copy it by hand.
          </p>
        </template>
      </div>
      <footer>
        <button :disabled="!items.length" @click="emit('clear')">Clear list</button>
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
  width: min(560px, 100%);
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
h4 small {
  font-weight: 400;
  color: var(--vp-c-text-3);
}
.scroll {
  overflow: auto;
  padding: 10px 16px 14px;
}
.items {
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 13px;
}
.items li {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 2px 0;
}
.items .f {
  width: 90px;
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-2);
}
.items .l {
  flex: 1;
}
pre {
  margin: 4px 0 6px;
  padding: 8px 10px;
  max-height: 180px;
  overflow: auto;
  border-radius: 6px;
  font-size: 12.5px;
  background: var(--vp-c-bg-soft);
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
button:disabled {
  opacity: 0.5;
  cursor: default;
}
.x,
.items button {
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
.warns {
  margin: 0 0 6px;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 4px;
}
.acts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.exp {
  margin-top: 6px;
}
.warn {
  font-size: 12px;
  padding: 5px 8px;
  border-radius: 5px;
  background: var(--ex-possible-soft);
}
.start input {
  width: 60px;
  margin-left: 6px;
  padding: 1px 4px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
.start {
  font-size: 12.5px;
}
</style>
