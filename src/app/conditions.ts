// Live conditions: solar flux, Kp and local weather. Every source may fail;
// failures become strings in `errors`, never exceptions.

import type { Conditions, Window, WeatherHour, Place, SpaceWeather } from "../domain/types.ts";
import { highCape, stormRisk } from "../domain/propagation.ts";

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
  const [space, weather]: [SpaceWeather, WeatherHour[] | undefined] = await Promise.all([
    live.spaceWeather.current(signal).catch((e: unknown) => {
      errors.push(`Space weather (${live.spaceWeather.meta.name}): ${errorText(e)}`);
      return {};
    }),
    live.weather.hourly(place, window, signal).catch((e: unknown): WeatherHour[] | undefined => {
      errors.push(`Weather (${live.weather.meta.name}): ${errorText(e)}`);
      return undefined;
    }),
  ]);
  return { ...space, weather, fetched: new Date().toISOString(), errors };
}

/** Writes a time of day; without one the notes are in UTC and say so. */
type Clock = (at: Date) => string;

const utc: Clock = (at) => at.toISOString().slice(11, 16);

/** The hours matching `pred` as "21:00–23:00, 02:00–03:00". */
function ranges(
  hours: readonly WeatherHour[],
  window: Window,
  pred: (w: WeatherHour) => boolean,
  clock?: Clock,
): string {
  const time = (ms: number) => (clock ?? utc)(new Date(ms));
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
      out.push(`${time(hit[start])}–${time(hit[i] + 3600000)}`);
      start = i + 1;
    }
  }
  return out.length && !clock ? `${out.join(", ")} UTC` : out.join(", ");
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

/** Descriptive ranges for the Planner and assistant. They do not score a path. */
export function solarFlux(sfi: number) {
  return sfi < 70 ? "Low" : sfi < 90 ? "Modest" : sfi < 130 ? "Good" : "High";
}

export function magneticField(kp: number) {
  return kp < 3 ? "Quiet" : kp < 4 ? "Unsettled" : kp < 5 ? "Active" : "Storm";
}

/** Structured notes for solar flux, Kp and thunderstorms. The page passes its local clock. */
export function conditionNotes(c: Conditions, window: Window, clock?: Clock): ConditionNote[] {
  const notes: ConditionNote[] = [];
  if (c.sfi !== undefined) {
    const s = c.sfi;
    const level = solarFlux(s);
    const word = {
      Low: "low flux, upper bands may be weak",
      Modest: "average conditions",
      Good: "good conditions",
      High: "high flux, upper bands may open",
    }[level];
    notes.push({
      id: "sfi",
      short: `SFI ${Math.round(s)}`,
      text: `Solar flux ${Math.round(s)}: ${word}`,
      warn: level === "Low",
    });
  }
  if (c.kp !== undefined) {
    const k = c.kp;
    const field = magneticField(k);
    const word = field === "Storm" ? "geomagnetic storm" : field.toLowerCase();
    notes.push({
      id: "kp",
      short: `Kp ${k.toFixed(1)}`,
      text: `Kp ${k}: ${word}`,
      warn: field === "Active" || field === "Storm",
    });
  }
  if (c.weather?.length) {
    const storm = ranges(c.weather, window, stormRisk, clock);
    if (storm) {
      const text = `Thunderstorm risk ${storm}`;
      notes.push({ id: "weather", short: text, text, warn: true });
    } else {
      const cape = ranges(c.weather, window, highCape, clock);
      if (cape) {
        const text = `Thunderstorms possible ${cape}`;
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
