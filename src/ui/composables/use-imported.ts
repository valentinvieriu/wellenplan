// Stations imported from the receiver's own files (scans, memories), kept per
// place: FM ones feed the FM lane, the rest mark matching broadcast rows.

import { computed, ref, type Ref } from "vue";
import type { FmEntry, ImportedStation, Place } from "../../domain/types.ts";
import type { Importer } from "../../ports/index.ts";
import type { Store } from "../../app/storage.ts";

/**
 * Which record of one FM frequency to keep. A name read from RDS beats a scan
 * or a memory without one: a hand-typed memory must not replace what the
 * station itself sent. A record without a name keeps the name already known.
 */
export function mergeFm(old: FmEntry | undefined, next: FmEntry, named: boolean): FmEntry {
  if (!old) return next;
  if (old.verified === "rds" && next.verified !== "rds") return old;
  return named ? next : { ...next, name: old.name };
}

const placeKey = (p: Place) => `${p.lat.toFixed(2)},${p.lon.toFixed(2)}`;

export function useImported(store: Store, place: Ref<Place>) {
  const fmAll = ref<Record<string, FmEntry[]>>({});
  const otherAll = ref<Record<string, ImportedStation[]>>({});

  function restore() {
    fmAll.value = store.get<Record<string, FmEntry[]>>("imported") ?? {};
    otherAll.value = store.get<Record<string, ImportedStation[]>>("importedOther") ?? {};
  }
  const measuredFm = computed<readonly FmEntry[]>(() => fmAll.value[placeKey(place.value)] ?? []);
  const measuredOther = computed<readonly ImportedStation[]>(
    () => otherAll.value[placeKey(place.value)] ?? [],
  );

  function importStations(importer: Pick<Importer, "label">, stations: readonly ImportedStation[]) {
    const key = placeKey(place.value);
    const source = `${importer.label} ${new Date().toISOString().slice(0, 10)}`;
    const fm = new Map((fmAll.value[key] ?? []).map((e) => [e.mhz.toFixed(1), e]));
    const other = new Map(
      (otherAll.value[key] ?? []).map((s) => [`${s.mode}${Math.round(s.khz)}`, s]),
    );
    for (const s of stations) {
      if (s.mode === "FM") {
        const mhz = Math.round(s.khz / 100) / 10;
        const entry: FmEntry = {
          mhz,
          name: s.label ?? `Scan ${mhz.toFixed(1)}`,
          verified: s.pi ? "rds" : "scan",
          source,
          // Where the radio was: a scan does not know where the mast is.
          heardAt: { lat: place.value.lat, lon: place.value.lon, label: place.value.label },
        };
        const id = mhz.toFixed(1);
        fm.set(id, mergeFm(fm.get(id), entry, !!s.label));
      } else other.set(`${s.mode}${Math.round(s.khz)}`, s);
    }
    fmAll.value = { ...fmAll.value, [key]: [...fm.values()] };
    otherAll.value = { ...otherAll.value, [key]: [...other.values()] };
    store.set("imported", fmAll.value);
    store.set("importedOther", otherAll.value);
  }
  function clearImported() {
    const key = placeKey(place.value);
    const { [key]: _f, ...fm } = fmAll.value;
    const { [key]: _o, ...other } = otherAll.value;
    fmAll.value = fm;
    otherAll.value = other;
    store.set("imported", fm);
    store.set("importedOther", other);
  }

  return { restore, measuredFm, measuredOther, importStations, clearImported };
}
