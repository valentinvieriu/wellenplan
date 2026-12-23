// Where is the Sun? A compact version of the standard NOAA/Meeus formulas.
// Accurate to about 0.1 degree, far better than the ionosphere deserves.

const RAD = Math.PI / 180;

/** Where the sun stands straight overhead. */
export function sunOverhead(at: Date): { lat: number; lon: number } {
  const jd = at.getTime() / 86400000 + 2440587.5;
  const n = jd - 2451545.0;
  const L = 280.46 + 0.9856474 * n;
  const g = (357.528 + 0.9856003 * n) * RAD;
  const lambda = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const eps = (23.439 - 0.0000004 * n) * RAD;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lambda));
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda));
  const gmst = (280.46061837 + 360.98564736629 * n) * RAD;
  return { lat: dec / RAD, lon: (((((ra - gmst) / RAD + 180) % 360) + 360) % 360) - 180 };
}

/** Sun's elevation above the horizon in degrees (no refraction), at a place and time. */
export function solarElevationDeg(lat: number, lon: number, at: Date): number {
  const sun = sunOverhead(at);
  const dec = sun.lat * RAD;
  const lha = (lon - sun.lon) * RAD;
  const s =
    Math.sin(lat * RAD) * Math.sin(dec) + Math.cos(lat * RAD) * Math.cos(dec) * Math.cos(lha);
  return Math.asin(Math.max(-1, Math.min(1, s))) / RAD;
}

export interface SunTimes {
  sunrise?: Date;
  sunset?: Date;
  /** Civil twilight begins (sun rises through -6 degrees). */
  dawn?: Date;
  /** Civil twilight ends (sun sets through -6 degrees). */
  dusk?: Date;
}

/**
 * Sun events for the local solar day containing `day` (the 24 h that start at
 * local solar midnight). Missing fields mean the event does not happen
 * (polar day or night).
 */
export function sunTimes(lat: number, lon: number, day: Date): SunTimes {
  const utcMidnight = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate());
  const start = utcMidnight - (lon / 15) * 3600000;
  const stepMs = 5 * 60000;
  const out: SunTimes = {};
  const cross = (limit: number, rising: boolean): Date | undefined => {
    let prev = solarElevationDeg(lat, lon, new Date(start)) - limit;
    for (let t = start + stepMs; t <= start + 86400000; t += stepMs) {
      const cur = solarElevationDeg(lat, lon, new Date(t)) - limit;
      if (rising ? prev < 0 && cur >= 0 : prev >= 0 && cur < 0) {
        return new Date(t - stepMs + (stepMs * -prev) / (cur - prev));
      }
      prev = cur;
    }
    return undefined;
  };
  out.sunrise = cross(-0.833, true);
  out.sunset = cross(-0.833, false);
  out.dawn = cross(-6, true);
  out.dusk = cross(-6, false);
  return out;
}
