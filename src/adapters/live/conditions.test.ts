import { expect, it } from "vite-plus/test";
import { parseGeomagnetic, parseKp } from "./noaa-swpc.ts";
import { parseOpenMeteo } from "./open-meteo-dwd.ts";

it("keeps the most recent eight dated Kp readings in UTC and skips bad rows", () => {
  const rows = Array.from({ length: 10 }, (_, i) => ({
    time_tag: new Date(Date.UTC(2026, 0, 1, 3 * i)).toISOString().slice(0, 19),
    Kp: i,
  }));
  const result = parseGeomagnetic([
    ...rows.toReversed(),
    { time_tag: "2026-01-02T06:00:00", Kp: null },
    { time_tag: "2026-01-02T09:00:00", Kp: -1 },
  ]);
  expect(result.kp).toBe(9);
  expect(result.kpHistory.map((s) => s.kp)).toEqual([2, 3, 4, 5, 6, 7, 8, 9]);
  expect(result.kpHistory.at(-1)?.time).toBe("2026-01-02T03:00:00.000Z");
});

it("accepts the older table format and undated current readings", () => {
  expect(
    parseGeomagnetic([
      ["time_tag", "Kp"],
      ["2026-01-01 03:00:00", "0"],
    ]),
  ).toEqual({
    kp: 0,
    kpHistory: [{ time: "2026-01-01T03:00:00.000Z", kp: 0 }],
  });
  expect(parseKp([{ kp_index: "4.67" }])).toBe(4.67);
  expect(parseKp([{ Kp: "" }])).toBeUndefined();
});

it("does not mistake an empty forecast hour for clear weather", () => {
  const weather = parseOpenMeteo({
    hourly: {
      time: ["2026-01-01T00:00", "2026-01-01T01:00"],
      weather_code: [null, 0],
      cape: [null, 0],
      lightning_potential: [null, 0],
    },
  });
  expect(weather.map((w) => w.time)).toEqual(["2026-01-01T01:00:00Z"]);
});
