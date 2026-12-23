// Shared contract for the Planner. Every module (data, propagation,
// UI, assistant) codes against these types. Change them here first.

/** A receiver position. */
export interface Place {
  readonly lat: number;
  readonly lon: number;
  /** Shown in the UI, e.g. "Munich (default)" or "Browser location". */
  readonly label: string;
  readonly source: "default" | "browser" | "manual";
}

/** A transmitter site, from section IV of the EiBi README. */
export interface Site {
  /** "ROU-t", "CHN-k", or "ROU" for a country's only/major site. */
  readonly key: string;
  readonly country: string;
  readonly name: string;
  readonly lat: number;
  readonly lon: number;
}

/** How far the transmitter is from the place: see `fmProximity` in src/app/fm.ts. */
export type FmProximity = "near" | "regional" | "distant";

export type FmPolarization = "h" | "v" | "m";

/** The transmitter behind an FM station, with what follows from the listener's place. */
export interface FmTransmitter {
  readonly site?: string;
  readonly lat: number;
  readonly lon: number;
  readonly erpKw?: number;
  readonly polarization?: FmPolarization;
  /** State (Bundesland) or similar administrative region of the site. */
  readonly region?: string;
  /** A page about the site, if the source links one. */
  readonly siteUrl?: string;
  /** From the place to the mast. */
  readonly distanceKm: number;
  /** Compass bearing from the place to the mast, degrees clockwise from north. */
  readonly bearingDeg: number;
  readonly proximity: FmProximity;
  /** Estimated reach of this transmitter, from its ERP. */
  readonly reachKm: number;
}

/** One record that speaks for an FM station: a scan, a broadcaster's table, a list row. */
export interface FmEvidence {
  /** Where the record comes from: the receiver's own files, the region file, an ingested list. */
  readonly layer: "measured" | "curated" | "listed";
  readonly verified: FmEntry["verified"];
  readonly source?: string;
  /** The programme name as this record has it. */
  readonly name: string;
  /** Where it was received, for records that do not know the transmitter. */
  readonly heardAt?: string;
}

/**
 * A local FM station as the planner shows it for one place (no schedule: on air
 * around the clock). Built by `fmFor` from the FmEntry records of all layers.
 */
export interface FmStation {
  readonly mhz: number;
  readonly name: string;
  /** Hand-written remarks from the records. */
  readonly note?: string;
  /** Absent when only a scan knows the station: it was heard, the mast is unknown. */
  readonly transmitter?: FmTransmitter;
  /** The strongest evidence behind the station. */
  readonly verified: FmEntry["verified"];
  /** Every record merged into this station, strongest first. */
  readonly evidence: readonly FmEvidence[];
  /** A page about the programme, if a source links one. */
  readonly programmeUrl?: string;
}

export type Mode = "AM" | "FM" | "USB" | "LSB";

/** One lane of the calendar. */
export interface Band {
  readonly id: string;
  /** "49 m", "MW", "FM", "80 m ham" */
  readonly label: string;
  readonly kind: "lw" | "mw" | "sw" | "fm" | "ham";
  readonly fromKhz: number;
  readonly toKhz: number;
  readonly mode: Mode;
  /** Tuning step suggestion for the ATS Mini, in kHz. */
  readonly stepKhz: number;
}

/** One entry of a receiver's band menu: a tuning range the user selects on the device. */
export interface ReceiverPreset {
  /** Name as shown on the device, e.g. "SW2". */
  readonly label: string;
  readonly fromKhz: number;
  readonly toKhz: number;
  /** The device's own index for this preset, if its file formats use one. */
  readonly index?: number;
  /** A catch-all range (e.g. "ALL"): used only when no narrower preset contains the frequency. */
  readonly catchAll?: boolean;
}

export interface SpaceWeather {
  /** 10.7 cm solar flux (SFI), NOAA SWPC. */
  readonly sfi?: number;
  /** Latest planetary K index, NOAA SWPC. */
  readonly kp?: number;
  /** Recent three-hour readings, oldest first (ISO UTC). For display only. */
  readonly kpHistory?: readonly { time: string; kp: number }[];
}

/** Live conditions; every field optional because every fetch can fail. */
export interface Conditions extends SpaceWeather {
  /** Hourly local weather for the receiver, Open-Meteo. */
  readonly weather?: readonly WeatherHour[];
  readonly fetched: string;
  /** Human-readable fetch problems, shown in the UI. */
  readonly errors: readonly string[];
}

export interface WeatherHour {
  /** ISO time in UTC. */
  readonly time: string;
  /** WMO weather code. 95-99 = thunderstorm. */
  readonly code: number;
  /** Convective available potential energy, J/kg. */
  readonly cape?: number;
  /** Lightning potential index, J/kg (DWD ICON only). */
  readonly lightningPotential?: number;
  readonly precipitationMm?: number;
  readonly temperatureC?: number;
}

export type Level = "likely" | "possible" | "unlikely";

export interface Reason {
  /** Stable code for filters and tests; the text is for people. */
  readonly code?: ReasonCode;
  /** Signed contribution to the score, roughly -50..+50. */
  readonly effect: number;
  /** Plain sentence: "Path is in darkness: 49 m opens after sunset." */
  readonly text: string;
}

export interface Prediction {
  /** 0..100 */
  readonly score: number;
  /** Starting points, when the model adds up the effects in reasons. */
  readonly baseScore?: number;
  readonly level: Level;
  readonly reasons: readonly Reason[];
  readonly distanceKm?: number;
  readonly bearingDeg?: number;
  /** Fraction of the great-circle path in darkness, 0..1. */
  readonly darkness?: number;
  /** Estimated maximum usable frequency on the path, kHz. */
  readonly mufKhz?: number;
  /** You are in the skip zone: how far from the transmitter the sky wave first comes down, km. */
  readonly skipKm?: number;
}

/** A prediction at one moment inside a broadcast. */
export interface PredictionSample {
  readonly at: Date;
  readonly prediction: Prediction;
  /** The entry being scored, which can change during a continuous transmission. */
  readonly broadcast?: RuntimeBroadcast;
}

/** The planning window the UI shows (the next hours around the selected time). */
export interface Window {
  readonly from: Date;
  readonly to: Date;
}

/** A broadcast that is on air inside the window, with predictions along it. */
export interface Slot {
  readonly broadcast: RuntimeBroadcast;
  readonly band: Band;
  /**
   * Clipped to the window. Entries of one station that follow each other
   * without a gap (a round-the-clock service listed per UTC day) are one slot.
   */
  readonly from: Date;
  readonly to: Date;
  /** When the transmission ends, past the window too; absent when it runs on for a day or more. */
  readonly end?: Date;
  readonly samples: readonly PredictionSample[];
  /** Best sample's score; used for sorting and filtering. */
  readonly best: number;
  readonly bestLevel: Level;
}

/**
 * Unscheduled activity in a band (amateur SSB, utility RTTY): drawn as a
 * hatched block, "activity, not a schedule". Built by bands.ts.
 */
export interface Activity {
  readonly id: string;
  readonly band: Band;
  readonly label: string;
  readonly fromKhz: number;
  readonly toKhz: number;
  readonly mode: Mode;
  readonly note: string;
  readonly from: Date;
  readonly to: Date;
  readonly samples: readonly PredictionSample[];
}

/** What the AI assistant can see. The UI passes a getter returning this. */
export interface AssistantContext {
  readonly place: Place;
  readonly window: Window;
  readonly conditions: Conditions;
  readonly schedule: RuntimeSchedule;
  readonly slots: readonly Slot[];
  readonly activities: readonly Activity[];
  readonly fm: readonly FmStation[];
  /** The slot open in the details panel, if any. */
  readonly focus?: Slot;
  /** The time the listener is looking at; absent means now. */
  readonly at?: Date;
}

// ---------------------------------------------------------------------------
// Wellenplan: types shared by ports and adapters.

export interface Box {
  readonly south: number;
  readonly west: number;
  readonly north: number;
  readonly east: number;
}

/**
 * Stable reason codes, so filters never match on English text.
 * Adapters may add their own codes; the UI only relies on the ones listed.
 */
export type ReasonCode =
  | "target-match"
  | "target-elsewhere"
  | "below-muf"
  | "near-muf"
  | "above-muf"
  | "absorption"
  | "skip-zone"
  | "distance"
  | "groundwave"
  | "night-skywave"
  | "day-absorption-mw"
  | "space-weather"
  | "thunderstorm"
  | "irregular"
  | "heard-recently"
  | "power"
  | "site-unknown"
  | (string & {});

/**
 * What a schedule entry is when it is not an ordinary broadcast: a utility
 * station (weather, coast, aeronautical, navy, number stations), a digital
 * transmission an analogue radio only hears as noise, or a jammer.
 */
export type ServiceKind = "utility" | "digital" | "jammer";

/** UTC hours and, where given, the days on which the start falls. */
export interface AirTime {
  /** Minutes after 00:00 UTC, 0..1439. */
  readonly startUtc: number;
  /** Minutes after 00:00 UTC, 1..1440. endUtc <= startUtc means it crosses midnight UTC. */
  readonly endUtc: number;
  /** Bitmask of UTC weekdays the broadcast starts on: Mon=1, Tue=2, Wed=4 … Sun=64. Absent = every day. */
  readonly utcWeekdays?: number;
  /** Explicit UTC dates (YYYY-MM-DD) for rules a bitmask can't express. When set, only these dates. */
  readonly dates?: readonly string[];
  /** Validity range, inclusive, YYYY-MM-DD. */
  readonly valid?: { readonly from: string; readonly to: string };
}

/** One broadcast in a schedule source's normalized output. No source-specific codes. */
export interface NormalizedBroadcast extends AirTime {
  readonly khz: number;
  readonly status?: "irregular" | "test" | "tentative";
  readonly station: string;
  /** Absent for an ordinary broadcast. */
  readonly service?: ServiceKind;
  /** Language key into labels.lang; several are joined by commas ("D,E"): see `langCodes`. */
  readonly lang: string;
  /** Home country key into labels.country. */
  readonly country: string;
  readonly target: {
    /** Target key into labels.target. */
    readonly key: string;
    /** Region tags for grouping, including any parent regions. */
    readonly tags: readonly string[];
    /** Actual intended areas if different from the grouping tags. */
    readonly areas?: readonly string[];
  };
  readonly siteKey?: string;
  readonly siteGuessed?: boolean;
  /** Registered transmitter power in kW, from a TransmitterSource. Rough for small stations. */
  readonly powerKw?: number;
  /** Power inferred from other registrations near the mast. */
  readonly powerFromSite?: true;
  /** Changes during the broadcast, most specific match first. Outside
   * these hours only the site estimate, if any, applies. */
  readonly transmitterHours?: readonly TransmitterHours[];
  /** Where the antenna points, from the same source: see `Beam`. */
  readonly beam?: Beam;
  /** YYYY-MM: last reported heard. */
  readonly lastHeard?: string;
}

/** The direction of an antenna: degrees clockwise from north, or no main direction. */
export type Beam = number | "all";

export interface TransmitterHours extends AirTime {
  readonly powerKw: number;
  readonly beam?: Beam;
}

/** One registered transmission: a frequency, a time and a site, with its power. */
export interface TransmitterRecord extends TransmitterHours {
  readonly khz: number;
  readonly lat: number;
  readonly lon: number;
  /** ITU country code of the site. */
  readonly country: string;
}

export interface NormalizedSchedule {
  readonly broadcasts: readonly NormalizedBroadcast[];
  /** A register was joined. Missing shortwave power at a given time counts as unlisted. */
  readonly powerListed?: true;
  readonly sites: Readonly<Record<string, Site>>;
  readonly labels: {
    readonly lang: Readonly<Record<string, string>>;
    readonly country: Readonly<Record<string, string>>;
    readonly target: Readonly<Record<string, string>>;
  };
}

/** A normalized broadcast as the browser holds it: with an id, unique across loaded sources. */
export interface RuntimeBroadcast extends NormalizedBroadcast {
  readonly id: string;
}

/** A loaded schedule (one source, or several merged). */
export interface RuntimeSchedule extends NormalizedSchedule {
  /** The source id ("eibi"), or the joined ids of merged sources. */
  readonly id: string;
  readonly broadcasts: readonly RuntimeBroadcast[];
}

/** Attribution for a data source, shown on the Sources page and in the UI. */
export interface SourceMeta {
  readonly name: string;
  readonly url: string;
  readonly licence: string;
  readonly attribution?: string;
}

/**
 * One record about an FM station: a row of a region file, of an ingested
 * transmitter list, or of a scan. Several records can describe one station;
 * `fmFor` merges them into an FmStation.
 */
export interface FmEntry {
  readonly mhz: number;
  readonly name: string;
  /** The transmitter site. `lat` and `lon` are the mast's position, never the listener's. */
  readonly site?: string;
  readonly lat?: number;
  readonly lon?: number;
  /** Effective radiated power, kW. */
  readonly erpKw?: number;
  /** Transmit polarization: horizontal, vertical, or mixed/circular. */
  readonly polarization?: FmPolarization;
  /** State (Bundesland) or similar administrative region of the site. */
  readonly region?: string;
  /** Pages about the programme and the site, if the source links them (absolute URLs). */
  readonly links?: { readonly programme?: string; readonly site?: string };
  /**
   * Where the station was received, for scan and RDS records that do not know
   * the transmitter. Such a record counts around this point and takes its
   * transmitter facts from a record on the same channel that has them.
   */
  readonly heardAt?: { readonly lat: number; readonly lon: number; readonly label?: string };
  /**
   * Where the entry comes from: the broadcaster's table, decoded RDS, the owner's
   * scan, a public reference list (not the broadcaster), or unknown.
   */
  readonly verified: "official" | "rds" | "scan" | "listed" | "unverified";
  /** Short source label, e.g. "br.de", "ETM scan 2026-11". */
  readonly source?: string;
  readonly note?: string;
}

/** Unscheduled activity a region defines (amateur bands, utility RTTY). */
export interface ActivityDef {
  readonly id: string;
  /** Lane id from the band plan. */
  readonly bandId: string;
  readonly label: string;
  readonly fromKhz: number;
  readonly toKhz: number;
  readonly mode: Mode;
  readonly note: string;
  /** A real transmitter, or a typical path length for scoring. */
  readonly path: { readonly lat: number; readonly lon: number } | { readonly km: number };
  /** Frequency used for scoring. */
  readonly scoreKhz: number;
}

/** A receiver-neutral entry of "My list". Exporters turn these into files. */
export interface ListItem {
  /** Dedup key: kind + frequency. */
  readonly key: string;
  readonly kind: "broadcast" | "fm" | "activity";
  /** Always kHz, FM included (95.5 MHz = 95500). */
  readonly khz: number;
  readonly mode: Mode;
  readonly label: string;
}

/** A station read from a receiver's own scan or memory file. */
export interface ImportedStation {
  readonly khz: number;
  readonly mode: Mode;
  readonly label?: string;
  /** Receiver's raw signal reading, not calibrated. */
  readonly level?: number;
  /** RDS PI code (hex) for FM. */
  readonly pi?: string;
}
