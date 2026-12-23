// Does a transmitter's antenna point at the listener? Shortwave broadcasters
// use directional antennas; the register gives the direction of the strongest
// radiation. propagation.ts turns the answer into points.

import { bearingDeg, type LatLon } from "./geo.ts";
import type { Beam } from "./types.ts";

export interface Aim {
  /** Direction of the beam, or "all". */
  readonly beam: Beam;
  /** From the beam's centre to the listener: degrees, clockwise positive, -180..180. 0 for "all". */
  readonly offDeg: number;
  /**
   * "at": inside a typical main lobe. "beside": at its edge, weaker. "away":
   * only what leaks to the sides and back.
   */
  readonly hits: "at" | "beside" | "away";
}

/** Half the width of the main lobe of a common curtain antenna, down to about a tenth of the power. */
const LOBE_DEG = 25;
const EDGE_DEG = 60;

export function aimAt(beam: Beam, tx: LatLon, rx: LatLon): Aim {
  if (beam === "all") return { beam, offDeg: 0, hits: "at" };
  const toYou = bearingDeg(tx.lat, tx.lon, rx.lat, rx.lon);
  const offDeg = ((toYou - beam + 540) % 360) - 180;
  const off = Math.abs(offDeg);
  return { beam, offDeg, hits: off <= LOBE_DEG ? "at" : off <= EDGE_DEG ? "beside" : "away" };
}

export function beamText({ beam, offDeg, hits }: Aim): string {
  if (beam === "all") return "Sends in all directions.";
  const off = Math.round(Math.abs(offDeg));
  if (hits === "at") return off <= 5 ? "Points at you." : `Points at you, ${off}° off its centre.`;
  return hits === "beside"
    ? `Passes beside you, ${off}° off.`
    : `Points away from you, ${off}° off.`;
}
