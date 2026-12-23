<script setup lang="ts">
// The My list tab: what the starred stations are doing at the selected time,
// and how to get them onto the radio.
import { computed } from "vue";
import { withBase } from "vitepress";
import type { FmStation, Level, ListItem, Slot } from "../../domain/types.ts";
import type { ReceiverProfile } from "../../ports/index.ts";
import { sampleAt } from "../dial.ts";
import { downloadText, fmtKhz, fmtLocal, plural, unitOf, type Selection } from "../helpers.ts";
import type { Lanes } from "../lanes.ts";
import { currentOrNext, isOnAir, slotsOfItem, untilText } from "../rows.ts";
import { useExports } from "../composables/use-exports.ts";
import type { RadioSession } from "../composables/use-radio.ts";
import TuneButton from "./tune-button.vue";

const props = defineProps<{
  items: readonly ListItem[];
  slots: readonly Slot[];
  fm: readonly FmStation[];
  lanes: Lanes;
  at: Date;
  receiver: ReceiverProfile;
  /** The radio's connection; absent where there can be none. */
  radio?: RadioSession;
  canUndo: boolean;
  langName: (code: string) => string;
}>();
const emit = defineEmits<{ select: [Selection]; remove: [string]; clear: []; undo: [] }>();

interface Line {
  item: ListItem;
  detail: string;
  onAir: boolean;
  score?: number;
  level?: Level;
  sel?: Selection;
}
const lines = computed<Line[]>(() => {
  const t = props.at.getTime();
  return props.items
    .map((item): Line => {
      const band = props.lanes.laneOf(item.khz)?.label;
      const say = (s: string) => [band, s].filter(Boolean).join(", ");
      if (item.kind === "fm") {
        const st = props.fm.find((s) => Math.round(s.mhz * 1000) === item.khz);
        return {
          item,
          detail: say("on air around the clock"),
          onAir: true,
          sel: st && { kind: "fm", station: st },
        };
      }
      if (item.kind === "activity")
        return { item, detail: say("activity, no schedule"), onAir: false };
      const all = slotsOfItem(item, props.slots);
      const s = currentOrNext(all, props.at);
      if (!s) {
        return {
          item,
          detail: say("nothing in these hours"),
          onAir: false,
          sel: { kind: "khz", khz: item.khz },
        };
      }
      const on = isOnAir(s, props.at);
      const p = on ? sampleAt(s.samples, t)?.prediction : undefined;
      const lang = props.langName(s.broadcast.lang);
      return {
        item,
        detail: say(on ? `${lang}, ${untilText(s)}` : `${lang}, next at ${fmtLocal(s.from)}`),
        onAir: on,
        score: p && Math.round(p.score),
        level: p?.level,
        sel: { kind: "slot", slot: s },
      };
    })
    .toSorted(
      (a, b) =>
        Number(b.onAir) - Number(a.onAir) ||
        (b.score ?? 0) - (a.score ?? 0) ||
        a.item.khz - b.item.khz,
    );
});
const { typed, keyOf, files, copied, copy } = useExports(
  () => props.receiver,
  () => props.items,
);
/** Radio Control talks to the radio on a local copy of the site only. */
const control = !!props.receiver.link && import.meta.env.DEV;
</script>

<template>
  <div class="ml">
    <template v-if="items.length">
      <div>
        <p class="cap pl-muted"><span>On air first, at {{ fmtLocal(at) }}</span></p>
        <ul class="items">
          <li v-for="l in lines" :key="l.item.key">
            <button
              type="button"
              class="open"
              :disabled="!l.sel"
              @click="l.sel && emit('select', l.sel)"
            >
              <span class="k pl-mono">{{ fmtKhz(l.item.khz) }}</span>
              <span class="n">
                <b>{{ l.item.label }}</b>
                <small>{{ l.detail }}</small>
              </span>
              <b v-if="l.score !== undefined" class="s" :class="l.level">{{ l.score }}</b>
            </button>
            <TuneButton
              v-if="radio"
              small
              :radio="radio"
              :target="l.item"
              :name="`${fmtKhz(l.item.khz)} ${unitOf(l.item.khz)} ${l.item.label}`"
            />
            <button
              type="button"
              class="pl-btn quiet square"
              :aria-label="`Remove ${fmtKhz(l.item.khz)} ${unitOf(l.item.khz)} ${l.item.label}`"
              title="Remove"
              @click="emit('remove', l.item.key)"
            >
              <span aria-hidden="true">&times;</span>
            </button>
          </li>
        </ul>
      </div>

      <section>
        <h3>Put these on your {{ receiver.shortLabel ?? receiver.label }}</h3>
        <template v-if="control">
          <p class="pl-muted">
            Radio Control shows this list next to the radio's memories and stations. It needs the
            USB cable.
          </p>
          <a class="pl-btn primary" :href="withBase('/radio-control/')">Open in Radio Control</a>
        </template>
        <component :is="control ? 'details' : 'div'" :class="{ 'pl-fold': control }">
          <summary v-if="control">
            <span>Files instead <small>copy or download</small></span>
            <span class="pl-caret" aria-hidden="true" />
          </summary>
          <div class="files">
            <div v-for="f in files" :key="f.exporter.id" class="file">
              <h4>{{ f.exporter.label }}</h4>
              <label v-for="o in f.exporter.options ?? []" :key="o.id"
                >{{ o.label }}
                <input
                  v-model.number="typed[keyOf(f.exporter, o)]"
                  class="pl-input"
                  type="number"
                  :min="o.min"
                  :max="o.max"
                  :placeholder="String(o.default)"
                />
              </label>
              <pre tabindex="0" :aria-label="f.exporter.filename">{{ f.text }}</pre>
              <p v-for="(w, i) in f.warnings" :key="i" class="pl-note">{{ w }}</p>
              <div class="acts">
                <button type="button" class="pl-btn" @click="copy(f.exporter.id, f.text)">
                  {{ copied === f.exporter.id ? "Copied" : "Copy" }}
                </button>
                <button
                  type="button"
                  class="pl-btn"
                  @click="downloadText(f.exporter.filename, f.text)"
                >
                  Download {{ f.exporter.filename }}
                </button>
              </div>
            </div>
            <p v-if="copied === 'failed'" class="pl-note">
              Copying did not work. Select the text and copy it by hand.
            </p>
          </div>
        </component>
      </section>
    </template>
    <div v-else class="none">
      <h3>Nothing in your list</h3>
      <p class="pl-muted">
        Click the star beside a station. The list stays in this browser, shows when each station is
        on air, and goes to the radio as memories or files.
      </p>
    </div>

    <p v-if="canUndo || items.length" class="foot" role="status">
      <button v-if="items.length" type="button" class="pl-btn" @click="emit('clear')">
        Clear list
      </button>
      <button v-if="canUndo" type="button" class="pl-btn" @click="emit('undo')">
        Undo the removal
      </button>
      <span class="sr">{{ plural(items.length, "station") }} in the list</span>
    </p>
  </div>
</template>

<style scoped>
.ml {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 12px 18px 18px;
}
.cap {
  padding-bottom: 4px;
  font-size: 12px;
}
.items {
  padding: 0;
  list-style: none;
}
.items li {
  display: flex;
  align-items: center;
  border-bottom: 1px solid var(--line);
}
.open {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 10px;
  min-width: 0;
  min-height: 50px;
  text-align: left;
  color: var(--vp-c-text-1);
  cursor: pointer;
}
.open:disabled {
  cursor: default;
}
.open:not(:disabled):hover .n b {
  color: var(--vp-c-brand-1);
}
.k {
  flex: 0 0 48px;
  font-size: 15px;
}
.n {
  flex: 1;
  min-width: 0;
}
.n b,
.s {
  font-weight: 600;
}
small {
  display: block;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.s {
  font-variant-numeric: tabular-nums;
  color: var(--vp-c-text-2);
}
.s.likely {
  color: var(--ex-likely-text);
}
.s.possible {
  color: var(--ex-possible-text);
}
section,
.none,
.files,
.file {
  display: grid;
  gap: 8px;
}
.files {
  gap: 18px;
}
h3,
h4 {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
}
summary small {
  display: inline;
}
a.pl-btn {
  height: 38px;
  text-decoration: none;
}
pre {
  max-height: 180px;
  margin: 0;
  padding: 8px 10px;
  border-radius: 6px;
  background: var(--soft);
  font-family: var(--mono);
  font-size: 12.5px;
  overflow: auto;
}
.file label {
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.file input {
  width: 70px;
  height: 28px;
  margin-left: 6px;
}
.acts,
.foot {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
</style>
