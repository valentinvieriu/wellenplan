<script setup lang="ts">
import { computed, ref } from "vue";
import { buildMemTxt, buildUserTxt, copyText, type ListItem } from "../helpers.ts";

const props = defineProps<{ items: readonly ListItem[] }>();
const emit = defineEmits<{ close: []; remove: [string]; clear: [] }>();

const start = ref(50);
const copied = ref("");
const startN = computed(() => Math.min(64, Math.max(1, Math.round(start.value) || 1)));
const userTxt = computed(() => buildUserTxt(props.items));
const mem = computed(() => buildMemTxt(props.items, startN.value));
const hasAm = computed(() => props.items.some((i) => i.kind === "broadcast"));
const sorted = computed(() => [...props.items].sort((a, b) => a.khz - b.khz));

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

          <h4>user.txt <small>(AM station labels, replaces the radio's AM directory)</small></h4>
          <pre>{{ hasAm ? userTxt : "(no AM or shortwave entries)" }}</pre>
          <button :disabled="!hasAm" @click="copy('user', userTxt)">
            {{ copied === "user" ? "Copied" : "Copy user.txt" }}
          </button>

          <h4>mem.txt <small>(memory slots)</small></h4>
          <label class="start"
            >First slot
            <input v-model.number="start" type="number" min="1" max="64" />
          </label>
          <pre>{{ mem.text }}</pre>
          <p v-if="mem.overflow" class="warn">
            That runs past slot 64. Choose a lower starting slot or remove entries.
          </p>
          <button @click="copy('mem', mem.text)">
            {{ copied === "mem" ? "Copied" : "Copy mem.txt" }}
          </button>
          <p class="hint">
            Preserve your existing memories: compare with your latest memo.txt and choose unused
            slots. Back up the radio drive first. Remove mem.txt after a successful import so it
            does not overwrite memories on every boot.
          </p>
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
