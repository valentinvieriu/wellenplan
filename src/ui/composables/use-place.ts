// The receiver position: region default, browser geolocation, or manual entry.

import { ref, watch, type Ref } from "vue";
import type { Place } from "../../domain/types.ts";
import type { Store } from "../../app/storage.ts";

export function usePlace(defaultPlace: Place, store: Store, onChange?: () => void) {
  const place = ref<Place>(defaultPlace) as Ref<Place>;
  const geoMsg = ref("");
  const geoBusy = ref(false);
  const placeOpen = ref(false);
  const manual = ref({ lat: "", lon: "", label: "" });

  function restore() {
    const saved = store.get<Place>("place");
    if (saved && Number.isFinite(saved.lat) && Number.isFinite(saved.lon)) place.value = saved;
  }
  function setPlace(p: Place) {
    place.value = p;
    if (p.source !== "default") store.set("place", p);
    onChange?.();
  }
  function resetPlace() {
    setPlace(defaultPlace);
    store.set("place", null);
    placeOpen.value = false;
  }
  function useMyLocation() {
    geoMsg.value = "";
    if (!("geolocation" in navigator)) {
      geoMsg.value = "This browser has no geolocation. Enter coordinates instead.";
      return;
    }
    geoBusy.value = true;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        geoBusy.value = false;
        setPlace({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          label: "My location",
          source: "browser",
        });
        placeOpen.value = false;
      },
      (err) => {
        geoBusy.value = false;
        geoMsg.value =
          err.code === err.PERMISSION_DENIED
            ? "Location permission was denied. Enter coordinates instead."
            : err.code === err.TIMEOUT
              ? "Locating took too long. Try again or enter coordinates."
              : "Your position is not available. Enter coordinates instead.";
      },
      { timeout: 10_000, maximumAge: 600_000 },
    );
  }
  function applyManual() {
    const lat = Number(manual.value.lat);
    const lon = Number(manual.value.lon);
    if (
      manual.value.lat === "" ||
      manual.value.lon === "" ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      Math.abs(lat) > 90 ||
      Math.abs(lon) > 180
    ) {
      geoMsg.value = "Enter a latitude from -90 to 90 and a longitude from -180 to 180.";
      return;
    }
    geoMsg.value = "";
    setPlace({ lat, lon, label: manual.value.label.trim() || "Custom location", source: "manual" });
    placeOpen.value = false;
  }
  /** Prefill the coordinate form from the current place. */
  function prefillManual() {
    manual.value = {
      lat: place.value.lat.toFixed(4),
      lon: place.value.lon.toFixed(4),
      label: place.value.source === "manual" ? place.value.label : "",
    };
  }
  watch(placeOpen, (o) => {
    if (o) prefillManual();
  });

  return {
    place,
    geoMsg,
    geoBusy,
    placeOpen,
    manual,
    prefillManual,
    restore,
    setPlace,
    resetPlace,
    useMyLocation,
    applyManual,
  };
}
