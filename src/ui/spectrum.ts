// The radio spectrum as the figures of the Learn lesson "Frequency and bands"
// draw it: where a frequency stands on a logarithmic dial, how long one wave
// is, and who uses that place. Pure data and arithmetic.
import { BANDS } from "../domain/bands.ts";
import type { Band } from "../domain/types.ts";

/** The ends of the dial, in kHz: from longwave to the top of FM. */
export const DIAL = [150, 108_000] as const;

/** One wave in metres, by the lesson's formula. */
export const waveMetres = (khz: number) => 300_000 / khz;

/** A frequency's place between two others, 0 to 1, on a logarithmic scale. */
export const placeBetween = (khz: number, from: number, to: number) =>
  Math.log(khz / from) / Math.log(to / from);
export const placeOnDial = (khz: number) => placeBetween(khz, ...DIAL);
export const khzAt = (place: number) => DIAL[0] * (DIAL[1] / DIAL[0]) ** place;

/** From one channel to the next: 9 kHz up to mediumwave, 5 on shortwave, 100 above. */
export const channelStep = (khz: number) => (khz < 1607 ? 9 : khz < 30_000 ? 5 : 100);
export function toChannel(khz: number): number {
  const step = channelStep(khz);
  return Math.min(DIAL[1], Math.max(153, Math.round(khz / step) * step));
}

export type User = "broadcast" | "amateur" | "cb" | "service";
export interface Stretch {
  readonly fromKhz: number;
  readonly toKhz: number;
  readonly user: User;
  readonly name: string;
}

/** The 14 broadcast bands of shortwave, from 120 m to 11 m. */
export const SHORTWAVE_BANDS: readonly Band[] = BANDS.filter(
  (b) => b.kind === "sw" && b.id !== "sw-other",
);

const others = (user: User, name: string, ranges: readonly (readonly [number, number])[]) =>
  ranges.map(([fromKhz, toKhz]): Stretch => ({ fromKhz, toKhz, user, name }));

/** Amateur bands: IARU Region 1 HF band plan of 16 October 2020. */
const AMATEUR = (
  [
    ["160 m", 1810, 2000],
    ["80 m", 3500, 3800],
    ["60 m", 5351.5, 5366.5],
    ["40 m", 7000, 7200],
    ["30 m", 10_100, 10_150],
    ["20 m", 14_000, 14_350],
    ["17 m", 18_068, 18_168],
    ["15 m", 21_000, 21_450],
    ["12 m", 24_890, 24_990],
    ["10 m", 28_000, 29_700],
  ] as const
).flatMap(([name, from, to]) => others("amateur", name, [[from, to]]));

/** Everybody on shortwave but the broadcasters. CB and services as in the ATS Mini's firmware. */
export const NEIGHBOURS: readonly Stretch[] = [
  ...AMATEUR,
  ...others("cb", "CB radio", [[26_965, 27_405]]),
  ...others("service", "air traffic", [
    [3400, 3500],
    [5450, 5730],
    [6525, 6765],
  ]),
  ...others("service", "military", [[4000, 4063]]),
  ...others("service", "ships and coasts", [
    [4063, 4438],
    [6200, 6525],
    [8195, 8815],
    [12_330, 13_200],
  ]),
];

export interface Spot {
  /** The range as the radio's band menu would call it. */
  readonly range: "LW" | "MW" | "SW" | "FM" | "";
  readonly name: string;
  readonly user?: User;
  readonly who: string;
  readonly reach: string;
}

const ACROSS = "Across continents, at the right hour";

/** Who is on a frequency, and how far a signal there can come from. */
export function spotAt(khz: number): Spot {
  const inside = (r: { fromKhz: number; toKhz: number }) => khz >= r.fromKhz && khz <= r.toKhz;
  const wide = BANDS.find((b) => ["lw", "mw", "fm"].includes(b.id) && inside(b))?.id;
  if (wide === "lw" || khz < 526) {
    const reach = "Hundreds of kilometres, day and night";
    return wide === "lw"
      ? { range: "LW", name: "longwave", user: "broadcast", who: "A few broadcasters", reach }
      : { range: "", name: "between LW and MW", who: "Radio beacons, no broadcasters", reach };
  }
  if (khz < 1607)
    return {
      range: "MW",
      name: "mediumwave",
      user: "broadcast",
      who: "Broadcasters: few by day, many after dark",
      reach: "Nearby by day, all over Europe at night",
    };
  if (wide === "fm")
    return {
      range: "FM",
      name: "FM broadcast band",
      user: "broadcast",
      who: "Local radio in stereo",
      reach: "Tens of kilometres, over 100 from a mountain",
    };
  if (khz >= 30_000)
    return {
      range: "",
      name: "between SW and FM",
      who: "No broadcast band. The ATS Mini leaves out 30 to 64 MHz",
      reach: "Tens of kilometres",
    };
  const own = SHORTWAVE_BANDS.find(inside);
  if (own)
    return {
      range: "SW",
      name: `${own.label} broadcast band`,
      user: "broadcast",
      who: "Broadcasters that speak to other countries",
      reach: ACROSS,
    };
  const other = NEIGHBOURS.find(inside);
  if (other?.user === "amateur")
    return {
      range: "SW",
      name: `${other.name} amateur band`,
      user: "amateur",
      who: "Radio amateurs: voices, Morse code, data",
      reach: ACROSS,
    };
  if (other?.user === "cb")
    return {
      range: "SW",
      name: other.name,
      user: "cb",
      who: "Private talk on 40 channels",
      reach: ACROSS,
    };
  return {
    range: "SW",
    name: other?.name ?? "between the bands",
    user: other?.user,
    who: "Mostly services that are not meant for the public",
    reach: ACROSS,
  };
}

/** "17490" and "kHz" up to 30 MHz, "94.5" and "MHz" above, as the radio writes it. */
export const asShown = (khz: number) =>
  khz < 30_000
    ? { digits: String(Math.round(khz)), unit: "kHz" }
    : { digits: (khz / 1000).toFixed(1), unit: "MHz" };

/** The same frequency in the other unit. */
export const inOtherUnit = (khz: number) =>
  khz < 30_000 ? `${Number((khz / 1000).toFixed(3))} MHz` : `${Math.round(khz)} kHz`;

/** With a no-break space, so that a number keeps its unit. */
export function lengthText(metres: number): string {
  if (metres >= 1000) return `${(metres / 1000).toFixed(1)}\u00a0km`;
  return `${metres >= 100 ? Math.round(metres) : metres.toFixed(1)}\u00a0m`;
}

/** A wave as a length you know: people of 1.75 m, pitches of 105 m, a walk at 5 km/h. */
export function lengthLike(metres: number): string {
  if (metres < 105) return `about ${Math.round(metres / 1.75)} people lying head to toe`;
  if (metres < 160) return "a little more than a football pitch";
  if (metres < 700) return `about ${Math.round(metres / 105)} football pitches in a row`;
  return `a walk of ${Math.round(metres / (5000 / 60))} minutes`;
}
