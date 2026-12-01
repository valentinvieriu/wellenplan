// Station lookup for the Radio page: loads the schedules and FM lists once and
// answers "what do we know about this frequency?" (see src/app/station-info.ts).

import { computed, onBeforeUnmount, ref, shallowRef, type Ref } from "vue";
import { withBase } from "vitepress";
import type { FmEntry, ListItem, Mode, Place, RuntimeSchedule } from "../../domain/types.ts";
import type { WellenplanConfig } from "../../ports/index.ts";
import { fmFor } from "../../app/fm.ts";
import { loadFmLists, loadManifest, loadSchedules } from "../../app/data.ts";
import { stationInfoLookup, type StationInfo } from "../../app/station-info.ts";

export function useStationInfo(options: {
  config: WellenplanConfig;
  place: Ref<Place>;
  favourites: Ref<readonly ListItem[]>;
  measuredFm: Ref<readonly FmEntry[]>;
}) {
  const { config, place, favourites, measuredFm } = options;
  const schedule = shallowRef<RuntimeSchedule>();
  const listedFm = shallowRef<readonly FmEntry[]>([]);
  const ready = ref(false);
  const error = ref("");
  const now = ref(new Date());
  let loading: Promise<void> | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;

  if (typeof window !== "undefined") {
    timer = setInterval(() => (now.value = new Date()), 60_000);
  }
  onBeforeUnmount(() => clearInterval(timer));

  function load(): Promise<void> {
    loading ??= (async () => {
      try {
        const m = await loadManifest(withBase);
        // FM lists are optional extras: a failed one must not block the schedule.
        const fmDone = loadFmLists(m, withBase)
          .then((list) => (listedFm.value = list))
          .catch(() => {});
        schedule.value = await loadSchedules(m, withBase);
        await fmDone;
        ready.value = true;
      } catch (e) {
        error.value = e instanceof Error ? e.message : String(e);
      }
    })();
    return loading;
  }

  const fm = computed(() => fmFor(config.region, place.value, measuredFm.value, listedFm.value));
  const info = computed<(at: { khz: number; mode: Mode }, now: Date) => StationInfo>(() =>
    stationInfoLookup({
      schedule: schedule.value,
      fm: fm.value,
      favourites: favourites.value,
      presets: config.receiver.presets,
    }),
  );

  return { load, ready, error, info, now };
}
