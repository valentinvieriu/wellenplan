// Which FM stations to show for a place, and what is known about each.
//
// Records (FmEntry) come from three layers, strongest evidence first:
//   1. measured: stations imported from the receiver's own scans (per place)
//   2. curated: region.fm, checked by hand (broadcaster tables)
//   3. listed: build-time ingested public lists (e.g. Wikipedia), a lot of rows
// Some records know the transmitter (site, coordinates, ERP, polarization),
// others only that a station was heard somewhere. `fmFor` merges the records
// of one transmitter into one FmStation: the name from the strongest evidence,
// the transmitter facts from the record that has them.

import type {
  FmEntry,
  FmEvidence,
  FmPolarization,
  FmProximity,
  FmStation,
  FmTransmitter,
  Place,
} from "../domain/types.ts";
import type { RegionConfig } from "../ports/index.ts";
import { bearingDeg, distanceKm } from "../domain/geo.ts";

/**
 * Reach by effective radiated power, in km. A rough "could be received on a
 * portable with a telescopic antenna" radius, generous on purpose:
 *   ERP >= 50 kW -> 180, >= 10 -> 140, >= 1 -> 80, >= 0.1 -> 40, less or unknown -> 30.
 * Curated entries without an ERP keep 120 km: their power is simply not
 * recorded, and they are known to be receivable around there.
 */
const REACH_KM: readonly (readonly [number, number])[] = [
  [50, 180],
  [10, 140],
  [1, 80],
  [0.1, 40],
];
const UNKNOWN_ERP_REACH_KM = 30;
const NO_ERP_CURATED_REACH_KM = 120;

/** A mast within this distance is "near": the same town or the next one. */
export const NEAR_KM = 30;
/** Up to this distance it is "regional": a main site of the area. Beyond, "distant". */
export const REGIONAL_KM = 80;
/** A record that was only heard somewhere counts within this distance of that point. */
const HEARD_RADIUS_KM = NEAR_KM;

/** Same frequency within this MHz counts as the same channel. */
const SAME_CHANNEL_MHZ = 0.05;
/** Two entries closer than this are the same site. */
const SAME_SITE_KM = 10;
/**
 * A farther co-channel transmitter is kept only if its power over distance squared
 * is within 10 dB of the strongest one on that channel (otherwise it is drowned out).
 */
const CO_CHANNEL_RATIO = 0.1;

export function reachKm(e: Pick<FmEntry, "erpKw">, curated: boolean): number {
  if (e.erpKw === undefined) return curated ? NO_ERP_CURATED_REACH_KM : UNKNOWN_ERP_REACH_KM;
  for (const [kw, km] of REACH_KM) if (e.erpKw >= kw) return km;
  return UNKNOWN_ERP_REACH_KM;
}

/** The proximity tier of a transmitter that far away. Distance only; power is shown beside it. */
export function fmProximity(km: number): FmProximity {
  return km <= NEAR_KM ? "near" : km <= REGIONAL_KM ? "regional" : "distant";
}

export const PROXIMITY_LABEL: Record<FmProximity, string> = {
  near: "Nearby",
  regional: "Regional",
  distant: "Distant",
};
/** What each tier means, for tooltips and legends. */
export const PROXIMITY_HINT: Record<FmProximity, string> = {
  near: `Transmitter within ${NEAR_KM} km`,
  regional: `Transmitter ${NEAR_KM} to ${REGIONAL_KM} km away`,
  distant: `Transmitter more than ${REGIONAL_KM} km away`,
};
export const POLARIZATION_LABEL: Record<FmPolarization, string> = {
  h: "Horizontal",
  v: "Vertical",
  m: "Mixed or circular",
};
const VERIFIED_LABEL: Record<FmEntry["verified"], string> = {
  official: "official",
  listed: "listed",
  rds: "RDS",
  scan: "scan, verify by RDS",
  unverified: "unverified",
};
/**
 * The wording for each evidence level: what kind of record it is, and what
 * that kind cannot tell. The only fixed text about a record; its place and
 * source are the record's own fields.
 */
export const EVIDENCE: Record<FmEntry["verified"], { label: string; caveat?: string }> = {
  official: { label: "Broadcaster's frequency table" },
  rds: { label: "Name decoded by RDS" },
  scan: { label: "Found in a scan", caveat: "A scan finds a carrier, not a name." },
  listed: { label: "Public transmitter list", caveat: "Not the broadcaster's own table." },
  unverified: { label: "Unverified" },
};

/** The record's own details: its source, and where it was heard. */
export function evidenceDetail(e: FmEvidence): string {
  const heard =
    e.layer === "measured" ? "on your radio, here" : e.heardAt ? `heard in ${e.heardAt}` : "";
  return [e.source, heard].filter(Boolean).join(" · ");
}

/**
 * Two names for one programme: case, punctuation and bracketed additions aside
 * ("BR-Klassik" = "BR Klassik", "Deutschlandfunk (Dlf)" = "Deutschlandfunk").
 * Regional variants stay apart ("Bayern 1" is not "Bayern 1 Oberbayern").
 */
export function programmeKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Identifies a station in the list for one place (two stations can share a frequency). */
export function fmKey(st: FmStation): string {
  return `${st.mhz.toFixed(2)}|${st.transmitter?.site ?? ""}|${st.name}`;
}

/** One line for a list row: "Ismaning · 18 km · 25 kW · official (br.de)". */
export function fmSummary(st: FmStation): string {
  const t = st.transmitter;
  const top = st.evidence[0];
  return [
    t?.site,
    t ? `${Math.round(t.distanceKm)} km` : "transmitter not known",
    t?.erpKw !== undefined ? `${t.erpKw} kW` : undefined,
    // A scan in the region file is the owner's, one imported here is the listener's.
    (st.verified === "scan" && top?.layer === "measured" ? "your " : "") +
      VERIFIED_LABEL[st.verified] +
      (st.verified === "official" && top?.source ? ` (${top.source})` : ""),
  ]
    .filter(Boolean)
    .join(" · ");
}

/** What `fmFor` needs of the region: its curated records and the box they count in. */
type FmRegion = Pick<RegionConfig, "bounds" | "fm">;

const inBox = (p: Place, r: FmRegion) =>
  p.lat >= r.bounds.south &&
  p.lat <= r.bounds.north &&
  p.lon >= r.bounds.west &&
  p.lon <= r.bounds.east;

const LAYERS = ["measured", "curated", "listed"] as const;

interface Rec {
  readonly e: FmEntry;
  /** Index into LAYERS: 0 measured, 1 curated, 2 listed. */
  readonly rank: number;
}

interface Candidate {
  /** The best rank of its records. */
  rank: number;
  recs: Rec[];
  /** The record the transmitter facts come from, and its distance from the place. */
  tx?: FmEntry;
  km?: number;
}

/**
 * Whose name wins: a decoded RDS name, then the curated one, then the list's.
 * A scan without RDS only knows that there is a carrier, so its label comes last.
 */
const nameRank = (r: Rec) => (r.rank === 0 ? (r.e.verified === "rds" ? 0 : 3) : r.rank);

const sameChannel = (a: FmEntry, b: FmEntry) => Math.abs(a.mhz - b.mhz) < SAME_CHANNEL_MHZ;
const field = (c: Candidate) => (c.tx!.erpKw ?? 1) / Math.max(c.km!, 1) ** 2;

function toStation(c: Candidate, place: Place): FmStation {
  const recs = c.recs.toSorted((a, b) => a.rank - b.rank);
  const byName = recs.toSorted((a, b) => nameRank(a) - nameRank(b));
  // Several programmes can share one transmitter by the hour: all of them name it.
  const names = [
    ...new Map(
      byName
        .filter((r) => nameRank(r) === nameRank(byName[0]))
        .map((r) => [programmeKey(r.e.name), r.e.name]),
    ).values(),
  ];
  const name = names.length <= 2 ? names.join(" / ") : `${names[0]} and ${names.length - 1} more`;
  // The site record first, then any other record with coordinates fills its gaps.
  const sited = c.tx
    ? [c.tx, ...recs.map((r) => r.e).filter((e) => e !== c.tx && e.lat !== undefined)]
    : [];
  const pick = <K extends keyof FmEntry>(k: K) => sited.find((e) => e[k] !== undefined)?.[k];
  let transmitter: FmTransmitter | undefined;
  if (c.tx) {
    const lat = c.tx.lat!;
    const lon = c.tx.lon!;
    const erpKw = pick("erpKw");
    const site = pick("site");
    const polarization = pick("polarization");
    const region = pick("region");
    const siteUrl = sited.find((e) => e.links?.site)?.links?.site;
    transmitter = {
      ...(site ? { site } : {}),
      lat,
      lon,
      ...(erpKw !== undefined ? { erpKw } : {}),
      ...(polarization ? { polarization } : {}),
      ...(region ? { region } : {}),
      ...(siteUrl ? { siteUrl } : {}),
      distanceKm: c.km!,
      bearingDeg: bearingDeg(place.lat, place.lon, lat, lon),
      proximity: fmProximity(c.km!),
      reachKm: reachKm(
        { erpKw },
        c.recs.some((r) => r.rank === 1 && r.e === c.tx),
      ),
    };
  }
  const evidence: FmEvidence[] = recs.map((r) => ({
    layer: LAYERS[r.rank],
    verified: r.e.verified,
    ...(r.e.source ? { source: r.e.source } : {}),
    name: r.e.name,
    ...(r.e.heardAt?.label ? { heardAt: r.e.heardAt.label } : {}),
  }));
  const note = [...new Set(recs.map((r) => r.e.note).filter(Boolean))].join(" ");
  const programmeUrl = recs.find(
    (r) => r.e.links?.programme && programmeKey(r.e.name) === programmeKey(name),
  )?.e.links?.programme;
  return {
    mhz: recs[0].e.mhz,
    name,
    ...(note ? { note } : {}),
    ...(transmitter ? { transmitter } : {}),
    verified: recs[0].e.verified,
    evidence,
    ...(programmeUrl ? { programmeUrl } : {}),
  };
}

/**
 * The FM stations for a place. `measured` are the records imported at this very
 * place: they always count, and coordinates on them are ignored (a scan knows
 * where the radio was, not where the mast is).
 */
export function fmFor(
  region: FmRegion,
  place: Place,
  measured: readonly FmEntry[] = [],
  listed: readonly FmEntry[] = [],
): FmStation[] {
  const sited: Candidate[] = []; // records that know their transmitter, within its reach
  const heard: Rec[] = []; // records that only know the station was received
  const add = (list: readonly FmEntry[], rank: number) => {
    for (const e of list) {
      if (rank > 0 && e.lat !== undefined && e.lon !== undefined) {
        const km = distanceKm(place.lat, place.lon, e.lat, e.lon);
        if (km <= reachKm(e, rank < 2)) sited.push({ rank, recs: [{ e, rank }], tx: e, km });
      } else if (
        rank === 0 ||
        (e.heardAt
          ? distanceKm(place.lat, place.lon, e.heardAt.lat, e.heardAt.lon) <= HEARD_RADIUS_KM
          : inBox(place, region))
      ) {
        heard.push({ e, rank });
      }
    }
  };
  add(measured, 0);
  add(region.fm, 1);
  add(listed, 2);

  // A heard record joins the transmitter on its channel: the one with its name,
  // else the one another heard record already chose, else the strongest there.
  const loose: Candidate[] = [];
  for (const h of heard) {
    const same = sited.filter((c) => sameChannel(c.tx!, h.e));
    const key = programmeKey(h.e.name);
    const target =
      same.find((c) => c.recs.some((r) => programmeKey(r.e.name) === key)) ??
      same.find((c) => c.recs.some((r) => r.e.lat === undefined || r.rank === 0)) ??
      same.reduce<Candidate | undefined>(
        (a, c) => (!a || field(c) > field(a) ? c : a),
        undefined,
      ) ??
      loose.find((c) => sameChannel(c.recs[0].e, h.e));
    if (target) {
      target.recs.push(h);
      target.rank = Math.min(target.rank, h.rank);
    } else loose.push({ rank: h.rank, recs: [h] });
  }

  // Strongest evidence first, then nearest.
  sited.sort((a, b) => a.rank - b.rank || a.km! - b.km!);
  const kept: Candidate[] = [];
  for (const c of sited) {
    const same = kept.filter((k) => sameChannel(k.tx!, c.tx!));
    // The same mast on the same channel is one transmitter: another layer's record
    // of it, or another programme sharing it. One station, more evidence.
    const twin = same.find(
      (k) => distanceKm(k.tx!.lat!, k.tx!.lon!, c.tx!.lat!, c.tx!.lon!) < SAME_SITE_KM,
    );
    if (twin) {
      twin.recs.push(...c.recs);
      continue;
    }
    // Another site on the same channel: drop it when a much stronger one is on it.
    if (same.length && field(c) < Math.max(...same.map(field)) * CO_CHANNEL_RATIO) continue;
    kept.push(c);
  }

  return [...kept, ...loose]
    .map((c) => toStation(c, place))
    .toSorted((a, b) => a.mhz - b.mhz || a.name.localeCompare(b.name));
}

/** Other frequencies in the list that carry the same programme, nearest transmitter first. */
export function sameProgramme(st: FmStation, all: readonly FmStation[]): FmStation[] {
  const key = programmeKey(st.name);
  // The list's placeholder for a transmitter without a programme name is no programme.
  if (key === programmeKey("Unknown programme")) return [];
  return all
    .filter((o) => o !== st && fmKey(o) !== fmKey(st) && programmeKey(o.name) === key)
    .toSorted(
      (a, b) =>
        (a.transmitter?.distanceKm ?? Infinity) - (b.transmitter?.distanceKm ?? Infinity) ||
        a.mhz - b.mhz,
    );
}

/** Other stations in the list on the same channel: they share the frequency and can interfere. */
export function sameChannelAs(st: FmStation, all: readonly FmStation[]): FmStation[] {
  return all.filter((o) => fmKey(o) !== fmKey(st) && Math.abs(o.mhz - st.mhz) < SAME_CHANNEL_MHZ);
}
