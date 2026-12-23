// Live conditions for the current place and window, refetched (debounced) on change.

import { computed, onBeforeUnmount, ref, shallowRef, watch, type Ref } from "vue";
import type { Conditions, Place, Window } from "../../domain/types.ts";
import type { WellenplanConfig } from "../../ports/index.ts";
import { fetchConditions } from "../../app/conditions.ts";

export function useConditions(place: Ref<Place>, win: Ref<Window>, live: WellenplanConfig["live"]) {
  const conditions = shallowRef<Conditions>({ fetched: "", errors: [] });
  const condLoading = ref(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let ctl: AbortController | undefined;

  const winKey = computed(() => `${win.value.from.getTime()}-${win.value.to.getTime()}`);
  async function refresh() {
    ctl?.abort();
    const mine = (ctl = new AbortController());
    condLoading.value = true;
    const c = await fetchConditions(place.value, win.value, live, mine.signal);
    if (!mine.signal.aborted) {
      conditions.value = c;
      condLoading.value = false;
    }
  }
  watch(
    [place, winKey],
    ([current], [previous]) => {
      clearTimeout(timer);
      ctl?.abort();
      condLoading.value = true;
      // Do not attribute a previous location's storms to the new one.
      if (current !== previous && conditions.value.weather)
        conditions.value = { ...conditions.value, weather: undefined };
      timer = setTimeout(() => void refresh(), 400);
    },
    { immediate: true },
  );
  onBeforeUnmount(() => {
    clearTimeout(timer);
    ctl?.abort();
  });

  return { conditions, condLoading, refresh };
}
