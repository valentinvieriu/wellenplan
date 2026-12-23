// Heuristic "can I hear it?" model. This is a rule-of-thumb score, not a
// propagation simulation. Everything is additive: start at 50, add signed
// reasons, clamp to 0..100. >= 65 likely, >= 40 possible, else unlikely.
//
// CONSTANTS (the docs page mirrors these)
//  Path:    7 sample points on the great circle. dark = elev < -6 deg;
//           daylight = elev > 0 (between -6 and 0 counts half).
//  LW/MW (< 1710 kHz):
//    ground-wave reach R = 600 km on LW (< 300 kHz); on MW 300 km at 531 kHz
//                          falling linearly to 150 km at 1710 kHz
//    d < R                 groundwave                      +40
//    R..2R                 ground wave fading: 40 - 75 (d - R)/R  (+40 .. -35)
//    daylight > 0.5        beyond R: the fading ground wave, at least -35
//                          (sky wave absorbed)
//    else (darkness x)     sky wave: +25 to 1500 km, fading to 0 at 3000 km,
//                          -15 beyond; scaled by the dark fraction; the
//                          fading ground wave instead when it scores higher
//  SW (1710..30000 kHz):
//    foF2 (MHz)  = the monthly median of the CCIR maps (ionosphere.ts), by place,
//                  month, hour and solar flux; SFI default 100
//    control pts : midpoint if d <= 4000 km, else 2000 km from each end;
//                  the lowest foF2 wins
//    MUF         = foF2 x hop x margin
//                  hop    = one hop to a layer 300 km up (1 straight up, 2.4 at
//                           1500 km, 3.4 at the horizon, about 3836 km)
//                  margin = 1.15 by day, 1.25 at night (1.2 in twilight) at the
//                           midpoint: signals get through above the plain MUF
//    f / MUF     : <= 0.85 +15, falling in a line to -45 at 1.2 and above
//    over the MUF: skip zone when a longer hop would return f, else it escapes
//    D-layer absorption = -(k x min(1, sun x oblique)), k = 45 (<4 MHz), 30 (<7), 18 (<10), 8 (<15), 3
//                  sun     = mean over the path of sin(elev)^0.75 (0 when the sun is down)
//                  oblique = 1 + min(d, 2000)/2000  (longer hops cross the D layer at a slant)
//    groundwave  : d < 30 km +20
//    distance    : beyond 1000 km, -2.5 per 1000 km, max -25
//    power       : registered 100 kW or more 0, 20 to 99 kW -10, under 20 kW -25,
//                  not in the register -25; nothing when no register was read
//  Beam (SW, when the register has a direction; it replaces the target tags):
//    within 25 deg of you +15, within 60 deg -8, farther off -20
//  Target areas: receiver inside ANY intended area +15; "Glo"/"ALL"/no tags 0;
//    otherwise -8 (-10 when only countries are named and the path is > 3000 km);
//    only unknown tags: -10 beyond 3000 km, else 0.
//    Tag vocabulary: EiBi target codes (Eu, CEu, ME, NAm, ...) and ITU country
//    codes (D, F, ROU, ...). The tables below are generic and keyed by tag.
//  Space weather (SW): Kp >= 5 -15 (path above 55 deg latitude) else -6; Kp 4 -5
//  Local weather: thunderstorm code or lightning potential > 0:
//    -15 (< 10 MHz) / -5; CAPE > 1000 -5 (< 7 MHz)
//  irr/test/tent -10; heard in the last 12 months +5
//  No transmitter site: start at 40 and apply only schedule/report flags.

import type {
  Beam,
  Conditions,
  Level,
  Prediction,
  ReasonCode,
  Reason,
  WeatherHour,
} from "./types.ts";
import type { LatLon } from "./geo.ts";
import { bearingDeg, distanceKm, intermediatePoint, pathPoints } from "./geo.ts";
import { solarElevationDeg } from "./sun.ts";
import { aimAt } from "./beam.ts";
import { HOP_KM, foF2At, hopFactor, hopKm, sunspots } from "./ionosphere.ts";

export interface PathInput {
  khz: number;
  tx?: LatLon;
  rx: LatLon;
  at: Date;
  conditions: Conditions;
  /** Region tags the broadcast is aimed at (EiBi target codes, ITU country codes). */
  targetTags?: readonly string[];
  status?: "irregular" | "test" | "tentative";
  /** YYYY-MM */
  lastHeard?: string;
  /** Registered power, kW; "unlisted" when a register was read and does not have it. */
  powerKw?: number | "unlisted";
  /** Registered direction of the antenna. */
  beam?: Beam;
}

/** lat/lon boxes [latMin, latMax, lonMin, lonMax] for EiBi target-area codes. */
const REGIONS: Record<string, readonly [number, number, number, number]> = {
  Eu: [30, 72, -12, 50],
  WEu: [36, 62, -12, 15],
  CEu: [44, 56, 5, 25],
  EEu: [44, 60, 20, 45],
  SEu: [34, 48, -10, 30],
  SEE: [36, 48, 13, 30],
  NEu: [53, 72, -10, 35],
  ME: [12, 42, 25, 60],
  NAf: [15, 38, -18, 35],
  Af: [-36, 38, -18, 52],
  WAf: [4, 20, -18, 15],
  CAf: [-12, 10, 8, 32],
  EAf: [-12, 18, 28, 52],
  SAf: [-36, -10, 10, 42],
  As: [-10, 55, 25, 150],
  CAs: [35, 55, 50, 90],
  SAs: [5, 38, 60, 95],
  In: [5, 36, 60, 95],
  NIn: [22, 36, 68, 90],
  SIn: [5, 22, 68, 90],
  SEA: [-10, 25, 92, 130],
  FE: [18, 55, 95, 145],
  Sib: [50, 75, 60, 180],
  CIS: [40, 75, 20, 180],
  Cau: [38, 46, 36, 50],
  Tib: [27, 37, 78, 100],
  NAm: [25, 70, -170, -55],
  ENA: [25, 50, -85, -55],
  WNA: [30, 55, -130, -105],
  CNA: [25, 50, -105, -85],
  Am: [-55, 70, -170, -35],
  LAm: [-55, 30, -120, -35],
  SAm: [-55, 12, -82, -35],
  CAm: [8, 22, -93, -77],
  Car: [10, 28, -90, -60],
  Oc: [-48, 0, 110, 180],
  WOc: [-48, 0, 110, 135],
  NOc: [-20, 0, 120, 180],
  SOc: [-48, -25, 110, 180],
  EOc: [-30, 0, 150, 180],
  NAO: [20, 65, -65, -10],
  SAO: [-45, 0, -50, 10],
  WIO: [-30, 10, 40, 80],
};

/** Rough boxes for countries that are common domestic targets (ITU codes). */
const COUNTRIES: Record<string, readonly [number, number, number, number]> = {
  D: [47, 55.5, 5.5, 15.5],
  F: [41, 51.5, -5, 9.5],
  G: [49.5, 60, -8, 2],
  I: [36, 47.5, 6, 19],
  E: [36, 43.8, -9.5, 3.5],
  POR: [36.8, 42.2, -9.6, -6],
  HOL: [50.7, 53.6, 3.3, 7.3],
  BEL: [49.5, 51.5, 2.5, 6.4],
  AUT: [46.3, 49, 9.5, 17.2],
  SUI: [45.8, 47.8, 5.9, 10.5],
  POL: [49, 54.9, 14, 24.2],
  CZE: [48.5, 51.1, 12, 18.9],
  SVK: [47.7, 49.6, 16.8, 22.6],
  HNG: [45.7, 48.6, 16, 22.9],
  ROU: [43.6, 48.3, 20.2, 29.7],
  BUL: [41.2, 44.2, 22.4, 28.6],
  UKR: [44.3, 52.4, 22, 40.2],
  BLR: [51.2, 56.2, 23.2, 32.8],
  FIN: [59.8, 70.1, 20.5, 31.6],
  NOR: [58, 71, 4.5, 31],
  S: [55.3, 69, 11, 24.2],
  DNK: [54.5, 57.8, 8, 15.2],
  GRC: [34.8, 41.8, 19.4, 28.3],
  TUR: [36, 42.1, 26, 44.8],
  SRB: [42.2, 46.2, 18.8, 23],
  HRV: [42.4, 46.6, 13.5, 19.4],
  SVN: [45.4, 46.9, 13.4, 16.6],
  RUS: [41, 70, 28, 180],
  USA: [24, 50, -125, -66],
  CAN: [42, 70, -140, -53],
  CHN: [18, 54, 73, 135],
  IND: [8, 35, 68, 97],
  J: [30, 46, 129, 146],
  AUS: [-44, -10, 112, 154],
  B: [-33, 5, -74, -35],
  ARG: [-55, -22, -73, -53],
  EGY: [22, 32, 25, 35],
  IRN: [25, 40, 44, 63],
};

const LOCAL_WARNING_KM = 3000;

/** Shortwave ground wave: broadcasters send upwards from flat antennas, little runs along the ground. */
export const SW_GROUND_KM = 30;
/** Signals get through this far above the plain MUF (ITU-R P.1240, small stations, spring and autumn). */
export const NIGHT_MARGIN = 1.25;
const DAY_MARGIN = 1.15;

/**
 * What the transmitter's power does to a shortwave score. Classes, not decibels:
 * small stations register their power loosely (0.4 kW appears as 4). 10 kW
 * arrives 14 dB below 250 kW, 1 kW 24 dB, and 24 dB is the whole distance
 * between a clear station and an empty channel.
 */
function powerReason(powerKw: number | "unlisted"): Reason {
  if (powerKw === "unlisted")
    return {
      code: "power",
      effect: -25,
      text: "Power unknown. The score assumes a small transmitter and may underrate this station.",
    };
  if (powerKw < 20)
    return {
      code: "power",
      effect: -25,
      text: "Under 20 kW. The signal may be weak even on an open path.",
    };
  if (powerKw < 100)
    return {
      code: "power",
      effect: -10,
      text: `${powerKw} kW puts this transmitter in the medium power range.`,
    };
  return { code: "power", effect: 0, text: `At ${powerKw} kW there is no low-power penalty.` };
}

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
const inBox = (b: readonly [number, number, number, number], lat: number, lon: number, m = 5) =>
  lat >= b[0] - m && lat <= b[1] + m && lon >= b[2] - m && lon <= b[3] + m;

function levelOf(score: number): Level {
  return score >= 65 ? "likely" : score >= 40 ? "possible" : "unlikely";
}

/** How much the D layer (daytime absorber) is present at a point, 0..1. */
function daylightAt(elev: number): number {
  return elev > 0 ? 1 : elev > -6 ? 0.5 : 0;
}

/**
 * How strongly the D layer absorbs at a point, 0..1: it follows the height of
 * the sun (absorption goes roughly with cos(zenith)^0.75), so a low winter sun
 * absorbs about half as much as a high summer one, and none once it has set.
 */
function absorptionAt(elev: number): number {
  return elev > 0 ? Math.sin((elev * Math.PI) / 180) ** 0.75 : 0;
}

/** Ground-wave reach (km) on LW and MW: longer at lower frequencies. */
export function groundwaveKm(khz: number): number {
  if (khz < 300) return 600;
  return Math.round(150 + 150 * clamp((1710 - khz) / 1180, 0, 1));
}

export const stormRisk = (w: WeatherHour): boolean =>
  (w.code >= 95 && w.code <= 99) || (w.lightningPotential ?? 0) > 0;

export const highCape = (w: WeatherHour): boolean => (w.cape ?? 0) > 1000;

export function nearestWeather(c: Conditions, at: Date) {
  let best: NonNullable<Conditions["weather"]>[number] | undefined;
  let bestDt = 3 * 3600000;
  for (const w of c.weather ?? []) {
    const dt = Math.abs(Date.parse(w.time) - at.getTime());
    if (dt <= bestDt) {
      bestDt = dt;
      best = w;
    }
  }
  return best;
}

function heardRecently(lastHeard: string | undefined, at: Date): boolean {
  const m = /^(\d{4})-(\d{2})$/.exec(lastHeard ?? "");
  if (!m) return false;
  const yy = Number(m[1]);
  const mm = Number(m[2]);
  if (mm < 1 || mm > 12) return false;
  const months = (at.getUTCFullYear() - yy) * 12 + (at.getUTCMonth() + 1 - mm);
  return months >= 0 && months <= 12;
}

const isGlobal = (t: string) => t === "Glo" || t === "ALL";

function targetReason(tags: readonly string[], rx: LatLon, d: number): Reason | undefined {
  const list = tags.map((t) => t.trim()).filter(Boolean);
  if (list.length === 0) return undefined;
  const shown = list.join(", ");
  for (const t of list) {
    const region = REGIONS[t];
    if (region && inBox(region, rx.lat, rx.lon)) {
      return {
        code: "target-match",
        effect: 15,
        text: `Your location falls within the estimated target area for ${t}.`,
      };
    }
    const country = COUNTRIES[t];
    if (country && inBox(country, rx.lat, rx.lon, 2)) {
      return {
        code: "target-match",
        effect: 15,
        text: `You are in or near the target country (${t}).`,
      };
    }
  }
  if (list.some(isGlobal)) return undefined;
  const known = list.filter((t) => REGIONS[t] || COUNTRIES[t]);
  if (known.length === 0) {
    return d > LOCAL_WARNING_KM
      ? { code: "target-elsewhere", effect: -10, text: `Aimed at ${shown}, probably not at you.` }
      : undefined;
  }
  if (known.every((t) => !REGIONS[t]) && d > LOCAL_WARNING_KM) {
    return {
      code: "target-elsewhere",
      effect: -10,
      text: `Aimed at a domestic audience (${shown}), far from you.`,
    };
  }
  return {
    code: "target-elsewhere",
    effect: -8,
    text: `You are outside the scheduled target area (${shown}).`,
  };
}

/** What the antenna's direction does to a shortwave score. Same codes as the target: filters use them. */
function beamReason(beam: number, tx: LatLon, rx: LatLon): Reason {
  const { offDeg, hits } = aimAt(beam, tx, rx);
  const off = Math.round(Math.abs(offDeg));
  if (hits === "at")
    return { code: "target-match", effect: 15, text: "The transmitter's beam points at you." };
  return hits === "beside"
    ? {
        code: "target-elsewhere",
        effect: -8,
        text: `The transmitter's beam passes beside you, ${off}° off.`,
      }
    : {
        code: "target-elsewhere",
        effect: -20,
        text: `The transmitter's beam points away from you, ${off}° off: only a small part reaches you.`,
      };
}

export function predictPath(input: PathInput): Prediction {
  const { khz, tx, rx, at, conditions: c } = input;
  const f = khz / 1000; // MHz
  const reasons: Reason[] = [];
  const add = (code: ReasonCode, effect: number, text: string) =>
    reasons.push({ code, effect, text });

  const irregular = input.status !== undefined;
  const recent = heardRecently(input.lastHeard, at);

  const baseScore = tx ? 50 : 40;
  let score = baseScore;
  if (!tx) {
    add("site-unknown", 0, "Transmitter site unknown, so the path cannot be judged.");
    if (irregular) {
      score -= 10;
      add("irregular", -10, "Irregular or test broadcast: it may not be on air.");
    }
    if (recent) {
      score += 5;
      add("heard-recently", 5, "Reported heard recently.");
    }
    score = clamp(Math.round(score), 0, 100);
    return { baseScore, score, level: levelOf(score), reasons };
  }

  const d = distanceKm(tx.lat, tx.lon, rx.lat, rx.lon);
  const bearing = bearingDeg(rx.lat, rx.lon, tx.lat, tx.lon);
  const pts = pathPoints(tx, rx, 7);
  const elevs = pts.map((p) => solarElevationDeg(p.lat, p.lon, at));
  const darkness = elevs.filter((e) => e < -6).length / elevs.length;
  const daylight = elevs.reduce((s, e) => s + daylightAt(e), 0) / elevs.length;
  const maxLat = Math.max(...pts.map((p) => Math.abs(p.lat)));
  const km = Math.round(d);
  let mufKhz: number | undefined;
  let skipKm: number | undefined;
  const eff = (code: ReasonCode, n: number, text: string) => {
    score += n;
    add(code, n, text);
  };

  if (khz < 1710) {
    // Long/medium wave: ground wave day and night, sky wave only in the dark.
    const name = khz < 300 ? "longwave" : "mediumwave";
    const R = groundwaveKm(khz);
    const t = (d - R) / R;
    const ground = Math.max(-35, Math.round(40 - 75 * t));
    const groundText =
      ground >= 0
        ? `${km} km: the ${name} ground wave still reaches you (reliable to about ${R} km), weaker with distance.`
        : `${km} km is past the ${name} ground wave's reliable reach (about ${R} km).`;
    if (d < R) {
      eff("groundwave", 40, `Only ${km} km away: the ground wave carries it, day or night.`);
    } else if (daylight > 0.5) {
      if (ground > -35) eff(ground >= 0 ? "groundwave" : "day-absorption-mw", ground, groundText);
      else
        eff(
          "day-absorption-mw",
          -35,
          `The ${name} sky wave is absorbed in daylight, and ${km} km is beyond the ground wave.`,
        );
    } else {
      const reach = d <= 1500 ? 25 : d <= 3000 ? 25 * (1 - (d - 1500) / 1500) : -15;
      const scaled = Math.round(reach * (reach > 0 ? Math.max(darkness, 0.3) : 1));
      if (ground > scaled && ground > -35) {
        eff(ground >= 0 ? "groundwave" : "distance", ground, groundText);
      } else if (reach > 0) {
        eff("night-skywave", scaled, `After sunset the ${name} sky wave can travel ${km} km.`);
      } else if (reach < 0) {
        eff("distance", scaled, `${km} km is beyond the usual ${name} sky-wave range.`);
      } else {
        add("night-skywave", 0, `${km} km is at the edge of ${name} sky-wave range.`);
      }
    }
  } else {
    // Shortwave: is the frequency below the MUF, and does the D layer eat it?
    const spots = sunspots(c.sfi ?? 100);
    const mid = intermediatePoint(tx.lat, tx.lon, rx.lat, rx.lon, 0.5);
    const ctrl =
      d <= HOP_KM
        ? [mid]
        : [2000 / d, 1 - 2000 / d].map((q) => intermediatePoint(tx.lat, tx.lon, rx.lat, rx.lon, q));
    const day = daylightAt(solarElevationDeg(mid.lat, mid.lon, at));
    const margin = NIGHT_MARGIN + (DAY_MARGIN - NIGHT_MARGIN) * day;
    const vertical = margin * Math.min(...ctrl.map((p) => foF2At(p, at, spots)));
    const muf = vertical * hopFactor(d);
    mufKhz = Math.round(muf * 1000);
    const upTo = `about ${muf.toFixed(1)} MHz`;
    const ratio = f / muf;
    const points = Math.round(clamp(15 - (60 * (ratio - 0.85)) / 0.35, -45, 15));
    if (ratio <= 0.85)
      eff(
        "below-muf",
        points,
        `The ionosphere supports ${f} MHz on this path (usable up to ${upTo}).`,
      );
    else if (ratio <= 1)
      eff(
        "near-muf",
        points,
        `${f} MHz is close to the maximum usable frequency (${upTo}): marginal.`,
      );
    else {
      const skip = hopKm(f / vertical);
      if (skip <= HOP_KM) {
        skipKm = Math.round(skip);
        eff(
          "skip-zone",
          points,
          `${f} MHz is above the estimated limit of ${upTo}. The first hop may skip past you, landing around ${skipKm} km from the transmitter.`,
        );
      } else
        eff(
          "above-muf",
          points,
          `${f} MHz exceeds the estimated limit of ${upTo}. The signal may pass through the ionosphere.`,
        );
    }

    const k = f < 4 ? 45 : f < 7 ? 30 : f < 10 ? 18 : f < 15 ? 8 : 3;
    const sun = elevs.reduce((s, e) => s + absorptionAt(e), 0) / elevs.length;
    const oblique = 1 + Math.min(d, 2000) / 2000;
    const load = Math.min(1, sun * oblique);
    const absorb = Math.round(load * k);
    if (absorb >= 1)
      eff(
        "absorption",
        -absorb,
        load < 0.6
          ? "Low sun on the path: the D layer absorbs only part of this frequency."
          : "Daylight on the path: the D layer absorbs this frequency.",
      );
    else if (darkness > 0.5) add("absorption", 0, "Path is mostly dark: no daytime absorption.");

    if (d < SW_GROUND_KM) eff("groundwave", 20, `Only ${km} km away: the ground wave helps.`);
    if (d > 1000) {
      const pen = Math.min(25, (2.5 * (d - 1000)) / 1000);
      eff("distance", -Math.round(pen), `${km} km is a long way: more hops, more loss.`);
    }

    if (input.powerKw !== undefined) {
      const p = powerReason(input.powerKw);
      eff(p.code!, p.effect, p.text);
    }

    const kp = c.kp;
    if (kp !== undefined) {
      if (kp >= 5) {
        const polar = maxLat > 55;
        eff(
          "space-weather",
          polar ? -15 : -6,
          polar
            ? `Geomagnetic storm (Kp ${kp}) and the path crosses high latitudes.`
            : `Geomagnetic storm (Kp ${kp}), though the path stays at lower latitudes.`,
        );
      } else if (kp >= 4) {
        eff("space-weather", -5, `Active geomagnetic field (Kp ${kp}).`);
      }
    }
  }

  // Where the antenna really points says more than the name of a target area.
  // "all" does not: a station without a main direction has an audience too.
  const t =
    typeof input.beam === "number" && khz >= 1710
      ? beamReason(input.beam, tx, rx)
      : input.targetTags && targetReason(input.targetTags, rx, d);
  if (t) eff(t.code!, t.effect, t.text);

  const w = nearestWeather(c, at);
  if (w) {
    const lightning = (w.lightningPotential ?? 0) > 0;
    if (stormRisk(w)) {
      const why = lightning
        ? "Lightning is possible near you"
        : "Thunderstorms are forecast near you";
      eff(
        "thunderstorm",
        f < 10 ? -15 : -5,
        `${why}. Expect ${f < 10 ? "strong" : "some"} static.`,
      );
    } else if (highCape(w) && f < 7) {
      eff("thunderstorm", -5, "Thunderstorms possible near you: expect extra static.");
    }
  }
  if (irregular) eff("irregular", -10, "Irregular or test broadcast: it may not be on air.");
  if (recent) eff("heard-recently", 5, "Reported heard recently.");

  score = clamp(Math.round(score), 0, 100);
  return {
    baseScore,
    score,
    level: levelOf(score),
    reasons,
    distanceKm: d,
    bearingDeg: bearing,
    darkness,
    mufKhz,
    ...(skipKm === undefined ? {} : { skipKm }),
  };
}
