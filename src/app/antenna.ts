// The listener's antennas: the configured list with the listener's own sizes,
// and the sentences the planner shows for one antenna on one frequency.

import {
  WAVE_CM_KHZ,
  type Antenna,
  type AntennaAdvice,
  type AntennaInput,
} from "../domain/antenna.ts";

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
  const own = fmtSize(a.maxCm);
  const waves = (a.maxCm * khz) / WAVE_CM_KHZ;
  const inWaves = `${own} is ${waves.toFixed(waves < 1 ? 2 : 1)} wavelengths`;
  const fifth = fmtSize(advice.longerBelowCm);
  if (advice.regime === "probe")
    return {
      set: full,
      why: `At ${at} ${d.tunedWord} would be ${tuned}, and below ${fmtSize(advice.probeBelowCm)} this antenna is only a capacitive probe. It has no best size here: more length is more signal.`,
    };
  if (advice.regime === "longer")
    return {
      set: full,
      why: `At ${at} ${inWaves}, under a fifth of the wave (${fifth}). Up to there a longer antenna gives more signal on a high-impedance socket in nearly every simulated set-up.`,
    };
  if (advice.regime === "open")
    return {
      set: `${full.slice(0, -1)} to start, then try it shorter.`,
      why: `At ${at} ${inWaves}. Up to a fifth of the wave (${fifth}) a longer antenna gives more signal on a high-impedance socket in nearly every simulated set-up. Past that the best length depends on how the radio is held or grounded and on its input circuit, so no calculation here can name it${waves > 0.6 ? "; this long, the antenna also hears in several directions with gaps between them" : ""}. If you can shorten it, compare a few lengths down to ${fifth} on a weak station and keep the one with the better SNR.`,
    };
  if (advice.regime === "short")
    return {
      set: full,
      why: `The best size at ${at} is ${tuned} (${d.tunedWord}), more than this antenna has. It is past the probe limit of ${fmtSize(advice.probeBelowCm)}, so every centimetre counts.`,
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
