// The evening plan: load the schedule, then score every broadcast and activity
// in the window for the place and conditions (debounced).

import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch, type Ref } from "vue";
import { withBase } from "vitepress";
import type {
  Activity,
  Conditions,
  EibiDataset,
  FmEntry,
  Place,
  Slot,
  Window,
} from "../../domain/types.ts";
import type { WellenplanConfig } from "../../ports/index.ts";
import { buildSlots, loadDataset } from "../../domain/schedule.ts";
import { predict } from "../../domain/propagation.ts";
import { buildActivities } from "../../domain/bands.ts";
import { fmFor } from "../../app/fm.ts";

export function usePlan(
  place: Ref<Place>,
  win: Ref<Window>,
  conditions: Ref<Conditions>,
  config: WellenplanConfig,
  measuredFm: Ref<readonly FmEntry[]>,
) {
  const dataset = shallowRef<EibiDataset>();
  const loadError = ref("");
  const slots = shallowRef<readonly Slot[]>([]);
  const activities = shallowRef<readonly Activity[]>([]);
  const computing = ref(false);
  const computeError = ref("");
  let timer: ReturnType<typeof setTimeout> | undefined;

  onMounted(async () => {
    try {
      dataset.value = await loadDataset(withBase("/data/eibi.json"));
    } catch (e) {
      loadError.value = e instanceof Error ? e.message : String(e);
    }
  });
  onBeforeUnmount(() => clearTimeout(timer));

  const winKey = computed(() => `${win.value.from.getTime()}-${win.value.to.getTime()}`);
  watch([dataset, place, winKey, conditions], () => {
    if (!dataset.value) return;
    clearTimeout(timer);
    computing.value = true;
    timer = setTimeout(() => {
      try {
        computeError.value = "";
        slots.value = buildSlots(dataset.value!, place.value, win.value, conditions.value, predict);
        activities.value = buildActivities(
          config.region.activities,
          place.value,
          win.value,
          conditions.value,
        );
      } catch (e) {
        computeError.value = e instanceof Error ? e.message : String(e);
      }
      computing.value = false;
    }, 180);
  });

  const fm = computed(() => fmFor(config.region, place.value, measuredFm.value));
  const ready = computed(() => !!dataset.value);

  return { dataset, loadError, slots, activities, computing, computeError, fm, ready };
}
