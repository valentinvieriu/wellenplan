// The band lists the planner can show. One module, used by the band list, the
// station list and the timeline, so they cannot drift apart.
//
// "receiver": the receiver's own band menu (SW1, SW2 ...), as on its display.
// "bands": the meter bands (49 m, 41 m ...), the same on every radio.
// Each names the other one beside it, so a listener can translate.

import type { Band, ReceiverPreset } from "../domain/types.ts";
import { bandFor } from "../domain/bands.ts";
import { presetFor } from "../domain/presets.ts";

export type GroupBy = "receiver" | "bands";

/** One entry of a band list. */
export interface Lane {
  readonly id: string;
  readonly label: string;
  /** What the other band list calls it: "49 m" beside "SW2", "SW2" beside "49 m". */
  readonly other?: string;
  readonly fromKhz: number;
  readonly toKhz: number;
  /** The FM entry: its range is shown in MHz. */
  readonly fm: boolean;
  /** An amateur band: it holds activity, not scheduled broadcasts. */
  readonly ham: boolean;
  /** Holds every frequency but FM. */
  readonly catchAll: boolean;
}

export interface Lanes {
  /** The list in effect (falls back to "bands" without presets). */
  readonly by: GroupBy;
  /** The catch-all first, then the radio's menu order or the dial's. */
  readonly groups: readonly Lane[];
  /** The narrowest entry a frequency belongs to. `band` is its known band, if any. */
  laneOf(khz: number, band?: Band): Lane | undefined;
  /**
   * Every entry a frequency is listed under. "receiver": every preset whose range
   * contains it, as on the radio. "bands": its band and "All".
   */
  membersOf(khz: number, band?: Band): readonly Lane[];
}

const FM_FROM_KHZ = 64_000;
const isMeterBand = (b: Band) => b.kind !== "ham" && b.id !== "sw-other";

export function buildLanes(opts: {
  bands: readonly Band[];
  presets?: readonly ReceiverPreset[];
  groupBy?: GroupBy;
}): Lanes {
  const { bands, presets } = opts;
  if (opts.groupBy === "bands" || !presets?.length) return bandLanes(bands, presets);

  /** The meter bands a preset covers ("120, 90 m"), or the one it reaches most of. */
  const meterBands = (p: ReceiverPreset): string | undefined => {
    const share = (b: Band) =>
      (Math.min(b.toKhz, p.toKhz) - Math.max(b.fromKhz, p.fromKhz)) / (b.toKhz - b.fromKhz);
    const touched = bands
      .filter((b) => isMeterBand(b) && b.label !== p.label && share(b) > 0)
      .toSorted((a, b) => share(b) - share(a));
    const covered = touched
      .filter((b) => share(b) >= 0.5)
      .toSorted((a, b) => a.fromKhz - b.fromKhz);
    const names = (covered.length ? covered : touched.slice(0, 1)).map((b) => b.label);
    return names.map((n, i) => (i < names.length - 1 ? n.replace(" m", "") : n)).join(", ");
  };
  const byPreset = new Map<ReceiverPreset, Lane>();
  presets.forEach((p, i) =>
    byPreset.set(p, {
      id: `preset:${p.index ?? i}`,
      label: p.label,
      other: p.catchAll ? "every band" : meterBands(p) || undefined,
      fromKhz: p.fromKhz,
      toKhz: p.toKhz,
      fm: p.fromKhz >= FM_FROM_KHZ,
      ham: false,
      catchAll: !!p.catchAll,
    }),
  );
  const groups = [...byPreset.values()].toSorted((a, b) => Number(b.catchAll) - Number(a.catchAll));
  return {
    by: "receiver",
    groups,
    laneOf(khz) {
      const p = presetFor(presets, khz);
      return p && byPreset.get(p);
    },
    membersOf: (khz) => groups.filter((g) => khz >= g.fromKhz && khz <= g.toKhz),
  };
}

function bandLanes(bands: readonly Band[], presets?: readonly ReceiverPreset[]): Lanes {
  const all: Lane = {
    id: "all",
    label: "All",
    other: "every band",
    fromKhz: 0,
    toKhz: 30_000,
    fm: false,
    ham: false,
    catchAll: true,
  };
  const byId = new Map<string, Lane>();
  for (const b of bands) {
    const p = isMeterBand(b) ? presetFor(presets, (b.fromKhz + b.toKhz) / 2) : undefined;
    byId.set(b.id, {
      id: b.id,
      label: b.label,
      other: p && !p.catchAll && p.label !== b.label ? p.label : undefined,
      fromKhz: b.fromKhz,
      toKhz: b.toKhz,
      fm: b.kind === "fm",
      ham: b.kind === "ham",
      catchAll: false,
    });
  }
  const laneOf = (khz: number, band?: Band) => byId.get((band ?? bandFor(khz))?.id ?? "");
  return {
    by: "bands",
    groups: [all, ...byId.values()],
    laneOf,
    membersOf(khz, band) {
      const l = laneOf(khz, band);
      return l?.fm ? [l] : l ? [all, l] : khz <= all.toKhz ? [all] : [];
    },
  };
}

/** "5900 to 6200 kHz", or MHz for FM. */
export const rangeText = (l: Lane): string =>
  l.fm ? `${l.fromKhz / 1000} to ${l.toKhz / 1000} MHz` : `${l.fromKhz} to ${l.toKhz} kHz`;

/**
 * The entry to show after the list changed: of those that share dial range with
 * the old one, the one with the highest `rank`.
 */
export function matchingLane(
  old: Lane | undefined,
  next: Lanes,
  rank: (l: Lane) => number,
): Lane | undefined {
  if (!old) return undefined;
  if (old.catchAll) return next.groups.find((l) => l.catchAll);
  const shares = next.groups.filter(
    (l) => !l.catchAll && !l.ham && l.fromKhz <= old.toKhz && l.toKhz >= old.fromKhz,
  );
  return shares.reduce<Lane | undefined>(
    (best, l) => (best && rank(best) >= rank(l) ? best : l),
    undefined,
  );
}
