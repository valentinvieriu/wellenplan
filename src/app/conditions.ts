// Live conditions: solar flux, Kp and local weather. Every source may fail;
// failures become strings in `errors`, never exceptions.

import type { Conditions, Window, WeatherHour, Place } from "../domain/types.ts";

const TIMEOUT_MS = 8000;

async function getJson(fetchImpl: typeof fetch, url: string): Promise<unknown> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const res = await fetchImpl(url, { signal: ctl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

const msg = (e: unknown) =>
  e instanceof Error ? (e.name === "AbortError" ? "timed out" : e.message) : String(e);

async function fetchSfi(f: typeof fetch): Promise<number> {
  const rows = (await getJson(f, "https://services.swpc.noaa.gov/json/f107_cm_flux.json")) as {
    time_tag?: string;
    flux?: number;
  }[];
  let best: { t: string; v: number } | undefined;
  for (const r of rows) {
    if (typeof r.flux !== "number" || !r.time_tag) continue;
    if (!best || r.time_tag > best.t) best = { t: r.time_tag, v: r.flux };
  }
  if (!best) throw new Error("no data");
  return best.v;
}

async function fetchKp(f: typeof fetch): Promise<number> {
  const rows = (await getJson(
    f,
    "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json",
  )) as unknown[];
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    // New format: objects with Kp. Old format: arrays [time, Kp, ...] under a header row.
    const raw = Array.isArray(r)
      ? r[1]
      : ((r as { Kp?: unknown; kp_index?: unknown })?.Kp ??
        (r as { kp_index?: unknown })?.kp_index);
    const v = Number(raw);
    if (raw !== undefined && raw !== null && raw !== "" && Number.isFinite(v)) return v;
  }
  throw new Error("no data");
}

async function fetchWeather(f: typeof fetch, place: Place, window: Window): Promise<WeatherHour[]> {
  const day = (d: Date) => d.toISOString().slice(0, 10);
  const url =
    "https://api.open-meteo.com/v1/forecast" +
    `?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}` +
    "&hourly=weather_code,cape,precipitation,temperature_2m&timezone=UTC" +
    `&start_date=${day(window.from)}&end_date=${day(window.to)}`;
  const j = (await getJson(f, url)) as {
    hourly?: {
      time: string[];
      weather_code: (number | null)[];
      cape?: (number | null)[];
      precipitation?: (number | null)[];
      temperature_2m?: (number | null)[];
    };
  };
  const h = j.hourly;
  if (!h?.time) throw new Error("no data");
  return h.time.map((t, i) => ({
    time: t.endsWith("Z") ? t : `${t}:00Z`,
    code: h.weather_code[i] ?? 0,
    cape: h.cape?.[i] ?? undefined,
    precipitationMm: h.precipitation?.[i] ?? undefined,
    temperatureC: h.temperature_2m?.[i] ?? undefined,
  }));
}

export async function fetchConditions(
  place: Place,
  window: Window,
  fetchImpl: typeof fetch = fetch,
): Promise<Conditions> {
  const errors: string[] = [];
  const run = async <T>(name: string, p: () => Promise<T>): Promise<T | undefined> => {
    try {
      return await p();
    } catch (e) {
      errors.push(`${name}: ${msg(e)}`);
      return undefined;
    }
  };
  const [sfi, kp, weather] = await Promise.all([
    run("Solar flux", () => fetchSfi(fetchImpl)),
    run("Kp index", () => fetchKp(fetchImpl)),
    run("Weather", () => fetchWeather(fetchImpl, place, window)),
  ]);
  return { sfi, kp, weather, fetched: new Date().toISOString(), errors };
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
