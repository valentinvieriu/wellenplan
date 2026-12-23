<script setup lang="ts">
// Facts and links for the path shared by the map and globe.
import { computed } from "vue";
import type { Place, RuntimeSchedule, Slot } from "../../domain/types.ts";
import type { RegionConfig } from "../../ports/index.ts";
import { beamText } from "../../domain/beam.ts";
import { distanceKm, gridSquare } from "../../domain/geo.ts";
import { powerText } from "../../domain/schedule.ts";
import { compass } from "../helpers.ts";
import { useSignalMap } from "../composables/use-signal-map.ts";
import SignalGlobe from "./signal-globe.vue";
import PathActions from "./path-actions.vue";
const props = defineProps<{
  slot: Slot;
  schedule: RuntimeSchedule;
  place: Place;
  webReceivers?: RegionConfig["webReceivers"];
}>();
const { signal, compact, open } = useSignalMap();
const b = computed(() => signal.value?.station.sample?.broadcast ?? props.slot.broadcast);
const site = computed(() => signal.value?.tx);
const aim = computed(() => signal.value?.aim);
const power = computed(() => powerText(b.value, props.schedule));
const strength = computed(() => {
  const kw = b.value.powerKw;
  if (kw === undefined) return "The forecast assumes a small transmitter.";
  if (b.value.powerFromSite) return "Estimated from the lowest power registered near this site.";
  return kw >= 100 ? "A strong transmitter." : kw >= 20 ? "Medium strength." : "A small station.";
});

const mapUrl = computed(() => {
  const s = site.value;
  return s
    ? `https://www.openstreetmap.org/?mlat=${s.lat}&mlon=${s.lon}#map=6/${s.lat}/${s.lon}`
    : undefined;
});
/** Public receivers, tuned to this station. */
const nearby = computed(() =>
  (props.webReceivers ?? []).map((r) => ({
    label: r.label,
    href: r.url(b.value.khz),
    km: Math.round(distanceKm(props.place.lat, props.place.lon, r.lat, r.lon)),
  })),
);
/** KC2G reads both ends from the link and draws the usable frequencies of the next 24 hours. */
const windowUrl = computed(() =>
  site.value && b.value.khz >= 1710
    ? `https://prop.kc2g.com/ptp/#from_grid=${gridSquare(site.value)}&to_grid=${gridSquare(props.place)}&path=short`
    : undefined,
);
</script>

<template>
  <section class="tp">
    <h3>Transmitter</h3>
    <template v-if="signal">
      <SignalGlobe v-if="!compact" :signal="signal" />
      <p v-if="signal.outcome && !compact" class="outcome">
        <strong>{{ signal.outcome.label }}</strong> {{ signal.outcome.why }}
      </p>
      <div v-if="!open" class="actions"><PathActions /></div>
      <dl>
        <dt>Where</dt>
        <dd>
          {{ signal.where }} of you
          <small>
            {{ signal.station.site }}
            <a :href="mapUrl" target="_blank" rel="noopener">OpenStreetMap ↗</a>
          </small>
          <small v-if="signal.station.rough">
            The schedule does not name the site: this is a best guess.
          </small>
        </dd>
        <template v-if="power && signal.station.onAir">
          <dt>Power</dt>
          <dd>
            {{ power === "power not registered" ? "not registered" : power }}
            <small>{{ strength }}</small>
          </dd>
        </template>
        <template v-if="aim">
          <dt>Beam</dt>
          <dd v-if="aim.beam === 'all'">all directions</dd>
          <dd v-else>
            {{ aim.beam }}° {{ compass(aim.beam) }}
            <small>{{ beamText(aim) }}</small>
          </dd>
        </template>
        <dt>Way</dt>
        <dd>
          {{ signal.wayText }}
          <small>{{ signal.sunText }}</small>
        </dd>
        <template v-if="windowUrl || nearby.length">
          <dt>Check</dt>
          <dd class="links">
            <a v-if="windowUrl" :href="windowUrl" target="_blank" rel="noopener noreferrer">
              Usable frequencies on this path
            </a>
            <a
              v-for="r in nearby"
              :key="r.href"
              :href="r.href"
              target="_blank"
              rel="noopener noreferrer"
            >
              Listen in {{ r.label }}, {{ r.km }} km
            </a>
          </dd>
        </template>
      </dl>
    </template>
    <p v-else class="pl-note">
      The schedule does not say where this transmitter is, so its distance and direction are not
      known.
    </p>
  </section>
</template>

<style scoped>
.tp {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
h3 {
  font-size: 13px;
  font-weight: 600;
}

.outcome {
  padding: 7px 10px;
  background: var(--soft);
  border-left: 3px solid var(--ex-unlikely);
  border-radius: 4px;
}
.outcome strong {
  display: block;
  font-weight: 600;
}
.actions {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.links a {
  display: block;
  margin: 0;
}
dl {
  display: grid;
  grid-template-columns: 54px 1fr;
  gap: 5px 10px;
  margin: 0;
}
dt {
  color: var(--vp-c-text-2);
}
dd {
  margin: 0;
}
small {
  display: block;
  font-size: 12px;
  color: var(--vp-c-text-2);
}
a {
  margin-left: 6px;
  color: var(--vp-c-brand-1);
}
a:hover {
  text-decoration: underline;
}
</style>
