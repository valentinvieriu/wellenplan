// The listener's antennas: the configured list with the listener's own sizes,
// and the sentences the planner shows for one antenna on one frequency.

import type { Antenna, AntennaAdvice, AntennaInput } from "../domain/antenna.ts";

/** What the listener changed, as stored in the browser. */
export interface AntennaSettings {
  /** The antenna in use; the first configured one when absent or unknown. */
  readonly id?: string;
  /** Own full sizes in cm by antenna id, replacing the configured ones. */
  readonly sizes?: Readonly<Record<string, number>>;
  /** The socket to calculate for, instead of the receiver profile's. */
  readonly input?: AntennaInput;
}

export const MIN_CM = 5;
export const MAX_CM = 5000;

export const validSize = (cm: unknown): cm is number =>
  typeof cm === "number" && Number.isFinite(cm) && cm >= MIN_CM && cm <= MAX_CM;

/** The configured antennas with the listener's sizes, and the one in use. */
export function withSettings(
  configured: readonly Antenna[],
  settings: AntennaSettings,
): { antennas: Antenna[]; selected: Antenna | undefined } {
  const antennas = configured.map((a) => {
    const cm = settings.sizes?.[a.id];
    return validSize(cm) ? { ...a, maxCm: cm } : a;
  });
  return { antennas, selected: antennas.find((a) => a.id === settings.id) ?? antennas[0] };
}

/** "73 cm", "11.6 m". */
export const fmtSize = (cm: number): string =>
  cm < 300 ? `${Math.round(cm)} cm` : `${(cm / 100).toFixed(1)} m`;

/** "98.5 MHz", "6160 kHz". */
export const fmtFrequency = (khz: number): string =>
  khz >= 30000 ? `${Number((khz / 1000).toFixed(2))} MHz` : `${khz} kHz`;

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export interface AntennaText {
  /** What to do, e.g. "73 cm." */
  readonly set: string;
  readonly why: string;
}

/** The advice in sentences. */
export function adviceText(a: Antenna, advice: AntennaAdvice, khz: number): AntennaText {
  const d = a.design;
  const full = `${capital(d.fullWord)} (${fmtSize(a.maxCm)}).`;
  const at = fmtFrequency(khz);
  const tuned = fmtSize(advice.tunedCm);
  if (advice.regime === "probe")
    return {
      set: full,
      why: `At ${at} this antenna would be tuned at ${tuned}, and below ${fmtSize(advice.probeBelowCm)} it is only a capacitive probe. There is no sweet spot within reach: more length is more signal.`,
    };
  if (advice.regime === "untuned")
    return {
      set: full,
      why: `A high-impedance socket does not tune the antenna by its length, so more length is more voltage. ${capital(d.tunedWord)} at ${at} is ${tuned}: the size a matched socket would want.`,
    };
  if (advice.regime === "short")
    return {
      set: full,
      why: `The tuned size at ${at} is ${tuned} (${d.tunedWord}), more than this antenna has. It is past the probe limit of ${fmtSize(advice.probeBelowCm)}, so its length counts.`,
    };
  const spare = a.maxCm - advice.setCm;
  // A dipole is set side by side: the total is the rounded side, doubled.
  const side = advice.setCm / d.parts;
  const size =
    d.parts > 1
      ? `${fmtSize(Math.round(side) * d.parts)}, ${fmtSize(side)} each side`
      : fmtSize(advice.setCm);
  return {
    set: spare < 1 ? full : `${size}.`,
    why:
      spare < 1
        ? `That is ${d.tunedWord} at ${at} (${tuned}).`
        : `${capital(d.tunedWord)} at ${at}: ${fmtSize(spare)} less than ${d.fullWord}.`,
  };
}
