// The evening plan: load the schedule, then score every broadcast and activity
// in the window for the place and conditions (debounced).

import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch, type Ref } from "vue";
import { withBase } from "vitepress";
import type {
  Activity,
  Conditions,
  FmEntry,
  Place,
  RuntimeSchedule,
  Slot,
  Window,
} from "../../domain/types.ts";
import type { DataManifest, WellenplanConfig } from "../../ports/index.ts";
import { buildSlots, loadSchedule, mergeSchedules } from "../../domain/schedule.ts";
import { bandFor, buildActivities } from "../../domain/bands.ts";
import { fmFor } from "../../app/fm.ts";

export function usePlan(
  place: Ref<Place>,
  win: Ref<Window>,
  conditions: Ref<Conditions>,
  config: WellenplanConfig,
  measuredFm: Ref<readonly FmEntry[]>,
) {
  const schedule = shallowRef<RuntimeSchedule>();
  const manifest = shallowRef<DataManifest>();
  const listedFm = shallowRef<readonly FmEntry[]>([]);
  const loadError = ref("");
  const slots = shallowRef<readonly Slot[]>([]);
  const activities = shallowRef<readonly Activity[]>([]);
  const computing = ref(false);
  const computeError = ref("");
  let timer: ReturnType<typeof setTimeout> | undefined;

  onMounted(async () => {
    try {
      const res = await fetch(withBase("/data/manifest.json"));
      if (!res.ok) throw new Error(`Could not load the data manifest (${res.status})`);
      const m = (await res.json()) as DataManifest;
      manifest.value = m; // source names are known before the schedules arrive
      const isStations = (k?: string) => k === "stations";
      // FM lists are optional extras: a failed one must not block the schedule.
      void Promise.all(
        m.sources
          .filter((src) => isStations(src.kind))
          .map(async (src) => {
            const r = await fetch(withBase(`/data/${src.file}`));
            return r.ok ? ((await r.json()) as FmEntry[]) : [];
          }),
      )
        .then((lists) => (listedFm.value = lists.flat()))
        .catch(() => {});
      const loaded = await Promise.all(
        m.sources
          .filter((src) => !isStations(src.kind))
          .map((src) => loadSchedule(withBase(`/data/${src.file}`))),
      );
      if (!loaded.length) throw new Error("No schedule sources in the data manifest");
      schedule.value = mergeSchedules(loaded);
    } catch (e) {
      loadError.value = e instanceof Error ? e.message : String(e);
    }
  });
  onBeforeUnmount(() => clearTimeout(timer));

  const winKey = computed(() => `${win.value.from.getTime()}-${win.value.to.getTime()}`);
  // Each recompute asks the ionosphere adapter to prepare (async), then scores
  // every broadcast synchronously. A newer recompute makes an older one stale.
  let run = 0;
  watch([schedule, place, winKey, conditions], () => {
    if (!schedule.value) return;
    clearTimeout(timer);
    computing.value = true;
    const mine = ++run;
    timer = setTimeout(async () => {
      try {
        const predictor = await config.live.ionosphere.prepare({
          place: place.value,
          window: win.value,
          conditions: conditions.value,
        });
        if (mine !== run) return;
        computeError.value = "";
        slots.value = buildSlots(schedule.value!, place.value, win.value, predictor, bandFor);
        activities.value = buildActivities(
          config.region.activities,
          place.value,
          win.value,
          conditions.value,
        );
      } catch (e) {
        if (mine === run) computeError.value = e instanceof Error ? e.message : String(e);
      }
      if (mine === run) computing.value = false;
    }, 180);
  });

  const fm = computed(() => fmFor(config.region, place.value, measuredFm.value, listedFm.value));
  const ready = computed(() => !!schedule.value);

  return { schedule, manifest, loadError, slots, activities, computing, computeError, fm, ready };
}
