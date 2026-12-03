// Antenna sizes: where a rod or a dipole is tuned to a frequency, below which
// size it is only a capacitive probe, and the calculated level against size
// for the two kinds of antenna socket. Pure. docs/planner/how-we-calculate.md#antenna-size describes these
// rules and must stay in sync.

/**
 * What the receiver's antenna socket is. "matched" (50 or 75 ohms): an antenna
 * works best at its tuned size. "high-impedance": the socket measures voltage
 * and does not tune an antenna by its length, so for an antenna directly on it
 * more length is more voltage.
 */
export type AntennaInput = "high-impedance" | "matched";

/** A kind of antenna whose size can be chosen for a frequency. */
export interface AntennaDesign {
  readonly id: string;
  readonly label: string;
  /** What the size measures, as a form label: "Full length", "Tip to tip". */
  readonly sizeLabel: string;
  /** The antenna at its largest, inside a sentence: "fully out", "at full size". */
  readonly fullWord: string;
  /** The tuned size in words: "a quarter wave", "a half wave". */
  readonly tunedWord: string;
  /** Equal parts the size is split into: a dipole has two sides. */
  readonly parts: number;
  /** Sits directly on the antenna socket, so the socket's kind (AntennaInput) matters. */
  readonly direct: boolean;
  /** Size at which it is tuned to this frequency, cm. */
  tunedCm(khz: number): number;
  /** Below this size it is electrically short, only a capacitive probe, cm. */
  probeBelowCm(khz: number): number;
  /** Whether the socket's kind leaves this design a best size: the tuned one. */
  hasSweetSpot(input: AntennaInput): boolean;
  /**
   * Calculated level against the tuned size, dB, not below FLOOR_DB. With a
   * sweet spot: 0 at the tuned size, lower on both sides. Without: the voltage
   * at the socket, rising with the size.
   */
  levelDb(cm: number, khz: number, input: AntennaInput): number;
  /** The curves' approximations hold up to this size, cm. */
  curveMaxCm(khz: number): number;
}

/** An antenna the listener owns. */
export interface Antenna {
  readonly id: string;
  readonly label: string;
  readonly design: AntennaDesign;
  /** Its largest size in cm: the rod fully out, the dipole tip to tip. */
  readonly maxCm: number;
}

/**
 * "probe": even at its largest it is a capacitive probe on this frequency.
 * "untuned": past the probe limit, on a socket that leaves it no sweet spot.
 * "short": the tuned size is the sweet spot, but out of reach.
 * "tuned": the tuned size is the sweet spot and within reach.
 */
export type AntennaRegime = "probe" | "untuned" | "short" | "tuned";

export interface AntennaAdvice {
  readonly regime: AntennaRegime;
  readonly tunedCm: number;
  readonly probeBelowCm: number;
  /** The size to set, cm: the tuned size in the "tuned" regime, else the largest. */
  readonly setCm: number;
}

/** A quarter-wave arm in cm is this divided by the frequency in kHz (71.5 m at 1 MHz). */
export const QUARTER_WAVE_CM_KHZ = 7_150_000;
/** An arm shorter than a tenth of the wavelength is a capacitive probe (30 m at 1 MHz). */
export const PROBE_CM_KHZ = 3_000_000;
/** Within this share of the tuned size the antenna counts as tuned. */
export const TUNED_TOLERANCE = 0.03;
/** The curves are not followed below this level. */
export const FLOOR_DB = -40;
/** The curves hold up to this multiple of the tuned size. */
const CURVE_MAX = 1.6;
/** Free-space wavelength in cm is this divided by the frequency in kHz. */
const WAVE_CM_KHZ = 30_000_000;

/** Feed-point resistance of a thin dipole, ohms, by its electrical half-length in radians. */
const resistance = (g: number): number =>
  g < Math.PI / 4 ? 20 * g * g : g < Math.PI / 2 ? 24.7 * g ** 2.5 : 11.14 * g ** 4.17;

/**
 * Level of one arm against its tuned length, dB, into a load that matches the
 * tuned arm. `ratio`: length over tuned length. `slender`: length over radius.
 */
function matchedDb(ratio: number, slender: number): number {
  const g = (Math.PI / 2) * Math.min(Math.max(ratio, 0.01), CURVE_MAX);
  const r = resistance(g);
  const x = (-120 * (Math.log(slender) - 1)) / Math.tan(g);
  const load = resistance(Math.PI / 2);
  const share = (4 * r * load) / ((r + load) ** 2 + x * x);
  return Math.max(FLOOR_DB, 10 * Math.log10(share));
}

/**
 * Open-circuit voltage of one arm against an arm of the tuned length, dB: the
 * effective height (wavelength / 2 pi) x tan(pi x length / wavelength).
 * `waves`: length over wavelength.
 */
function voltageDb(waves: number, tunedWaves: number): number {
  const height = (w: number) => Math.tan(Math.PI * Math.min(w, CURVE_MAX * tunedWaves));
  return Math.max(FLOOR_DB, 20 * Math.log10(height(waves) / height(tunedWaves)));
}

/**
 * A design made of straight arms that are tuned at a quarter wave each: one
 * arm against ground (a rod), two arms in a line (a dipole).
 * @param d.slender an arm's tuned length over its radius; thinner arms tune more sharply.
 */
export function resonantDesign(
  d: Pick<AntennaDesign, "id" | "label" | "sizeLabel" | "fullWord" | "tunedWord" | "direct"> & {
    arms: 1 | 2;
    slender: number;
  },
): AntennaDesign {
  const tunedCm = (khz: number) => (d.arms * QUARTER_WAVE_CM_KHZ) / khz;
  // A design on a cable is terminated at the radio: matched, whatever the socket.
  const hasSweetSpot = (input: AntennaInput) => !d.direct || input === "matched";
  return {
    id: d.id,
    label: d.label,
    sizeLabel: d.sizeLabel,
    fullWord: d.fullWord,
    tunedWord: d.tunedWord,
    direct: d.direct,
    parts: d.arms,
    tunedCm,
    probeBelowCm: (khz) => (d.arms * PROBE_CM_KHZ) / khz,
    hasSweetSpot,
    levelDb: (cm, khz, input) =>
      hasSweetSpot(input)
        ? matchedDb(cm / tunedCm(khz), d.slender)
        : voltageDb((cm / d.arms) * (khz / WAVE_CM_KHZ), QUARTER_WAVE_CM_KHZ / WAVE_CM_KHZ),
    curveMaxCm: (khz) => CURVE_MAX * tunedCm(khz),
  };
}

/** A telescopic rod on the radio's socket: one arm, about 5 mm thick. */
export const ROD: AntennaDesign = resonantDesign({
  id: "rod",
  label: "Telescopic rod",
  sizeLabel: "Full length",
  fullWord: "fully out",
  tunedWord: "a quarter wave",
  direct: true,
  arms: 1,
  slender: 300,
});

/** A half-wave dipole of two rods or wires in a line, on a cable. */
export const DIPOLE: AntennaDesign = resonantDesign({
  id: "dipole",
  label: "Dipole",
  sizeLabel: "Tip to tip",
  fullWord: "at full size",
  tunedWord: "a half wave",
  direct: false,
  arms: 2,
  slender: 300,
});

type Owned = Omit<Antenna, "design">;
export const rod = (a: Owned): Antenna => ({ ...a, design: ROD });
export const dipole = (a: Owned): Antenna => ({ ...a, design: DIPOLE });

/** What to set an antenna to for a frequency, on a socket of the given kind. */
export function adviseAntenna(a: Antenna, khz: number, input: AntennaInput): AntennaAdvice {
  const tunedCm = a.design.tunedCm(khz);
  const probeBelowCm = a.design.probeBelowCm(khz);
  const regime: AntennaRegime =
    a.maxCm < probeBelowCm
      ? "probe"
      : !a.design.hasSweetSpot(input)
        ? "untuned"
        : a.maxCm < tunedCm * (1 - TUNED_TOLERANCE)
          ? "short"
          : "tuned";
  return {
    regime,
    tunedCm,
    probeBelowCm,
    setCm: regime === "tuned" ? Math.min(a.maxCm, tunedCm) : a.maxCm,
  };
}
