<script setup lang="ts">
// The bar above each list of the Radio page: when the radio was read, how many
// changes the draft holds, and the buttons that read, discard, download, sync.
import { computed } from "vue";
import { changeText } from "../../../app/radio-edit.ts";

const props = defineProps<{
  /** "memories", "station list", "settings". */
  what: string;
  readAt?: number;
  changes: number;
  connected: boolean;
  /** No command can be sent right now (not connected, or the radio is busy). */
  locked: boolean;
  /** Why the draft cannot be synced as it is (the first problem), if it cannot. */
  blocked?: string;
  /** The file name the draft downloads as, if it can be a file. */
  filename?: string;
}>();
const emit = defineEmits<{ read: []; sync: []; discard: []; download: [] }>();

const when = computed(() => {
  if (!props.readAt) return "";
  const at = new Date(props.readAt);
  const today = at.toDateString() === new Date().toDateString();
  const time = at.toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit" });
  return today ? time : `${at.toLocaleDateString()} ${time}`;
});
</script>

<template>
  <div class="sync" :class="{ dirty: changes > 0 }">
    <p class="state">
      <template v-if="readAt">
        <span class="count" :class="{ dirty: changes > 0 }">{{
          changes ? changeText(changes) : "In sync"
        }}</span>
        <span class="at">The radio's {{ what }}, as read at {{ when }}.</span>
      </template>
      <span v-else class="at">
        Not read from the radio yet.
        {{ connected ? "Read it to start." : "Connect the radio, then read it." }}
      </span>
    </p>
    <div class="acts">
      <slot />
      <button :disabled="locked" @click="emit('read')">Read from radio</button>
      <button v-if="filename" :disabled="!readAt" @click="emit('download')">
        Download {{ filename }}
      </button>
      <button :disabled="!changes" @click="emit('discard')">Discard changes</button>
      <button
        class="primary"
        :disabled="locked || !readAt || !changes || !!blocked"
        :title="blocked"
        @click="emit('sync')"
      >
        Sync to radio
      </button>
    </div>
    <p v-if="blocked && changes" class="warn blocked">{{ blocked }}</p>
  </div>
</template>

<style scoped>
.sync {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  padding: 8px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
}
.sync.dirty {
  border-color: color-mix(in srgb, var(--ex-possible) 55%, var(--vp-c-divider));
}
.state {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
  flex: 1 1 260px;
  margin: 0;
}
.count {
  padding: 2px 10px;
  border-radius: 999px;
  background: var(--ex-likely-soft);
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
}
.count.dirty {
  background: var(--ex-possible-soft);
}
.at {
  color: var(--vp-c-text-2);
}
.acts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.blocked {
  flex-basis: 100%;
  margin: 0;
}
</style>
