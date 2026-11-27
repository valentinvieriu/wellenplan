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

export interface ConditionNote {
  id: "sfi" | "kp" | "weather";
  /** Compact form for a chip, e.g. "SFI 91". */
  short: string;
  /** Full sentence for the UI and the assistant. */
  text: string;
  /** Worth drawing attention to. */
  warn: boolean;
}

/** Structured notes for solar flux, Kp and thunderstorms. */
export function conditionNotes(c: Conditions, window: Window): ConditionNote[] {
  const notes: ConditionNote[] = [];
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
    notes.push({
      id: "sfi",
      short: `SFI ${Math.round(s)}`,
      text: `Solar flux ${Math.round(s)}: ${word}`,
      warn: s < 70,
    });
  }
  if (c.kp !== undefined) {
    const k = c.kp;
    const word = k < 3 ? "quiet" : k < 4 ? "unsettled" : k < 5 ? "active" : "geomagnetic storm";
    notes.push({ id: "kp", short: `Kp ${k.toFixed(1)}`, text: `Kp ${k}: ${word}`, warn: k >= 4 });
  }
  if (c.weather?.length) {
    const storm = ranges(c.weather, window, (w) => w.code >= 95 && w.code <= 99);
    if (storm.length) {
      const text = `Thunderstorm risk ${storm.join(", ")}`;
      notes.push({ id: "weather", short: text, text, warn: true });
    } else {
      const cape = ranges(c.weather, window, (w) => (w.cape ?? 0) > 1000);
      if (cape.length) {
        const text = `Thunderstorms possible ${cape.join(", ")}`;
        notes.push({ id: "weather", short: text, text, warn: true });
      } else {
        notes.push({
          id: "weather",
          short: "No storms",
          text: "No thunderstorms expected",
          warn: false,
        });
      }
    }
  }
  return notes;
}

/** Short human lines for the assistant. */
export function summarizeConditions(c: Conditions, window: Window): string[] {
  return conditionNotes(c, window).map((n) => n.text);
}
