// Shared contract for the Evening Planner. Every module (data, propagation,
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

/** One line of the EiBi CSV (sked-Xzz.csv), normalised. */
export interface Broadcast {
  /** Stable within one dataset: the CSV row index as a string. */
  readonly id: string;
  readonly khz: number;
  /** Minutes after 00:00 UTC, 0..1439. */
  readonly startUtc: number;
  /** Minutes after 00:00 UTC, 1..1440. If endUtc <= startUtc the broadcast crosses midnight UTC. */
  readonly endUtc: number;
  /** Raw days field ("", "Mo-Fr", "1245", "Sa", "irr", "alt", "test", ...). */
  readonly days: string;
  /** ITU code of the station's home country. */
  readonly country: string;
  readonly station: string;
  /** EiBi language code ("E", "M", "-TS", ...). */
  readonly language: string;
  /** EiBi target-area code ("Eu", "WEu", "CHN", ...). */
  readonly target: string;
  /** Raw transmitter-site remark ("b", "/RUS-s", "/UZB", ""). */
  readonly siteRemark: string;
  /** Key into EibiDataset.sites, resolved at build time; undefined if unknown. */
  readonly siteKey?: string;
  /** True when siteKey is a best guess (country default or centroid), not an explicit site code. */
  readonly siteGuessed?: boolean;
  /** EiBi persistence code (entry #9). */
  readonly persistence: number;
  /** MMDD, only meaningful for persistence 6. */
  readonly validFrom?: string;
  readonly validTo?: string;
  /** "MMYY" from the [brackets] in entry #11: last reported heard. */
  readonly lastHeard?: string;
}

export interface Codes {
  readonly languages: Readonly<Record<string, string>>;
  readonly countries: Readonly<Record<string, string>>;
  readonly targets: Readonly<Record<string, string>>;
}

/** What scripts/fetch-eibi.ts writes to docs/public/data/eibi.json. */
export interface EibiDataset {
  /** "B26" */
  readonly season: string;
  /** ISO timestamp of the download. */
  readonly fetched: string;
  readonly sourceUrl: string;
  /** SHA-256 of the raw CSV + README bytes; the script skips rewriting when unchanged. */
  readonly sourceHash?: string;
  readonly broadcasts: readonly Broadcast[];
  readonly sites: Readonly<Record<string, Site>>;
  readonly codes: Codes;
}

/** A local FM station (static list, no schedule: on air around the clock). */
export interface FmStation {
  readonly mhz: number;
  readonly name: string;
  readonly note?: string;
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

/** Live conditions; every field optional because every fetch can fail. */
export interface Conditions {
  /** 10.7 cm solar flux (SFI), NOAA SWPC. */
  readonly sfi?: number;
  /** Latest planetary K index, NOAA SWPC. */
  readonly kp?: number;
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
  readonly level: Level;
  readonly reasons: readonly Reason[];
  readonly distanceKm?: number;
  readonly bearingDeg?: number;
  /** Fraction of the great-circle path in darkness, 0..1. */
  readonly darkness?: number;
  /** Estimated maximum usable frequency on the path, kHz. */
  readonly mufKhz?: number;
}

/** A prediction at one moment inside a broadcast. */
export interface PredictionSample {
  readonly at: Date;
  readonly prediction: Prediction;
}

/** The planning window the UI shows ("this evening"). */
export interface Window {
  readonly from: Date;
  readonly to: Date;
}

/** A broadcast that is on air inside the window, with predictions along it. */
export interface Slot {
  readonly broadcast: Broadcast;
  readonly band: Band;
  /** Clipped to the window. */
  readonly from: Date;
  readonly to: Date;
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
  readonly dataset: EibiDataset;
  readonly slots: readonly Slot[];
  readonly activities: readonly Activity[];
  readonly fm: readonly FmStation[];
  /** The slot open in the detail drawer, if any. */
  readonly focus?: Slot;
}

// ---------------------------------------------------------------------------
// Wellenplan: types shared by ports and adapters. The EiBi-shaped Broadcast and
// EibiDataset above are being replaced by the normalized schedule below; the
// ingest refactor removes them.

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
  | "site-unknown"
  | (string & {});

/** One broadcast in a schedule source's normalized output. No source-specific codes. */
export interface NormalizedBroadcast {
  readonly khz: number;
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
  readonly status?: "irregular" | "test" | "tentative";
  readonly station: string;
  /** Language key into labels.lang. */
  readonly lang: string;
  /** Home country key into labels.country. */
  readonly country: string;
  /** Target key into labels.target, plus region tags it covers (e.g. "Eu", "CEu"). */
  readonly target: { readonly key: string; readonly tags: readonly string[] };
  readonly siteKey?: string;
  readonly siteGuessed?: boolean;
  /** YYYY-MM: last reported heard. */
  readonly lastHeard?: string;
}

export interface NormalizedSchedule {
  readonly broadcasts: readonly NormalizedBroadcast[];
  readonly sites: Readonly<Record<string, Site>>;
  readonly labels: {
    readonly lang: Readonly<Record<string, string>>;
    readonly country: Readonly<Record<string, string>>;
    readonly target: Readonly<Record<string, string>>;
  };
}

/** Attribution for a data source, shown on the Sources page and in the UI. */
export interface SourceMeta {
  readonly name: string;
  readonly url: string;
  readonly licence: string;
  readonly attribution?: string;
}

/** One local FM station in a region file. */
export interface FmEntry {
  readonly mhz: number;
  readonly name: string;
  readonly site?: string;
  readonly lat?: number;
  readonly lon?: number;
  readonly erpKw?: number;
  /** Where the entry comes from: an official table, decoded RDS, the owner's scan, or unknown. */
  readonly verified: "official" | "rds" | "scan" | "unverified";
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
