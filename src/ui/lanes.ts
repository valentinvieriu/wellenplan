// How the schedule views group frequencies. One module, used by both views, so
// the two modes cannot drift apart.
//
// "receiver": the primary groups are the receiver's band-menu presets (the
//   narrowest preset that reaches a frequency); the broadcast band is the
//   secondary label ("between bands" when there is none).
// "bands": the primary groups are the broadcast bands; the preset is the
//   secondary label.

import type { Band, Mode, ReceiverPreset } from "../domain/types.ts";
import { bandFor } from "../domain/bands.ts";
import { presetFor } from "../domain/presets.ts";

export type GroupBy = "receiver" | "bands";

/** A primary group: one chip, one section. */
export interface Lane {
  readonly id: string;
  readonly label: string;
  readonly fromKhz: number;
  readonly toKhz: number;
  readonly kind: "preset" | "band";
  /** The FM lane: its range is shown in MHz. */
  readonly fm: boolean;
  /** A preset that holds only what no narrower preset reaches. */
  readonly catchAll?: boolean;
  /** Bands only: the band's modulation and kind. */
  readonly mode?: Mode;
  readonly bandKind?: Band["kind"];
}

/** The label that goes with a primary group. */
export interface Secondary {
  readonly key: string;
  readonly label: string;
  readonly fromKhz?: number;
  readonly toKhz?: number;
  /** True for a radio preset (drawn as the outlined tag), false for a broadcast band. */
  readonly tag: boolean;
  readonly catchAll?: boolean;
}

export interface Lanes {
  /** The mode actually in effect (falls back to "bands" without presets). */
  readonly by: GroupBy;
  /** Primary groups in menu order (receiver) or the band plan's order (bands). */
  readonly groups: readonly Lane[];
  /**
   * The narrowest primary group a frequency belongs to (the best band to reach it).
   * `band` is the known broadcast band, if any.
   */
  laneOf(khz: number, band?: Band): Lane | undefined;
  /**
   * Every primary group a frequency is listed under. "bands": just its band.
   * "receiver": every preset whose range contains it, as on the radio (MW1 holds
   * all of mediumwave, 7200 to 7300 kHz is under both 40M and SW3, ALL holds
   * everything but FM).
   */
  membersOf(khz: number, band?: Band): readonly Lane[];
  secondaryOf(khz: number, band?: Band): Secondary | undefined;
}

const FM_FROM_KHZ = 64000;

export function buildLanes(opts: {
  bands: readonly Band[];
  presets?: readonly ReceiverPreset[];
  groupBy?: GroupBy;
}): Lanes {
  const { bands, presets } = opts;
  const byReceiver = opts.groupBy !== "bands" && !!presets?.length;

  if (!byReceiver) {
    const groups: Lane[] = bands.map((b) => ({
      id: b.id,
      label: b.label,
      fromKhz: b.fromKhz,
      toKhz: b.toKhz,
      kind: "band",
      fm: b.kind === "fm",
      mode: b.mode,
      bandKind: b.kind,
    }));
    const byId = new Map(groups.map((g) => [g.id, g]));
    return {
      by: "bands",
      groups,
      laneOf: (khz, band) => byId.get((band ?? bandFor(khz))?.id ?? ""),
      membersOf(khz, band) {
        const l = byId.get((band ?? bandFor(khz))?.id ?? "");
        return l ? [l] : [];
      },
      secondaryOf(khz) {
        const p = presetFor(presets, khz);
        return p
          ? {
              key: p.label,
              label: p.label,
              fromKhz: p.fromKhz,
              toKhz: p.toKhz,
              tag: true,
              catchAll: p.catchAll,
            }
          : undefined;
      },
    };
  }

  const groups: Lane[] = presets.map((p, i) => ({
    id: `preset:${p.index ?? i}`,
    label: p.label,
    fromKhz: p.fromKhz,
    toKhz: p.toKhz,
    kind: "preset",
    fm: p.fromKhz >= FM_FROM_KHZ,
    catchAll: p.catchAll,
  }));
  const byPreset = new Map(presets.map((p, i) => [p, groups[i]]));
  return {
    by: "receiver",
    groups,
    laneOf(khz) {
      const p = presetFor(presets, khz);
      return p ? byPreset.get(p) : undefined;
    },
    membersOf: (khz) => groups.filter((g) => khz >= g.fromKhz && khz <= g.toKhz),
    secondaryOf(khz, band) {
      const b = band && band.id !== "sw-other" ? band : bandFor(khz);
      if (b && b.id !== "sw-other") {
        return { key: b.id, label: b.label, fromKhz: b.fromKhz, toKhz: b.toKhz, tag: false };
      }
      return { key: "between", label: "between bands", tag: false };
    },
  };
}
