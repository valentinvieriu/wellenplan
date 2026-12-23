// The example behind the room in the Learn lesson on signal and noise: made-up
// but typical-looking levels in dBµV, and three rules the caption states. Not
// a measurement and not part of the Planner's model.

/** What the reader can change in the room. */
export interface Room {
  readonly charger: boolean;
  readonly usb: boolean;
  readonly lamp: boolean;
  readonly window: boolean;
  readonly wire: boolean;
}
export type Source = "charger" | "usb" | "lamp";

const STATION = 33;
/** Sky and receiver: what is left when everything at home is off. */
const SKY = 10;
const RADIO = 8;
const HOME: Record<Source, number> = { charger: 29, usb: 24, lamp: 21 };
/** The window is three times as far from charger and lamp; the USB cable comes along. */
const DISTANCE = 10;
/** 3 m of wire lifts everything that comes from outside the radio, station and noise. */
const WIRE = 10;

/** Levels that arrive together: their powers add up. */
const together = (levels: readonly number[]) =>
  10 * Math.log10(levels.reduce((sum, l) => sum + 10 ** (l / 10), 0));

export interface Reading {
  /** RSSI: station and noise together. */
  readonly strength: number;
  /** SNR: the station above the noise. */
  readonly clearness: number;
  /** What an empty frequency would show. */
  readonly floor: number;
  readonly station: number;
  /** The strongest source at home that is still on. */
  readonly loudest: Source | undefined;
}

export function readRoom(room: Room): Reading {
  const wire = room.wire ? WIRE : 0;
  const home = (["charger", "usb", "lamp"] as const)
    .filter((s) => room[s])
    .map((source) => ({
      source,
      level: HOME[source] + wire - (room.window && source !== "usb" ? DISTANCE : 0),
    }))
    .toSorted((a, b) => b.level - a.level);
  const station = STATION + wire;
  const floor = together([SKY + wire, RADIO, ...home.map((h) => h.level)]);
  return {
    strength: Math.round(together([station, floor])),
    clearness: Math.max(0, Math.round(station - floor)),
    floor: Math.round(floor),
    station,
    loudest: home[0]?.source,
  };
}

/** The handbook's rule of thumb for AM: what an SNR sounds like. */
export function inWords(clearness: number): string {
  if (clearness < 4) return "No words";
  if (clearness < 10) return "Words come and go";
  if (clearness < 20) return "You can follow it, with noise";
  return "Comfortable";
}
