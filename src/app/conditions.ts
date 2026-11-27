// Live conditions: solar flux, Kp and local weather. Every source may fail;
// failures become strings in `errors`, never exceptions.

import type { Conditions, Window, WeatherHour, Place } from "../domain/types.ts";

import type { SpaceWeatherPort, WeatherPort } from "../ports/index.ts";
import { errorText } from "../adapters/live/http.ts";

/**
 * Live conditions for a place and window, from the configured ports. Each port
 * may fail; failures become strings in `errors`, never exceptions. Both the
 * planner and the assistant use this one path.
 */
export async function fetchConditions(
  place: Place,
  window: Window,
  live: { weather: WeatherPort; spaceWeather: SpaceWeatherPort },
  signal?: AbortSignal,
): Promise<Conditions> {
  const errors: string[] = [];
  type Space = { sfi?: number; kp?: number };
  const [space, weather]: [Space, WeatherHour[] | undefined] = await Promise.all([
    live.spaceWeather.current(signal).catch((e: unknown) => {
      errors.push(`Space weather (${live.spaceWeather.meta.name}): ${errorText(e)}`);
      return {};
    }),
    live.weather.hourly(place, window, signal).catch((e: unknown): WeatherHour[] | undefined => {
      errors.push(`Weather (${live.weather.meta.name}): ${errorText(e)}`);
      return undefined;
    }),
  ]);
  return { sfi: space.sfi, kp: space.kp, weather, fetched: new Date().toISOString(), errors };
}

const hhmm = (ms: number) => new Date(ms).toISOString().slice(11, 16);

/** Group the hours matching `pred` into "21:00–23:00" style ranges (UTC). */
function ranges(
  hours: readonly WeatherHour[],
  window: Window,
  pred: (w: WeatherHour) => boolean,
): string[] {
  const from = window.from.getTime();
  const to = window.to.getTime();
  const hit = hours
    .map((w) => ({ t: Date.parse(w.time), w }))
    .filter(({ t, w }) => t >= from - 1800000 && t <= to + 1800000 && pred(w))
    .map(({ t }) => t)
    .sort((a, b) => a - b);
  const out: string[] = [];
  let start = 0;
  for (let i = 0; i < hit.length; i++) {
    if (i === hit.length - 1 || hit[i + 1] - hit[i] > 3600000) {
      out.push(`${hhmm(hit[start])}–${hhmm(hit[i] + 3600000)}`);
      start = i + 1;
    }
  }
  return out;
}

/** Short human lines for the UI header and the assistant. */
export function summarizeConditions(c: Conditions, window: Window): string[] {
  const lines: string[] = [];
  if (c.sfi !== undefined) {
    const s = c.sfi;
    const word =
      s < 70
        ? "very poor: upper bands mostly closed"
        : s < 90
          ? "average conditions"
          : s < 130
            ? "good conditions"
            : "excellent: high bands open";
    lines.push(`Solar flux ${Math.round(s)}: ${word}`);
  }
  if (c.kp !== undefined) {
    const k = c.kp;
    const word = k < 3 ? "quiet" : k < 4 ? "unsettled" : k < 5 ? "active" : "geomagnetic storm";
    lines.push(`Kp ${k}: ${word}`);
  }
  if (c.weather?.length) {
    const storm = ranges(c.weather, window, (w) => w.code >= 95 && w.code <= 99);
    if (storm.length) lines.push(`Thunderstorm risk ${storm.join(", ")}`);
    else {
      const cape = ranges(c.weather, window, (w) => (w.cape ?? 0) > 1000);
      if (cape.length) lines.push(`Thunderstorms possible ${cape.join(", ")}`);
      else lines.push("No thunderstorms expected");
    }
  }
  return lines;
}
