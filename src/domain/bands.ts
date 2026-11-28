// Calendar lanes and unscheduled activity (amateur voice, weather RTTY).

import type {
  Activity,
  ActivityDef,
  Band,
  Conditions,
  Mode,
  Place,
  PredictionSample,
  Window,
} from "./types.ts";
import { destinationPoint } from "./geo.ts";
import { predictPath } from "./propagation.ts";

const bc = (id: string, label: string, fromKhz: number, toKhz: number): Band => ({
  id,
  label,
  kind: "sw",
  fromKhz,
  toKhz,
  mode: "AM",
  stepKhz: 5,
});
const ham = (id: string, label: string, fromKhz: number, toKhz: number, mode: Mode): Band => ({
  id,
  label,
  kind: "ham",
  fromKhz,
  toKhz,
  mode,
  stepKhz: 0.1,
});

export const BANDS: readonly Band[] = [
  { id: "fm", label: "FM", kind: "fm", fromKhz: 87500, toKhz: 108000, mode: "FM", stepKhz: 100 },
  { id: "lw", label: "LW", kind: "lw", fromKhz: 148, toKhz: 283, mode: "AM", stepKhz: 9 },
  { id: "mw", label: "MW", kind: "mw", fromKhz: 526, toKhz: 1606, mode: "AM", stepKhz: 9 },
  bc("120m", "120 m", 2300, 2495),
  bc("90m", "90 m", 3200, 3400),
  bc("75m", "75 m", 3900, 4000),
  bc("60m", "60 m", 4750, 5060),
  bc("49m", "49 m", 5900, 6200),
  bc("41m", "41 m", 7200, 7450),
  bc("31m", "31 m", 9400, 9900),
  bc("25m", "25 m", 11600, 12100),
  bc("22m", "22 m", 13570, 13870),
  bc("19m", "19 m", 15100, 15800),
  bc("16m", "16 m", 17480, 17900),
  bc("15m", "15 m", 18900, 19020),
  bc("13m", "13 m", 21450, 21850),
  bc("11m", "11 m", 25670, 26100),
  bc("sw-other", "Other SW", 1607, 29999),
  ham("ham-80", "80 m ham", 3500, 3800, "LSB"),
  ham("ham-40", "40 m ham", 7000, 7200, "LSB"),
  ham("ham-20", "20 m ham", 14000, 14350, "USB"),
];

const byId = (id: string) => BANDS.find((b) => b.id === id)!;

/**
 * The broadcast lane for a frequency (never a ham lane). Exact broadcast bands
 * first, then LW/MW, else "Other SW". Below 148 kHz or in the 283-526 kHz
 * beacon gap there is no lane. Limits come from the BANDS table, so 1607 kHz
 * and up (the radio's MW label ends at 1606) is "Other SW".
 */
export function bandFor(khz: number): Band | undefined {
  const inside = (b: Band) => khz >= b.fromKhz && khz <= b.toKhz;
  const fm = byId("fm");
  if (inside(fm)) return fm;
  for (const b of BANDS) {
    if (b.kind === "sw" && b.id !== "sw-other" && inside(b)) return b;
  }
  for (const id of ["lw", "mw", "sw-other"]) {
    const b = byId(id);
    if (inside(b)) return b;
  }
  return undefined;
}

/** Activity blocks spanning the window, with a prediction every stepMin minutes. */
export function buildActivities(
  defs: readonly ActivityDef[],
  rx: Place,
  window: Window,
  conditions: Conditions,
  stepMin = 30,
): Activity[] {
  const step = Math.max(1, stepMin) * 60000;
  const from = window.from.getTime();
  const to = window.to.getTime();
  return defs.map((a) => {
    const tx = "km" in a.path ? destinationPoint(rx, 45, a.path.km) : a.path;
    const samples: PredictionSample[] = [];
    for (let t = from; t <= to; t += step) {
      const at = new Date(t);
      samples.push({
        at,
        prediction: predictPath({ khz: a.scoreKhz, tx, rx, at, conditions }),
      });
    }
    return {
      id: a.id,
      band: BANDS.find((b) => b.id === a.bandId) ?? byId("sw-other"),
      label: a.label,
      fromKhz: a.fromKhz,
      toKhz: a.toKhz,
      mode: a.mode,
      note: a.note,
      from: window.from,
      to: window.to,
      samples,
    };
  });
}
