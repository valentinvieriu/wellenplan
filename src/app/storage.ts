// Namespaced localStorage with a one-time migration from the old
// "eibi-explorer:" keys. Every access is wrapped: storage may be blocked.

const LEGACY_PREFIX = "eibi-explorer:";

export interface Store {
  get<T>(key: string): T | undefined;
  set(key: string, value: unknown): void;
}

export function createStore(prefix: string): Store {
  const full = (k: string) => `${prefix}:${k}`;
  try {
    // Copy legacy keys once; leave the old ones in place.
    for (const k of ["place", "list", "ai"]) {
      const old = localStorage.getItem(LEGACY_PREFIX + k);
      if (old !== null && localStorage.getItem(full(k)) === null)
        localStorage.setItem(full(k), old);
    }
  } catch {
    // Storage unavailable: run without persistence.
  }
  return {
    get<T>(key: string): T | undefined {
      try {
        const raw = localStorage.getItem(full(key));
        return raw === null ? undefined : (JSON.parse(raw) as T);
      } catch {
        return undefined;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(full(key), JSON.stringify(value));
      } catch {
        // Ignore quota or privacy-mode errors.
      }
    },
  };
}
