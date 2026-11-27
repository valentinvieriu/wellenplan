// Live conditions for the current place and window, refetched (debounced) on change.

import { computed, onBeforeUnmount, ref, shallowRef, watch, type Ref } from "vue";
import type { Conditions, Place, Window } from "../../domain/types.ts";
import type { WellenplanConfig } from "../../ports/index.ts";
import { fetchConditions, conditionNotes } from "../../app/conditions.ts";
import { sunTimes } from "../../domain/sun.ts";
import { fmtLocal } from "../helpers.ts";

export function useConditions(place: Ref<Place>, win: Ref<Window>, live: WellenplanConfig["live"]) {
  const conditions = shallowRef<Conditions>({ fetched: "", errors: [] });
  const condLoading = ref(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let ctl: AbortController | undefined;

  const winKey = computed(() => `${win.value.from.getTime()}-${win.value.to.getTime()}`);
  watch(
    [place, winKey],
    () => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        ctl?.abort();
        const mine = (ctl = new AbortController());
        condLoading.value = true;
        const c = await fetchConditions(place.value, win.value, live, mine.signal);
        if (mine === ctl) {
          conditions.value = c;
          condLoading.value = false;
        }
      }, 400);
    },
    { immediate: true },
  );
  onBeforeUnmount(() => {
    clearTimeout(timer);
    ctl?.abort();
  });

  const condNotes = computed(() => {
    try {
      return conditionNotes(conditions.value, win.value);
    } catch {
      return [];
    }
  });
  const sunParts = computed(() => {
    const from = win.value.from.getTime();
    const find = (k: "sunset" | "dusk" | "sunrise" | "dawn", after: number) => {
      let best: Date | undefined;
      for (let d = -1; d <= 2; d++) {
        const t = sunTimes(place.value.lat, place.value.lon, new Date(from + d * 86400_000))[k];
        if (t && t.getTime() >= after && (!best || t < best)) best = t;
      }
      return best;
    };
    const sunset = find("sunset", from - 6 * 3600_000);
    const dusk = find("dusk", from - 6 * 3600_000);
    const dawn = find("dawn", (dusk ?? sunset)?.getTime() ?? from);
    return { sunset, dusk, dawn };
  });
  const sunText = computed(() => {
    const { sunset, dusk, dawn } = sunParts.value;
    const f = (d?: Date) => (d ? fmtLocal(d) : "none");
    return `Sunset ${f(sunset)}, dusk ${f(dusk)}, dawn ${f(dawn)} local`;
  });
  const sunShort = computed(() => {
    const { sunset } = sunParts.value;
    return sunset ? `Sunset ${fmtLocal(sunset)}` : "";
  });

  return { conditions, condLoading, condNotes, sunText, sunShort };
}
