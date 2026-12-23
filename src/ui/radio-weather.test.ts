import { describe, expect, it } from "vite-plus/test";
import type { Conditions } from "../domain/types.ts";
import { localLight, radioWeather } from "./radio-weather.ts";

const at = new Date("2026-06-21T12:00:00Z");
const clear = { time: at.toISOString(), code: 0 };
const normal: Conditions = { sfi: 100, kp: 2, weather: [clear], fetched: "", errors: [] };

const withKp = (kp: number) => radioWeather({ ...normal, kp, sfi: 150 }, at);
const withFlux = (sfi: number) => radioWeather({ ...normal, sfi }, at);

describe("shortwave weather", () => {
  it("distinguishes mild disturbance, active conditions and storms even with high flux", () => {
    expect(withKp(0)).toMatchObject({ field: "Quiet", tone: "good" });
    expect(withKp(3)).toMatchObject({ field: "Unsettled", tone: "fair" });
    expect(withKp(4.67)).toMatchObject({ field: "Active", tone: "fair" });
    expect(withKp(5)).toMatchObject({ field: "Storm", tone: "poor" });
  });

  it("limits a low flux warning to the high bands", () => {
    expect(withFlux(69).title).toBe("Poor on high bands");
    expect(withFlux(70).tone).toBe("fair");
    expect(withFlux(90).tone).toBe("good");
  });

  it("uses the nearest forecast hour, independently of the latest Kp", () => {
    const weather = [
      clear,
      { time: "2026-06-21T13:00:00Z", code: 1, cape: 1100 },
      { time: "2026-06-21T14:00:00Z", code: 2, lightningPotential: 1 },
    ];
    const report = (minutes: number) =>
      radioWeather({ ...normal, weather }, new Date(at.getTime() + minutes * 60_000));
    expect(report(0)).toMatchObject({ risk: "Low", tone: "good" });
    expect(report(40)).toMatchObject({ risk: "Possible", tone: "fair" });
    expect(report(120)).toMatchObject({ risk: "High", title: "Poor below 10 MHz" });
    expect(report(360).risk).toBeUndefined();
  });

  it("never gives an all-clear with missing inputs or hides a known warning", () => {
    expect(radioWeather({ fetched: "", errors: [] }, at).title).toBe("No live data");
    expect(radioWeather({ ...normal, kp: undefined }, at).tone).toBe("unknown");
    expect(radioWeather({ ...normal, weather: [] }, at).tone).toBe("unknown");
    expect(radioWeather({ ...normal, sfi: undefined, kp: 6 }, at)).toMatchObject({
      missing: true,
      tone: "poor",
      field: "Storm",
    });
  });
});

it("shows the phase without inventing a sunrise during polar day or night", () => {
  const place = { label: "North", lat: 80, lon: 0, source: "manual" } as const;
  expect(localLight(place, at)).toMatchObject({ phase: "day", events: [] });
  expect(localLight({ ...place, lat: -80 }, at)).toMatchObject({ phase: "night", events: [] });
});
