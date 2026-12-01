// What our own data says about one frequency of the radio: the schedule's
// broadcasts, the local FM station, a favourite's name. Pure; no Vue, no fetch.

import { bandFor } from "../domain/bands.ts";
import { presetFor } from "../domain/presets.ts";
import { codeName, occurrences, scheduleText } from "../domain/schedule.ts";
import type {
  FmStation,
  ListItem,
  Mode,
  ReceiverPreset,
  RuntimeBroadcast,
  RuntimeSchedule,
} from "../domain/types.ts";

/** One broadcast on a frequency, ready to show. */
export interface InfoBroadcast {
  readonly station: string;
  /** "English", from the schedule's labels. */
  readonly language: string;
  /** Target area, from the schedule's labels. */
  readonly target: string;
  /** "1800–1900 UTC", plus days and dates when not daily. */
  readonly when: string;
  /** Transmitter site name, if the schedule knows it. */
  readonly site?: string;
  readonly onAir: boolean;
}

/** What our data says about one frequency of the radio. */
export interface StationInfo {
  /** The best name: a favourite's label, else the programme on air now, else the first station listed, else the FM station. */
  readonly name?: string;
  /** Where `name` comes from. */
  readonly nameFrom?: "favourite" | "on-air" | "schedule" | "fm";
  /** The broadcast band, e.g. "49 m", "MW", "FM". */
  readonly band?: string;
  /** The receiver's band menu entry, e.g. "SW2", when presets are given. */
  readonly preset?: string;
  /** Broadcasts on this frequency: on air now first, then by start time. Empty for FM. */
  readonly broadcasts: readonly InfoBroadcast[];
  /** The FM station on this channel, if we know one. */
  readonly fm?: {
    readonly name: string;
    readonly site?: string;
    readonly distanceKm?: number;
    readonly erpKw?: number;
  };
  /** One line for a list row, or "". */
  readonly summary: string;
}

export interface InfoSources {
  readonly schedule?: RuntimeSchedule;
  readonly fm?: readonly FmStation[];
  readonly favourites?: readonly ListItem[];
  readonly presets?: readonly ReceiverPreset[];
}

const pad = (n: number) => String(n).padStart(2, "0");
const hhmm = (min: number) => `${pad(Math.floor(min / 60) % 24)}${pad(min % 60)}`;

function whenText(b: RuntimeBroadcast): string {
  const time = `${hhmm(b.startUtc)}–${hhmm(b.endUtc)} UTC`;
  const rest = scheduleText(b);
  return rest === "Daily" ? time : `${time}, ${rest}`;
}

/** Builds the lookup once per set of sources; the returned function is cheap to call per row. */
/** A schedule label without its explanation: "Russian: Russia (137m), …" is "Russian". */
const shortLabel = (label: string): string => label.split(/[:(]/)[0].trim() || label;

export function stationInfoLookup(
  sources: InfoSources,
): (at: { khz: number; mode: Mode }, now: Date) => StationInfo {
  const { schedule, fm = [], favourites = [], presets } = sources;
  const byKhz = new Map<number, RuntimeBroadcast[]>();
  for (const b of schedule?.broadcasts ?? []) {
    const k = Math.round(b.khz);
    const list = byKhz.get(k);
    if (list) list.push(b);
    else byKhz.set(k, [b]);
  }

  return ({ khz, mode }, now) => {
    const isFm = mode === "FM";
    const whole = Math.round(khz);
    const favourite = favourites.find(
      (f) => Math.round(f.khz) === whole && (f.mode === "FM") === isFm,
    );
    const band = bandFor(khz)?.label;
    const preset = presetFor(presets, khz)?.label;

    let broadcasts: InfoBroadcast[] = [];
    let fmInfo: StationInfo["fm"];
    if (isFm) {
      const mhz = khz / 1000;
      let best: FmStation | undefined;
      for (const st of fm) {
        if (Math.abs(st.mhz - mhz) > 0.05) continue;
        if (
          !best ||
          (st.transmitter?.distanceKm ?? Infinity) < (best.transmitter?.distanceKm ?? Infinity)
        )
          best = st;
      }
      if (best) {
        const tx = best.transmitter;
        fmInfo = {
          name: best.name,
          ...(tx?.site ? { site: tx.site } : {}),
          ...(tx ? { distanceKm: tx.distanceKm } : {}),
          ...(tx?.erpKw !== undefined ? { erpKw: tx.erpKw } : {}),
        };
      }
    } else {
      const probe = { from: now, to: new Date(now.getTime() + 1) };
      const merged = new Map<string, InfoBroadcast & { start: number }>();
      for (const b of byKhz.get(whole) ?? []) {
        const row = {
          station: b.station,
          language: b.lang
            .split(",")
            .map((code) => shortLabel(codeName(schedule!.labels.lang, code.trim())))
            .filter(Boolean)
            .join(" + "),
          target: shortLabel(codeName(schedule!.labels.target, b.target.key)),
          when: whenText(b),
          ...(b.siteKey ? { site: schedule!.sites[b.siteKey]?.name ?? b.siteKey } : {}),
          onAir: occurrences(b, probe).length > 0,
          start: b.startUtc,
        };
        const key = [row.station, row.language, row.target, row.when, row.site].join("|");
        const prev = merged.get(key);
        if (prev) merged.set(key, { ...prev, onAir: prev.onAir || row.onAir });
        else merged.set(key, row);
      }
      broadcasts = [...merged.values()]
        .toSorted((x, y) => Number(y.onAir) - Number(x.onAir) || x.start - y.start)
        .map(({ start: _start, ...rest }) => rest);
    }

    const onAir = broadcasts.filter((b) => b.onAir);
    let name: string | undefined;
    let nameFrom: StationInfo["nameFrom"];
    if (favourite?.label) [name, nameFrom] = [favourite.label, "favourite"];
    else if (onAir.length) [name, nameFrom] = [onAir[0].station, "on-air"];
    else if (broadcasts.length) [name, nameFrom] = [broadcasts[0].station, "schedule"];
    else if (fmInfo) [name, nameFrom] = [fmInfo.name, "fm"];

    let summary = "";
    if (isFm) {
      summary = fmInfo
        ? [
            "FM",
            fmInfo.site,
            fmInfo.distanceKm !== undefined ? `${Math.round(fmInfo.distanceKm)} km` : undefined,
          ]
            .filter(Boolean)
            .join(", ")
        : (band ?? "");
    } else if (broadcasts.length === 1) {
      const b = broadcasts[0];
      summary = [`${b.language} to ${b.target}`, b.when, b.onAir ? "on air now" : undefined]
        .filter(Boolean)
        .join(", ");
    } else if (broadcasts.length > 1) {
      summary = `${broadcasts.length} broadcasts`;
      if (onAir.length) summary += `, on air now: ${onAir[0].station} (${onAir[0].language})`;
    } else summary = band ?? "";

    return {
      ...(name ? { name, nameFrom } : {}),
      ...(band ? { band } : {}),
      ...(preset ? { preset } : {}),
      broadcasts,
      ...(fmInfo ? { fm: fmInfo } : {}),
      summary,
    };
  };
}
