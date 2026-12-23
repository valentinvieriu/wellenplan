// The shortwave outlook is a reading aid, independent of any station's score.
import type { Conditions, Place } from "../domain/types.ts";
import { magneticField, solarFlux } from "../app/conditions.ts";
import { highCape, nearestWeather, stormRisk } from "../domain/propagation.ts";
import { solarElevationDeg, sunTimes } from "../domain/sun.ts";
import { fmtLocal } from "./helpers.ts";
import type { Lanes, Lane } from "./lanes.ts";
import type { Row } from "./rows.ts";

export function radioWeather(c: Conditions, at: Date) {
  const field = c.kp === undefined ? undefined : magneticField(c.kp);
  const flux = c.sfi === undefined ? undefined : solarFlux(c.sfi);
  const weather = nearestWeather(c, at);
  const risk = !weather
    ? undefined
    : stormRisk(weather)
      ? "High"
      : highCape(weather)
        ? "Possible"
        : "Low";
  const missing = !field || !flux || !weather;

  // Keep a known warning even if another feed failed. Never infer good weather
  // from the default flux or the absence of a local forecast.
  function outlook() {
    if (field === "Storm")
      return {
        tone: "poor",
        title: "Poor for shortwave",
        advice:
          "A geomagnetic storm can interrupt paths over the poles. Try a station closer to the equator.",
      };
    if (risk === "High")
      return {
        tone: "poor",
        title: "Poor below 10 MHz",
        advice:
          "Nearby lightning can drown out weaker signals. Try a higher frequency or a quieter hour.",
      };
    if (flux === "Low")
      return {
        tone: "poor",
        title: "Poor on high bands",
        advice: "Low solar flux can leave the upper bands quiet. Try a lower frequency.",
      };
    if (field === "Active")
      return {
        tone: "fair",
        title: "Fair for shortwave",
        advice: "An active magnetic field can make distant stations fade. Try a shorter path.",
      };
    if (risk === "Possible")
      return {
        tone: "fair",
        title: "Fair for shortwave",
        advice: "Thunderstorms could bring extra crackle below 7 MHz. Try a higher frequency.",
      };
    if (missing)
      return {
        tone: "unknown",
        title: !flux && !field && !weather ? "No live data" : "Partial data",
        advice: "Some readings are missing. You can still use the station estimates.",
      };
    if (field === "Unsettled")
      return {
        tone: "fair",
        title: "Fair for shortwave",
        advice: "The magnetic field is unsettled. The Planner lowers shortwave scores from Kp 4.",
      };
    if (flux === "Modest")
      return {
        tone: "fair",
        title: "Fair for shortwave",
        advice: "Solar flux is modest. Try the lower bands if the high ones sound empty.",
      };
    return {
      tone: "good",
      title: "Good for shortwave",
      advice:
        "No obvious weather problems. If several bands sound weak, check for noise near your radio.",
    };
  }
  return { field, flux, risk, weather, missing, ...outlook() } as const;
}

/** The next changes of light at the receiver, even when the sun stays up or down. */
export function localLight(place: Place, at: Date) {
  const { lat, lon } = place;
  const day = 86_400_000;
  const events: { name: string; time: Date }[] = [];
  const labels = { dawn: "Dawn", sunrise: "Sunrise", sunset: "Sunset", dusk: "Dusk" };
  for (let d = -1; d <= 1; d++) {
    const times = sunTimes(lat, lon, new Date(at.getTime() + d * day));
    for (const key of ["dawn", "sunrise", "sunset", "dusk"] as const) {
      const time = times[key];
      if (time && time > at && time.getTime() < at.getTime() + day)
        events.push({ name: labels[key], time });
    }
  }
  events.sort((a, b) => a.time.getTime() - b.time.getTime());
  const elevation = solarElevationDeg(lat, lon, at);
  const phase: "day" | "dusk" | "night" =
    elevation < -6 ? "night" : elevation < -0.833 ? "dusk" : "day";
  const turn =
    phase === "dusk" ? events[0] : events.find((e) => e.name === "Sunrise" || e.name === "Sunset");
  const label = phase === "day" ? "Daylight" : phase === "night" ? "Dark" : "Twilight";
  return { events, phase, label: turn ? `${label} until ${fmtLocal(turn.time)}` : label };
}

/** Match the band rail, including overlapping presets. Count each frequency once per band. */
export function shortwaveBands(rows: readonly Row[], lanes: Lanes, likelyOnly: boolean) {
  const bands = new Map<Lane, { lane: Lane; likely: number; possible: number }>();
  for (const { khz, top } of rows) {
    if (top.slot.band.kind !== "sw" || top.level === "unlikely") continue;
    if (likelyOnly && top.level !== "likely") continue;
    for (const lane of lanes.membersOf(khz, top.slot.band)) {
      if (lane.catchAll || lane.fm) continue;
      const count = bands.get(lane) ?? { lane, likely: 0, possible: 0 };
      count[top.level]++;
      bands.set(lane, count);
    }
  }
  return [...bands.values()]
    .toSorted((a, b) => b.likely - a.likely || b.possible - a.possible)
    .slice(0, 3);
}
