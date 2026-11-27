// Calendar lanes and unscheduled activity (amateur voice, weather RTTY).

import type { Activity, Band, Conditions, Mode, Place, PredictionSample, Window } from "./types.ts";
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
 * beacon gap there is no lane.
 */
export function bandFor(khz: number): Band | undefined {
  if (khz >= 87500 && khz <= 108000) return byId("fm");
  for (const b of BANDS) {
    if (b.kind === "sw" && b.id !== "sw-other" && khz >= b.fromKhz && khz <= b.toKhz) return b;
  }
  if (khz >= 148 && khz <= 283) return byId("lw");
  if (khz >= 526 && khz <= 1710) return byId("mw");
  if (khz >= 1607 && khz <= 29999) return byId("sw-other");
  return undefined;
}

interface ActivityDef {
  id: string;
  band: Band;
  label: string;
  fromKhz: number;
  toKhz: number;
  mode: Mode;
  note: string;
  /** Typical path used for scoring. */
  path: { km: number } | { lat: number; lon: number };
  /** Frequency used for scoring, kHz. */
  scoreKhz: number;
}

const PINNEBERG = { lat: 53.67, lon: 9.8 };

function defs(): ActivityDef[] {
  const NOTE = "Activity, not a schedule: stations come and go.";
  return [
    {
      id: "act-ham-80",
      band: byId("ham-80"),
      label: "Amateur voice (evening, regional)",
      fromKhz: 3650,
      toKhz: 3750,
      mode: "LSB",
      note: `${NOTE} Regional chats on 80 m, scored for a typical path of about 800 km.`,
      path: { km: 800 },
      scoreKhz: 3700,
    },
    {
      id: "act-ham-40",
      band: byId("ham-40"),
      label: "Amateur voice",
      fromKhz: 7100,
      toKhz: 7200,
      mode: "LSB",
      note: `${NOTE} 40 m voice, scored for a typical path of about 800 km.`,
      path: { km: 800 },
      scoreKhz: 7150,
    },
    {
      id: "act-ham-20",
      band: byId("ham-20"),
      label: "Amateur voice/SSTV 14230",
      fromKhz: 14150,
      toKhz: 14350,
      mode: "USB",
      note: `${NOTE} 20 m is a daytime and evening DX band; SSTV is usually around 14230 kHz. Scored for about 2500 km.`,
      path: { km: 2500 },
      scoreKhz: 14250,
    },
    ...[4583, 7646, 10100.8].map((khz): ActivityDef => ({
      id: `act-dwd-${khz}`,
      band: bandFor(khz) ?? byId("sw-other"),
      label: "DWD weather RTTY",
      fromKhz: khz,
      toKhz: khz,
      mode: "USB",
      note: `${NOTE} Deutscher Wetterdienst, Pinneberg. Radioteletype weather charts and reports. The radio's RTTY decoder needs a tuning offset: the firmware refers to 4581.82 kHz USB for the 4583 kHz channel.`,
      path: PINNEBERG,
      scoreKhz: khz,
    })),
  ];
}

/** Activity blocks spanning the window, with a prediction every stepMin minutes. */
export function buildActivities(
  rx: Place,
  window: Window,
  conditions: Conditions,
  stepMin = 30,
): Activity[] {
  const step = Math.max(1, stepMin) * 60000;
  const from = window.from.getTime();
  const to = window.to.getTime();
  return defs().map((a) => {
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
      band: a.band,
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
