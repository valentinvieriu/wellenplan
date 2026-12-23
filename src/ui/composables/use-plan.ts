// The plan: load the schedule, then score every broadcast and activity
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
import { buildSlots } from "../../domain/schedule.ts";
import { bandFor, buildActivities } from "../../domain/bands.ts";
import { fmFor } from "../../app/fm.ts";
import { loadFmLists, loadManifest, loadSchedules } from "../../app/data.ts";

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

  async function load() {
    loadError.value = "";
    try {
      const m = await loadManifest(withBase);
      manifest.value = m; // source names are known before the schedules arrive
      // FM lists are optional extras: a failed one must not block the schedule.
      void loadFmLists(m, withBase)
        .then((list) => (listedFm.value = list))
        .catch(() => {});
      schedule.value = await loadSchedules(m, withBase);
    } catch (e) {
      loadError.value = e instanceof Error ? e.message : String(e);
    }
  }
  onMounted(load);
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

  return {
    schedule,
    manifest,
    loadError,
    load,
    slots,
    activities,
    computing,
    computeError,
    fm,
    ready,
  };
}
