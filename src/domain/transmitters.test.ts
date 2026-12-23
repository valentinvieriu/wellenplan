import { expect, test } from "vite-plus/test";
import { decodeSchedule, encodeSchedule } from "./schedule-codec.ts";
import { addPower } from "./transmitters.ts";
import type { NormalizedBroadcast, NormalizedSchedule, TransmitterRecord } from "./types.ts";

const row = (khz: number, siteKey: string, more: Partial<NormalizedBroadcast> = {}) => ({
  khz,
  startUtc: 1080,
  endUtc: 1140,
  station: "Test",
  lang: "E",
  country: "X",
  target: { key: "", tags: [] },
  siteKey,
  ...more,
});
const schedule = (...broadcasts: NormalizedBroadcast[]): NormalizedSchedule => ({
  broadcasts,
  sites: {
    big: { key: "big", country: "ROU", name: "Big", lat: 45, lon: 26 },
    small: { key: "small", country: "HOL", name: "Small", lat: 52.5, lon: 6 },
    guess: { key: "guess", country: "HOL", name: "Guess", lat: 50, lon: 10 },
  },
  labels: { lang: {}, country: {}, target: {} },
});
const rec = (khz: number, powerKw: number, more: Partial<TransmitterRecord> = {}) => ({
  khz,
  startUtc: 0,
  endUtc: 1440,
  lat: 45.1,
  lon: 26.1,
  country: "ROU",
  powerKw,
  ...more,
});
const dutch = { lat: 52.5, lon: 6.1, country: "HOL" };
const records = [
  rec(6000, 300, { beam: 310 }),
  rec(6000, 2, dutch),
  rec(7000, 100, { startUtc: 0, endUtc: 600 }),
  rec(9000, 5, dutch),
];
const powers = (...b: NormalizedBroadcast[]) =>
  addPower(schedule(...b), records).broadcasts.map((x) => x.powerKw);

test("takes the power of the same mast, frequency and hour", () => {
  expect(powers(row(6000, "big"), row(6000, "small"))).toEqual([300, 2]);
});
test("another hour or frequency: the lowest power at the mast, and no beam", () => {
  const other = addPower(schedule(row(8000, "big")), records).broadcasts[0];
  expect(other.beam).toBeUndefined();
  expect(powers(row(7000, "big"), row(8000, "small"))).toEqual([100, 2]);
});
test("a guessed site matches by country, and never by mast alone", () => {
  const guessed = { siteGuessed: true };
  expect(powers(row(9000, "guess", guessed), row(8000, "guess", guessed))).toEqual([5, undefined]);
});
test("a range over midnight matches; medium wave and unknown sites do not", () => {
  const night = { startUtc: 1400, endUtc: 60 };
  expect(powers(row(7000, "big", night), row(1000, "big"), row(6000, "none"))).toEqual([
    100,
    undefined,
    undefined,
  ]);
});
test("the stored file keeps the power and that a register was read", () => {
  const s = decodeSchedule(encodeSchedule("t", addPower(schedule(row(6000, "big")), records)));
  expect(s.powerListed).toBe(true);
  expect(s.broadcasts[0]).toMatchObject({ powerKw: 300, beam: 310 });
});

test("keeps conflicting registrations from assigning a beam by file order", () => {
  const east = rec(6000, 100, { beam: 90 });
  const west = rec(6000, 100, { beam: 270 });
  const b = schedule(row(6000, "big"));
  for (const list of [
    [east, west],
    [west, east],
  ]) {
    const [match] = addPower(b, list).broadcasts;
    expect(match.powerKw).toBe(100);
    expect(match.beam).toBeUndefined();
  }
});
