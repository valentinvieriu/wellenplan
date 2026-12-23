// Live conditions for the current place and window, refetched (debounced) on change,
// and the sun events ahead of the selected time.

import { computed, onBeforeUnmount, ref, shallowRef, watch, type Ref } from "vue";
import type { Conditions, Place, Window } from "../../domain/types.ts";
import type { WellenplanConfig } from "../../ports/index.ts";
import { fetchConditions, conditionNotes } from "../../app/conditions.ts";
import { sunTimes } from "../../domain/sun.ts";
import { fmtLocal } from "../helpers.ts";

export function useConditions(
  place: Ref<Place>,
  win: Ref<Window>,
  at: Ref<Date>,
  live: WellenplanConfig["live"],
) {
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
    if (mine === ctl) {
      conditions.value = c;
      condLoading.value = false;
    }
  }
  watch(
    [place, winKey],
    () => {
      clearTimeout(timer);
      timer = setTimeout(() => void refresh(), 400);
    },
    { immediate: true },
  );
  onBeforeUnmount(() => {
    clearTimeout(timer);
    ctl?.abort();
  });

  const condNotes = computed(() => {
    try {
      return conditionNotes(conditions.value, win.value, fmtLocal);
    } catch {
      return [];
    }
  });
  // The sun events in the 24 h after the selected time, in order.
  const SUN_LABEL = { dawn: "Dawn", sunrise: "Sunrise", sunset: "Sunset", dusk: "Dusk" } as const;
  const sunEvents = computed(() => {
    const t0 = at.value.getTime();
    const out: { kind: keyof typeof SUN_LABEL; t: Date }[] = [];
    for (let d = -1; d <= 1; d++) {
      const s = sunTimes(place.value.lat, place.value.lon, new Date(t0 + d * 86400_000));
      for (const kind of ["dawn", "sunrise", "sunset", "dusk"] as const) {
        const t = s[kind];
        if (t && t.getTime() >= t0 && t.getTime() < t0 + 86400_000) out.push({ kind, t });
      }
    }
    return out.sort((a, b) => a.t.getTime() - b.t.getTime());
  });
  const sunText = computed(() => {
    const ev = sunEvents.value;
    if (!ev.length) return "No sunrise or sunset in the next 24 hours.";
    const first = ev.map(
      (e, i) => `${i ? SUN_LABEL[e.kind].toLowerCase() : SUN_LABEL[e.kind]} ${fmtLocal(e.t)}`,
    );
    return `Next: ${first.join(", ")} local`;
  });
  /** "Dark until 08:02" or "Daylight until 16:25". */
  const lightText = computed(() => {
    const turn = sunEvents.value.find((x) => x.kind === "sunrise" || x.kind === "sunset");
    return turn ? `${turn.kind === "sunrise" ? "Dark" : "Daylight"} until ${fmtLocal(turn.t)}` : "";
  });

  return { conditions, condLoading, condNotes, sunText, lightText, refresh };
}
