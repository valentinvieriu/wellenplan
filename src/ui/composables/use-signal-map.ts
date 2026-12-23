// One session for the Planner, shared by its map and the transmitter panel.
// Only the two small trace markers subscribe to the animation clock.
import {
  computed,
  inject,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  shallowReactive,
  watch,
  type InjectionKey,
  type Ref,
} from "vue";
import type { FmStation, Place, RuntimeSchedule, Slot } from "../../domain/types.ts";
import type { Selection } from "../helpers.ts";
import type { MapView } from "../map.ts";
import { onChannel, signalFor, stationAt } from "../signal-path.ts";

type View = "map" | "list" | "timeline";

export function provideSignalMap(options: {
  selection: Ref<Selection | undefined>;
  schedule: Ref<RuntimeSchedule | undefined>;
  place: Ref<Place>;
  at: Ref<Date>;
  view: Ref<View>;
  byKhz: Ref<ReadonlyMap<number, readonly Slot[]>>;
  fm: Ref<readonly FmStation[]>;
  band: Ref<string>;
}) {
  const { selection, schedule, place, at, view } = options;
  const station = computed(() => {
    const sel = selection.value;
    if (!schedule.value || (sel?.kind !== "slot" && sel?.kind !== "fm")) return undefined;
    return stationAt(sel, schedule.value, at.value);
  });
  const signal = computed(() => station.value && signalFor(station.value, place.value, at.value));
  const channel = computed(() => {
    const s = station.value;
    return s && schedule.value
      ? onChannel(
          s,
          options.byKhz.value.get(s.khz) ?? [],
          options.fm.value,
          schedule.value,
          at.value,
        )
      : [];
  });

  // Preserve the listener's camera through view switches. Focus and comparison
  // have their own cameras so zooming there cannot overwrite the band view.
  const focused = ref(false);
  const comparing = ref(false);
  const mode = computed<"focus" | "compare" | "band">(() =>
    focused.value ? "focus" : comparing.value ? "compare" : "band",
  );
  const cameras = shallowReactive<Partial<Record<typeof mode.value, MapView>>>({});
  const open = computed(() => view.value === "map");
  const narrow = ref(false);
  const compact = computed(() => open.value && narrow.value);
  let media: MediaQueryList | undefined;
  const resize = () => {
    narrow.value = !!media?.matches;
  };
  onMounted(() => {
    media = matchMedia("(max-width: 1000px)");
    resize();
    media.addEventListener("change", resize);
  });
  onBeforeUnmount(() => media?.removeEventListener("change", resize));
  function focus() {
    if (!signal.value) return;
    view.value = "map";
    cameras.focus = undefined;
    focused.value = true;
  }
  function compare() {
    focused.value = false;
    cameras.compare = undefined;
    comparing.value = !comparing.value;
  }
  function back() {
    if (focused.value) focused.value = false;
    else comparing.value = false;
  }
  watch([place, options.band], () => {
    focused.value = comparing.value = false;
    cameras.band = undefined;
  });
  watch(
    () => station.value?.khz,
    () => {
      comparing.value = false;
      focused.value = false;
    },
  );
  watch(
    () => station.value?.key,
    () => {
      cameras.focus = undefined;
      if (!signal.value) focused.value = false;
    },
  );

  const progress = ref<number>();
  const playing = computed(() => progress.value !== undefined);
  const reduced = ref(false);
  let frame = 0;
  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    progress.value = undefined;
  }
  function trace() {
    if (playing.value) return stop();
    const s = signal.value;
    if (!s?.track.length) return;
    reduced.value = matchMedia("(prefers-reduced-motion: reduce)").matches;
    progress.value = 0;
    // Reduced motion displays all the waypoints together, until dismissed.
    if (reduced.value) return;
    const duration = 1800 + 600 * s.hops;
    const start = performance.now();
    function advance(now: number) {
      if (now - start >= duration + 350) return stop();
      progress.value = Math.max(0, Math.min(1, (now - start) / duration));
      frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
  }
  watch([signal, view, mode], stop);
  onBeforeUnmount(stop);

  const state = {
    station,
    signal,
    channel,
    open,
    compact,
    mode,
    cameras,
    focused,
    comparing,
    focus,
    compare,
    back,
    trace,
    playing,
    progress,
    reduced,
    stop,
  };
  provide(key, state);
  return state;
}
const key: InjectionKey<ReturnType<typeof provideSignalMap>> = Symbol("signal-map");
export const useSignalMap = () => inject(key)!;
