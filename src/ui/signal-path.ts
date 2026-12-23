// A station at the Planner's chosen time, before either view projects it.
// Geography can be known even when nothing is on air. A signal cannot.
import type { Beam, FmStation, Prediction, RuntimeSchedule, Slot } from "../domain/types.ts";
import { aimAt, beamText } from "../domain/beam.ts";
import {
  bearingDeg,
  destinationPoint,
  distanceKm,
  pathPoints,
  type LatLon,
} from "../domain/geo.ts";
import { HOP_KM } from "../domain/ionosphere.ts";
import { solarElevationDeg, sunOverhead } from "../domain/sun.ts";
import { sameChannelAs } from "../app/fm.ts";
import { candidatesAt, sampleAt } from "./dial.ts";
import { compass, fmColor, levelColor, selectionKey, siteName, type Selection } from "./helpers.ts";
import { isOnAir } from "./rows.ts";

type StationSelection = Extract<Selection, { kind: "fm" | "slot" }>;

export function stationAt(sel: StationSelection, schedule: RuntimeSchedule, at: Date) {
  const key = selectionKey(sel)!;
  if (sel.kind === "fm") {
    const { station } = sel;
    const tx = station.transmitter;
    return {
      key,
      sel,
      tx,
      khz: Math.round(station.mhz * 1000),
      name: station.name,
      site: tx?.site ?? "FM transmitter",
      shortSite: tx?.site ?? "FM transmitter",
      rough: false,
      onAir: true,
      sample: undefined,
      color: fmColor(station),
    };
  }
  const onAir = isOnAir(sel.slot, at);
  const sample = onAir ? sampleAt(sel.slot.samples, at.getTime()) : undefined;
  const b = sample?.broadcast ?? sel.slot.broadcast;
  const tx = b.siteKey ? schedule.sites[b.siteKey] : undefined;
  const rough = !!b.siteGuessed || /centroid/u.test(tx?.name ?? "");
  return {
    key,
    sel,
    tx,
    khz: b.khz,
    name: b.station,
    site: tx ? siteName(tx, schedule.labels.country) : "Unknown transmitter",
    shortSite: rough
      ? "Transmitter?"
      : tx?.name.replace(/\s*(?:\(.*|\/.*|\d+\s*kW.*)$/u, "").slice(0, 22) || "Transmitter",
    rough,
    onAir,
    sample,
    color: sample ? levelColor(sample.prediction.level) : "var(--vp-c-text-3)",
  };
}
export type Station = ReturnType<typeof stationAt>;

/** All transmitters on this channel, including signals outside the list filters.
 * Keep relays at different sites even when they carry the same programme. */
export function onChannel(
  selected: Station,
  slots: readonly Slot[],
  fm: readonly FmStation[],
  schedule: RuntimeSchedule,
  at: Date,
): Station[] {
  const sel = selected.sel;
  if (sel.kind === "fm")
    return [
      selected,
      ...sameChannelAs(sel.station, fm).map((station) =>
        stationAt({ kind: "fm", station }, schedule, at),
      ),
    ];
  return candidatesAt(slots, at.getTime(), sel.slot)
    .filter(({ slot }) => slot.broadcast.khz === selected.khz)
    .map(({ slot }) => stationAt({ kind: "slot", slot }, schedule, at));
}

export type Way = "bounce" | "skip" | "escape" | "ground" | "absorbed" | "direct" | "off";

function wayFor(p: Prediction): Way {
  const has = (code: string) => p.reasons.some((r) => r.code === code);
  if (has("groundwave")) return "ground";
  if (has("above-muf")) return "escape";
  if (has("skip-zone")) return "skip";
  return has("day-absorption-mw") ? "absorbed" : "bounce";
}
/** Hops to the listener; the model's own limit for one is 4000 km. */
export function hopsFor(km: number, khz: number): number {
  return Math.max(1, Math.ceil(km / (khz < 1710 ? HOP_KM / 2 : HOP_KM)));
}

/** Where a beam lands: a leaf along its direction, or two rings for all directions. */
export function beamOutlines(tx: LatLon, beam: Beam, km: number): LatLon[][] {
  if (beam === "all")
    return [0.3, 0.6].map((q) =>
      Array.from({ length: 36 }, (_, i) => destinationPoint(tx, i * 10, km * q)),
    );
  const far = Math.min(16_000, Math.max(km * 1.3, 700));
  return [
    Array.from({ length: 61 }, (_, i) => {
      const t = -90 + 3 * i;
      return destinationPoint(tx, beam + t, far * Math.cos((t * Math.PI) / 180) ** 7);
    }),
  ];
}

/** One sample per equal step along the ground. Both projections use exactly
 * these samples for the travelling dot and the same indices for ground hits. */
export function routeFor(
  tx: LatLon,
  rx: LatLon,
  khz: number,
  way: Way,
  skipKm?: number,
  beam?: Beam,
) {
  const km = distanceKm(tx.lat, tx.lon, rx.lat, rx.lon);
  const deg = bearingDeg(rx.lat, rx.lon, tx.lat, tx.lon);
  const toYou = bearingDeg(tx.lat, tx.lon, rx.lat, rx.lon);
  const along = (d: number) => destinationPoint(tx, toYou, d);
  const reach = way === "skip" ? Math.max(km, skipKm ?? 0) : km;
  // Only a skip has a modelled landing distance. Leave room to see the
  // symbols for absorption and escape, schematic in both projections.
  const end = way === "absorbed" ? km * 0.18 : way === "escape" ? km * 0.42 : reach;
  const hops = way === "bounce" ? hopsFor(km, khz) : 1;
  const steps = 28 * hops;
  const track =
    way === "off" ? [] : Array.from({ length: steps + 1 }, (_, i) => along((i * end) / steps));
  const touches =
    way === "skip" ? [steps] : Array.from({ length: hops - 1 }, (_, i) => ((i + 1) * steps) / hops);
  const aim = beam === undefined || way === "off" ? undefined : aimAt(beam, tx, rx);
  const outlines = beam === undefined || way === "off" ? [] : beamOutlines(tx, beam, km);
  return { tx, rx, khz, way, km, deg, along, reach, hops, track, touches, aim, outlines };
}
export type Route = ReturnType<typeof routeFor>;

const skyAt = (p: LatLon, at: Date): keyof typeof SKY_WORD => {
  const elevation = solarElevationDeg(p.lat, p.lon, at);
  return elevation > 0 ? "day" : elevation > -6 ? "twilight" : "dark";
};
const SKY_WORD = { day: "daylight", twilight: "twilight", dark: "dark" };
function describeSky(all: ReturnType<typeof skyAt>[]) {
  const [first, last] = [all[0], all[all.length - 1]];
  if (all.every((s) => s === "day")) return "Daylight the whole way.";
  if (all.every((s) => s === "dark")) return "Dark the whole way.";
  if (all.every((s) => s === "twilight")) return "Twilight the whole way.";
  const here = SKY_WORD[last][0].toUpperCase() + SKY_WORD[last].slice(1);
  return first === last
    ? `${here} at both ends, not all the way.`
    : `${here} here, ${SKY_WORD[first]} at the transmitter.`;
}
function describeWay(r: Route): string {
  switch (r.way) {
    case "off":
      return "Off air at the selected time.";
    case "ground":
      return "The signal follows the ground.";
    case "direct":
      return "Direct path to the FM mast.";
    case "escape":
      return "The signal may pass through the ionosphere into space.";
    case "absorbed":
      return "Daylight absorption stops the sky wave.";
    case "skip":
      return `The first bounce lands about ${Math.round(r.reach).toLocaleString("en")} km from the transmitter.`;
    default:
      return r.hops === 1
        ? "One bounce off the ionosphere."
        : `About ${r.hops} bounces off the ionosphere.`;
  }
}
interface Outcome {
  label: string;
  why: string;
  fade?: boolean;
}
const weak = (why: string): Outcome => ({ label: "Weak signal", why, fade: true });

/** The picture explains the forecast. Only an explicit propagation reason
 * changes where the ray ends. A low score alone cannot locate a loss. */
function outcomeFor(r: Route, p: Prediction | undefined, power?: number): Outcome | undefined {
  if (!p) return undefined;
  const limit = p.mufKhz ? `about ${(p.mufKhz / 1000).toFixed(1)} MHz` : undefined;
  if (r.way === "escape")
    return {
      label: "May escape into space",
      why: `The frequency is above the estimated limit${limit ? " of " + limit : ""}. The ionosphere may let the signal through.`,
    };
  if (r.way === "skip")
    return {
      label: "Skip zone",
      why:
        r.reach - r.km < 1
          ? "The first bounce lands just beyond you."
          : `The first hop may land about ${Math.round(r.reach - r.km).toLocaleString("en")} km beyond you.`,
    };
  if (r.way === "absorbed")
    return {
      label: "Absorbed",
      why: "The sunlit lower ionosphere absorbs the sky wave. The ground wave fades before reaching you.",
    };
  if (p.level !== "unlikely") return undefined;

  const main = p.reasons
    .filter((reason) => reason.effect < 0)
    .toSorted((a, b) => a.effect - b.effect)[0];
  switch (main?.code) {
    case "near-muf":
      return {
        label: "Marginal bounce",
        why: `The frequency is close to the limit for this path${limit ? ", " + limit : ""}. The ray may fail to return.`,
      };
    case "power":
      return weak(
        power === undefined
          ? "Power is unlisted. A small transmitter may be hard to hear."
          : `At ${power < 20 ? "under 20" : power} kW the signal may be too faint to hear here.`,
      );
    case "distance":
      return weak("The signal loses strength over this long path and may be too faint to hear.");
    case "target-elsewhere":
      return weak(
        r.aim && r.aim.beam !== "all"
          ? `You are ${Math.round(Math.abs(r.aim.offDeg))}° off the beam. Little power travels your way.`
          : "The station targets another area. Little power may reach you.",
      );
    case "absorption":
      return weak("Daylight along the path weakens the signal in the lower ionosphere.");
    case "space-weather":
      return weak("Geomagnetic activity can weaken the returning signal.");
    case "thunderstorm":
      return { label: "Static", why: "Lightning near you may drown out the arriving signal." };
    default:
      return {
        label: "Unlikely",
        why: main?.text ?? "The forecast gives this path a low chance of reception.",
      };
  }
}

export function stationRoute(station: Station, rx: LatLon) {
  const { sel, tx, khz, sample } = station;
  if (!tx) return undefined;
  const p = sample?.prediction;
  const way = sel.kind === "fm" ? "direct" : p ? wayFor(p) : "off";
  const b = sel.kind === "slot" ? (sample?.broadcast ?? sel.slot.broadcast) : undefined;
  const r = routeFor(tx, rx, khz, way, p?.skipKm, b?.beam);
  return { ...r, station, outcome: outcomeFor(r, p, b?.powerKw) };
}
export type StationRoute = NonNullable<ReturnType<typeof stationRoute>>;

export function signalFor(station: Station, rx: LatLon, at: Date) {
  const r = stationRoute(station, rx);
  if (!r) return undefined;
  const ground = pathPoints(r.tx, rx, 13);
  const sky = ground.map((pt) => skyAt(pt, at));
  const where = `${Math.round(r.km).toLocaleString("en")} km ${compass(r.deg)}`;
  const wayText = describeWay(r);
  const sunText = describeSky(sky);
  const summary = [
    `The transmitter is ${where} of you.`,
    wayText,
    r.outcome?.why,
    r.aim && station.onAir ? beamText(r.aim) : "",
    sunText,
  ]
    .filter(Boolean)
    .join(" ");
  return {
    ...r,
    ground,
    sky,
    where,
    wayText,
    sunText,
    summary,
    sun: sunOverhead(at),
  };
}
export type SignalPath = NonNullable<ReturnType<typeof signalFor>>;
