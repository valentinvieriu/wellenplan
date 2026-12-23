<script setup lang="ts">
import { useSignalMap } from "../composables/use-signal-map.ts";
const { open, focus, focused, comparing, back, trace, playing, reduced, signal } = useSignalMap();
</script>
<template>
  <button type="button" class="pl-btn" @click="open && focused ? back() : focus()">
    <svg
      viewBox="0 0 16 16"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      aria-hidden="true"
    >
      <path v-if="open && focused" d="M7 3 2 8l5 5M2 8h12" />
      <template v-else>
        <path d="M2 6V2h4m4 0h4v4m0 4v4h-4m-4 0H2v-4" />
        <circle cx="8" cy="8" r="2.5" />
      </template>
    </svg>
    {{
      !open
        ? "Show on map"
        : !focused
          ? "Focus path"
          : comparing
            ? "Back to comparison"
            : "Back to map"
    }}
  </button>
  <button
    v-if="signal?.track.length && (open || signal.way !== 'direct')"
    type="button"
    class="pl-btn primary"
    @click="trace"
  >
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor">
      <path :d="playing ? 'M3 3h10v10H3z' : 'M3 1l11 7-11 7z'" />
    </svg>
    {{ playing ? (reduced ? "Hide trace" : "Stop trace") : "Trace signal" }}
  </button>
</template>
