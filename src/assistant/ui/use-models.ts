// The model list of a provider, loading by itself.

import { onBeforeUnmount, ref, shallowRef } from "vue";
import type { LlmModel } from "../../ports/index.ts";
import { type AiSettings, canConnect, fetchCatalog, type Problem } from "../settings.ts";

/** "idle": nothing to ask yet (no provider, no key). */
export type ListState = "idle" | "busy" | "ok" | "fail";

export function useModels() {
  const models = shallowRef<readonly LlmModel[]>([]);
  const state = ref<ListState>("idle");
  const problem = ref<Problem>();
  let controller: AbortController | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** The connection the list belongs to. */
  let loadedFor = "";
  const keyOf = (s: AiSettings) => [s.kind, s.baseURL, s.apiKey].join("\n");

  function stop() {
    clearTimeout(timer);
    controller?.abort();
    controller = undefined;
  }
  function clear() {
    stop();
    models.value = [];
    state.value = "idle";
    problem.value = undefined;
    loadedFor = "";
  }
  /** Loads the list now. The old one stays visible until the new one is there, if it is the same server. */
  async function load(s: AiSettings) {
    if (loadedFor !== keyOf(s)) clear();
    stop();
    if (!canConnect(s)) return;
    const mine = new AbortController();
    controller = mine;
    state.value = "busy";
    const r = await fetchCatalog(s, mine.signal);
    if (mine.signal.aborted) return;
    models.value = r.models;
    problem.value = r.error;
    state.value = r.error ? "fail" : "ok";
    loadedFor = keyOf(s);
  }
  /** Loads the list when nothing changed for a moment. */
  function loadSoon(s: AiSettings, ms = 700) {
    clear();
    timer = setTimeout(() => void load(s), ms);
  }
  /** Loads the list unless it is already there for this connection. */
  function ensure(s: AiSettings) {
    if (loadedFor !== keyOf(s) || state.value === "fail") void load(s);
  }
  /** Takes over a list somebody else loaded. */
  function set(s: AiSettings, list: readonly LlmModel[]) {
    stop();
    models.value = list;
    problem.value = undefined;
    state.value = "ok";
    loadedFor = keyOf(s);
  }

  onBeforeUnmount(stop);
  return { models, state, problem, load, loadSoon, ensure, set, clear };
}
