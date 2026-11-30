// Ports: the interfaces adapters implement. The domain and UI depend only on
// these, never on a concrete source, weather service, radio or LLM provider.
// A fork swaps adapters in wellenplan.config.ts / wellenplan.ingest.ts.
//
// Runtime ports (browser) must not import node:*; build-time ports (ingest) get
// fetch and a file cache from scripts/ingest.ts and must not touch the disk.

import type { LanguageModel } from "ai";
import type {
  ActivityDef,
  Band,
  Box,
  Conditions,
  FmEntry,
  ImportedStation,
  ListItem,
  Mode,
  NormalizedSchedule,
  Place,
  Prediction,
  ReceiverPreset,
  SourceMeta,
  WeatherHour,
  Window,
} from "../domain/types.ts";
import type { LatLon } from "../domain/geo.ts";

// ------------------------------------------------------------- build time

export interface IngestIO {
  readonly fetch: typeof fetch;
  /** The raw file from the last successful download, if any (data/raw/<name>). */
  cached(name: string): Promise<Uint8Array | undefined>;
  /** Store a raw download (data/raw/<name>); the runner hashes what was stored. */
  store(name: string, bytes: Uint8Array): Promise<void>;
  /** Network disabled (--offline): use cached() only. */
  readonly offline: boolean;
  log(message: string): void;
}

/** A remote schedule, fetched and normalized at build time. */
export interface ScheduleSource {
  readonly id: string;
  readonly meta: SourceMeta;
  /** Bump when the parser changes, so outputs rebuild even if the raw files didn't. */
  readonly version: number;
  ingest(io: IngestIO): Promise<{ schedule: NormalizedSchedule; rawHash: string; label?: string }>;
}

/** A remote list of FM transmitters, fetched and normalized at build time. */
export interface StationSource {
  readonly id: string;
  readonly meta: SourceMeta;
  /** Bump when the parser changes, so outputs rebuild even if the raw files didn't. */
  readonly version: number;
  ingest(io: IngestIO): Promise<{ stations: FmEntry[]; rawHash: string; label?: string }>;
}

// ---------------------------------------------------------------- runtime

export interface WeatherPort {
  readonly id: string;
  readonly meta: SourceMeta;
  /** Hourly weather at the receiver covering the window (UTC times). */
  hourly(place: Place, window: Window, signal?: AbortSignal): Promise<WeatherHour[]>;
}

export interface SpaceWeatherPort {
  readonly id: string;
  readonly meta: SourceMeta;
  current(signal?: AbortSignal): Promise<{ sfi?: number; kp?: number }>;
}

/** A path to score: one transmitter, one receiver, one moment. */
export interface PathQuery {
  readonly tx?: LatLon;
  readonly rx: LatLon;
  readonly khz: number;
  readonly at: Date;
  /** Region tags the broadcast is aimed at (from NormalizedBroadcast.target.tags). */
  readonly targetTags?: readonly string[];
  readonly status?: "irregular" | "test" | "tentative";
  /** YYYY-MM */
  readonly lastHeard?: string;
}

export type PathPredictor = (q: PathQuery) => Prediction;

/**
 * Async once per plan (fetch ionosonde data, etc.), then synchronous per sample:
 * the calendar scores thousands of samples.
 */
export interface IonospherePort {
  readonly id: string;
  readonly meta: SourceMeta;
  prepare(ctx: { place: Place; window: Window; conditions: Conditions }): Promise<PathPredictor>;
}

export interface TuningHint {
  readonly stepKhz: number;
  readonly mode: Mode;
  readonly bandwidth?: string;
  /** Receiver-specific lines, e.g. "Band ALL", "AGC on". */
  readonly notes: readonly string[];
}

export interface Exporter {
  readonly id: string;
  readonly label: string;
  readonly filename: string;
  /** Free-form options the dialog can show (e.g. the first memory slot). */
  readonly options?: readonly {
    id: string;
    label: string;
    min?: number;
    max?: number;
    default: number;
  }[];
  build(
    items: readonly ListItem[],
    options?: Record<string, number>,
  ): { text: string; warnings: string[] };
}

export interface Importer {
  readonly id: string;
  readonly label: string;
  /** File input accept attribute, e.g. ".txt". */
  readonly accept: string;
  parse(text: string): ImportedStation[];
}

/** Your radio. The UI never checks which one is configured. */
export interface ReceiverProfile {
  readonly id: string;
  readonly label: string;
  readonly capabilities: {
    readonly ranges: readonly { fromKhz: number; toKhz: number; modes: readonly Mode[] }[];
    readonly memorySlots?: number;
  };
  tuningHint(t: { khz: number; mode: Mode; band: Band }): TuningHint;
  /** The device's band menu, if it has one. The UI shows the preset a frequency falls in. */
  readonly presets?: readonly ReceiverPreset[];
  readonly exporters: readonly Exporter[];
  readonly importers: readonly Importer[];
  /** Short tips the assistant may quote, keyed by mode or topic. */
  readonly assistantTips: Readonly<Record<string, string>>;
  /** A guide page about this radio, if the site has one (e.g. "/receivers/ats-mini-berndt/"). */
  readonly docsPath?: string;
  /**
   * Files worth backing up from the radio's storage (USB drive), as names or
   * simple globs. Used by `vp run backup` (Node only, scripts/radio-backup.ts).
   */
  readonly backup?: { readonly files: readonly string[]; readonly note?: string };
}

export interface AiSettingsLike {
  readonly baseURL: string;
  readonly apiKey?: string;
  readonly model: string;
}

/** An LLM provider the assistant can talk to straight from the browser. */
export interface LlmProvider {
  readonly id: string;
  readonly label: string;
  readonly needsKey: boolean;
  readonly defaultBaseURL?: string;
  readonly defaultModels?: readonly string[];
  create(s: AiSettingsLike): Promise<LanguageModel>;
  /** The key may be left empty but is accepted (custom endpoints). */
  readonly keyOptional?: boolean;
  /** Auth headers for the provider's /models listing. Default: Bearer token. */
  readonly headers?: (apiKey: string) => Record<string, string>;
  /** Query string for the /models listing (no leading "?"). */
  readonly modelsQuery?: string;
  /** Shown in the settings form (setup, CORS, privacy). */
  readonly setupHint?: string;
  /** Shown when a request fails with a network error. */
  readonly networkHint?: string;
  /**
   * Signing in to an account replaces the base URL and key (e.g. a ChatGPT
   * plan through the local dev server). The settings form then shows a sign-in
   * button instead of those fields.
   */
  readonly signIn?: LlmSignIn;
}

/** The state of a provider sign-in. */
export interface LlmSession {
  readonly connected: boolean;
  /** A sign-in was started and waits for the user in the other tab. */
  readonly pending: boolean;
  /** The signed-in account, for display. */
  readonly account?: string;
  readonly error?: string;
}

export interface LlmSignIn {
  /** Text of the sign-in button, e.g. "Continue with ChatGPT". */
  readonly label: string;
  /** Why signing in cannot work on this page, or undefined when it can. */
  unavailable(): string | undefined;
  /** The base URL the signed-in provider is served from on this page. */
  baseURL(): string;
  status(signal?: AbortSignal): Promise<LlmSession>;
  /** Starts a sign-in and returns the URL of the provider's sign-in page. */
  start(): Promise<string>;
  signOut(): Promise<void>;
  /** Where the user checks the account's usage and limits. */
  readonly manageURL?: string;
}

/** Everything about the area the app is tuned for. Plain data, bundled. */
export interface RegionConfig {
  readonly id: string;
  readonly label: string;
  readonly defaultPlace: Place;
  readonly bounds: Box;
  /** Target region tags that count as "beamed at me" (e.g. Eu, CEu, WEu, D). */
  readonly targetTags: readonly string[];
  readonly bandPlan: readonly Band[];
  readonly activities: readonly ActivityDef[];
  readonly fm: readonly FmEntry[];
}

/** wellenplan.config.ts: runtime config, bundled into the browser and readable from Node. */
export interface WellenplanConfig {
  readonly site: { readonly name: string; readonly title: string; readonly description: string };
  readonly region: RegionConfig;
  readonly receiver: ReceiverProfile;
  readonly live: {
    readonly weather: WeatherPort;
    readonly spaceWeather: SpaceWeatherPort;
    readonly ionosphere: IonospherePort;
  };
  readonly assistant: { readonly providers: readonly LlmProvider[] };
  readonly planner?: {
    /**
     * What the planner's band chips and sections are. "receiver": the receiver
     * profile's `presets` (its band menu), falling back to "bands" when it has
     * none. "bands": the broadcast bands of the region. Default: "receiver".
     */
    readonly groupBy?: "receiver" | "bands";
  };
  /** Prefix for localStorage keys. */
  readonly storagePrefix: string;
}

/** wellenplan.ingest.ts: build-time config, Node only. */
export interface IngestConfig {
  readonly sources: readonly ScheduleSource[];
  /** FM transmitter lists, written as docs/public/data/<id>.json (kind "stations"). */
  readonly stations?: readonly StationSource[];
  /** Relative to the repo root. */
  readonly outDir: string;
  readonly rawDir: string;
}

/** docs/public/data/manifest.json: what ingest produced, for the Sources page and the UI. */
export interface DataManifest {
  readonly generated: string;
  readonly sources: readonly {
    readonly id: string;
    /** Absent in older manifests: "schedule". */
    readonly kind?: "schedule" | "stations";
    readonly meta: SourceMeta;
    readonly version: number;
    /** E.g. the EiBi season "B26". */
    readonly label?: string;
    readonly rawHash: string;
    /** When this source's output last changed. */
    readonly fetched: string;
    /** Output file, relative to the data dir. */
    readonly file: string;
    readonly count: number;
  }[];
}

export const defineConfig = (c: WellenplanConfig): WellenplanConfig => c;
export const defineIngest = (c: IngestConfig): IngestConfig => c;
