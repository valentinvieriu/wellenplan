// Great-circle helpers on a spherical Earth (good to ~0.5 %, plenty for a
// "can I hear it?" estimate).

const R_KM = 6371;
const RAD = Math.PI / 180;

export interface LatLon {
  readonly lat: number;
  readonly lon: number;
}

/** Normalise a longitude to -180..180. */
export function wrapLon(lon: number): number {
  return ((((lon + 180) % 360) + 360) % 360) - 180;
}

/** The Maidenhead grid square, as radio amateurs write a place: "JN58", 1 by 2 degrees. */
export function gridSquare({ lat, lon }: LatLon): string {
  const x = Math.min(359.999, wrapLon(lon) + 180);
  const y = Math.min(179.999, Math.max(0, lat + 90));
  const letter = (i: number) => String.fromCharCode(65 + Math.floor(i));
  return `${letter(x / 20)}${letter(y / 10)}${Math.floor((x % 20) / 2)}${Math.floor(y % 10)}`;
}

/** Shortest distance over the Earth's surface, in km (haversine). */
export function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const p1 = aLat * RAD;
  const p2 = bLat * RAD;
  const dp = (bLat - aLat) * RAD;
  const dl = (bLon - aLon) * RAD;
  const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Initial compass bearing from A to B, degrees clockwise from north (0..360). */
export function bearingDeg(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const p1 = aLat * RAD;
  const p2 = bLat * RAD;
  const dl = (bLon - aLon) * RAD;
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return (Math.atan2(y, x) / RAD + 360) % 360;
}

/** Point a fraction f (0..1) of the way along the great circle from A to B. */
export function intermediatePoint(
  aLat: number,
  aLon: number,
  bLat: number,
  bLon: number,
  f: number,
): LatLon {
  const p1 = aLat * RAD;
  const l1 = aLon * RAD;
  const p2 = bLat * RAD;
  const l2 = bLon * RAD;
  const d = distanceKm(aLat, aLon, bLat, bLon) / R_KM;
  if (d < 1e-9) return { lat: aLat, lon: aLon };
  const sd = Math.sin(d);
  const a = Math.sin((1 - f) * d) / sd;
  const b = Math.sin(f * d) / sd;
  const x = a * Math.cos(p1) * Math.cos(l1) + b * Math.cos(p2) * Math.cos(l2);
  const y = a * Math.cos(p1) * Math.sin(l1) + b * Math.cos(p2) * Math.sin(l2);
  const z = a * Math.sin(p1) + b * Math.sin(p2);
  return { lat: Math.atan2(z, Math.hypot(x, y)) / RAD, lon: Math.atan2(y, x) / RAD };
}

/** n points (n >= 2) evenly spaced along the path, both ends included. */
export function pathPoints(a: LatLon, b: LatLon, n: number): LatLon[] {
  const out: LatLon[] = [];
  const m = Math.max(2, Math.floor(n));
  for (let i = 0; i < m; i++) out.push(intermediatePoint(a.lat, a.lon, b.lat, b.lon, i / (m - 1)));
  return out;
}

/** Where you end up travelling km from A on a given bearing. */
export function destinationPoint(a: LatLon, bearing: number, km: number): LatLon {
  const p1 = a.lat * RAD;
  const l1 = a.lon * RAD;
  const t = bearing * RAD;
  const d = km / R_KM;
  const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(t));
  const l2 =
    l1 +
    Math.atan2(Math.sin(t) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
  return { lat: p2 / RAD, lon: wrapLon(l2 / RAD) };
}
