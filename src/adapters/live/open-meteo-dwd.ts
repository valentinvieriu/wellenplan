// Hourly weather from Open-Meteo using the DWD ICON model (Germany's weather
// service; high resolution over Central Europe). Sends CORS headers.
// Alternative for Germany: Bright Sky (api.brightsky.dev, DWD open data).

import type { WeatherPort } from "../../ports/index.ts";
import type { WeatherHour } from "../../domain/types.ts";
import { getJson } from "./http.ts";

interface OpenMeteoHourly {
  hourly?: {
    time: string[];
    weather_code?: (number | null)[];
    cape?: (number | null)[];
    lightning_potential?: (number | null)[];
    precipitation?: (number | null)[];
    temperature_2m?: (number | null)[];
  };
}

export function parseOpenMeteo(j: unknown): WeatherHour[] {
  const h = (j as OpenMeteoHourly)?.hourly;
  if (!h?.time) throw new Error("no data");
  return h.time.flatMap((t, i) => {
    const code = h.weather_code?.[i];
    const cape = h.cape?.[i] ?? undefined;
    const lightningPotential = h.lightning_potential?.[i] ?? undefined;
    // Outside the model's coverage the API can return a time with all values null.
    if (code == null && cape === undefined && lightningPotential === undefined) return [];
    return [
      {
        time: t.endsWith("Z") ? t : `${t}:00Z`,
        code: code ?? 0,
        cape,
        lightningPotential,
        precipitationMm: h.precipitation?.[i] ?? undefined,
        temperatureC: h.temperature_2m?.[i] ?? undefined,
      },
    ];
  });
}

/** model: "dwd-icon" (default, Central Europe) or "forecast" (Open-Meteo's best-match, worldwide). */
export function openMeteo(opts: { model?: "dwd-icon" | "forecast" } = {}): WeatherPort {
  const model = opts.model ?? "dwd-icon";
  const vars =
    model === "dwd-icon"
      ? "weather_code,cape,lightning_potential,precipitation,temperature_2m"
      : "weather_code,cape,precipitation,temperature_2m";
  return {
    id: `open-meteo-${model}`,
    meta: {
      name: model === "dwd-icon" ? "Open-Meteo, DWD ICON model" : "Open-Meteo",
      url: "https://open-meteo.com/",
      licence: "CC BY 4.0",
      attribution: "Weather data by Open-Meteo.com" + (model === "dwd-icon" ? " (DWD ICON)" : ""),
    },
    async hourly(place, window, signal) {
      const day = (d: Date) => d.toISOString().slice(0, 10);
      const url =
        `https://api.open-meteo.com/v1/${model}` +
        `?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}` +
        `&hourly=${vars}&timezone=UTC` +
        `&start_date=${day(window.from)}&end_date=${day(window.to)}`;
      return parseOpenMeteo(await getJson(url, signal));
    },
  };
}
