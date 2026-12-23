<script setup lang="ts">
// Where the listener is: the browser's position, coordinates, or the default.
import type { Place } from "../../domain/types.ts";
import { placeName } from "../helpers.ts";

defineProps<{ place: Place; defaultPlace: Place; busy: boolean; message: string }>();
const manual = defineModel<{ lat: string; lon: string; label: string }>("manual", {
  required: true,
});
const emit = defineEmits<{ locate: []; apply: []; reset: [] }>();
</script>

<template>
  <div class="pf">
    <p>
      <b>{{ placeName(place.label) }}</b>&ensp;<span class="pl-muted"
        >{{ place.lat.toFixed(2) }}°, {{ place.lon.toFixed(2) }}°</span
      >
    </p>
    <div class="acts">
      <button type="button" class="pl-btn" :disabled="busy" @click="emit('locate')">
        {{ busy ? "Locating…" : "Use my location" }}
      </button>
      <button v-if="place.source !== 'default'" type="button" class="pl-btn" @click="emit('reset')">
        Back to {{ placeName(defaultPlace.label) }}
      </button>
    </div>
    <form @submit.prevent="emit('apply')">
      <label
        >Latitude
        <input v-model="manual.lat" class="pl-input" inputmode="decimal" placeholder="48.1372"
      /></label>
      <label
        >Longitude
        <input v-model="manual.lon" class="pl-input" inputmode="decimal" placeholder="11.5755"
      /></label>
      <label
        >Name
        <input v-model="manual.label" class="pl-input" placeholder="Home" />
      </label>
      <button type="submit" class="pl-btn">Set</button>
    </form>
    <p v-if="message" class="pl-error" role="alert">{{ message }}</p>
  </div>
</template>

<style scoped>
.pf {
  display: grid;
  gap: 10px;
}
.acts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
form {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr auto;
  align-items: end;
  gap: 8px;
}
label {
  display: grid;
  gap: 2px;
  min-width: 0;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
</style>
