// What a band is called: the receiver's band menu ("SW2"), the broadcast bands
// ("49 m", "MW") and plain frequencies. Models use all of them.

import config from "../../wellenplan.config.ts";
import type { Band } from "../domain/types.ts";

const presets = config.receiver.presets ?? [];
const bands = config.region.bandPlan;

const norm = (s: string): string =>
  s
    .toLowerCase()
    .replaceAll(/\s+/gu, "")
    .replace(/^band/u, "")
    .replace(/bands?$/u, "");

const KINDS: Readonly<Record<string, Band["kind"]>> = {
  lw: "lw",
  longwave: "lw",
  mw: "mw",
  mediumwave: "mw",
  sw: "sw",
  shortwave: "sw",
  fm: "fm",
  ukw: "fm",
  ham: "ham",
  amateur: "ham",
};

/** A frequency, or the stretch an activity fills, with the band it is listed under. */
export interface InBand {
  readonly fromKhz: number;
  readonly toKhz: number;
  readonly band: Band;
}
type BandTest = (x: InBand) => boolean;

const inRange =
  (from: number, to: number): BandTest =>
  (x) =>
    x.toKhz >= from && x.fromKhz <= to;

const metres = (b: Band): number => (b.kind === "sw" ? Number.parseInt(b.label, 10) : Number.NaN);

/** One name; several tests when it means several things ("15 m" is a radio band and a broadcast band). */
const testsFor = (name: string): BandTest[] => {
  const q = norm(name);
  const kind = KINDS[q];
  const tests: BandTest[] = [
    ...presets.filter((p) => norm(p.label) === q).map((p) => inRange(p.fromKhz, p.toKhz)),
    ...bands
      .filter((b) => b.kind === kind || norm(b.label) === q || b.id === q)
      .map(
        (b): BandTest =>
          (x) =>
            x.band.id === b.id,
      ),
  ];
  if (tests.length > 0) return tests;
  // "5900-6200", "5.9 to 6.2 MHz", "41-90 m", "6180 kHz", "49"
  const m = /^(\d+(?:\.\d+)?)(?:m|khz|mhz)?(?:(?:-|–|to|bis)(\d+(?:\.\d+)?))?(m|khz|mhz)?$/u.exec(
    q,
  );
  if (!m) return [];
  const a = Number(m[1]);
  const b = m[2] === undefined ? a : Number(m[2]);
  const [lo, hi] = a < b ? [a, b] : [b, a];
  if (q.endsWith("mhz")) return [inRange(lo * 1000, hi * 1000)];
  if (hi >= 145) return [inRange(lo, hi)];
  return bands
    .filter((x) => metres(x) >= lo && metres(x) <= hi)
    .map(
      (x): BandTest =>
        (y) =>
          y.band.id === x.id,
    );
};

/** A test for a band name or several ("SW2", "49 m and 41 m"); undefined when no part is known. */
export const bandTest = (query: string): BandTest | undefined => {
  const tests = [query, ...query.split(/[,;/+]|\band\b/u)].flatMap(testsFor);
  return tests.length > 0 ? (x) => tests.some((t) => t(x)) : undefined;
};

/** The names to tell a model about. */
export const BAND_NAMES: readonly string[] = [
  ...new Set([
    ...presets.map((p) => p.label),
    ...bands.filter((b) => b.kind !== "ham" && b.id !== "sw-other").map((b) => b.label),
  ]),
];
