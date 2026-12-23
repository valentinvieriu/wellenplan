// Ports: the interfaces adapters implement. The domain and UI depend only on
// these, never on a concrete source, weather service, radio or LLM provider.
// A fork swaps adapters in wellenplan.config.ts / wellenplan.ingest.ts.
//
// Runtime ports (browser) must not import node:*; build-time ports (ingest) get
// fetch and a file cache from scripts/ingest.ts and must not touch the disk.

import type { LanguageModel } from "ai";
import type {
  Beam,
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
  TransmitterRecord,
  WeatherHour,
  Window,
} from "../domain/types.ts";
import type { LatLon } from "../domain/geo.ts";
import type { Antenna, AntennaInput } from "../domain/antenna.ts";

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

/**
 * A register of shortwave transmitters. The runner joins its powers and beams
 * to every ScheduleSource, keeping changes by hour and day (src/domain/transmitters.ts).
 */
export interface TransmitterSource {
  readonly id: string;
  readonly meta: SourceMeta;
  /** Bump when the parser changes. */
  readonly version: number;
  ingest(
    io: IngestIO,
  ): Promise<{ transmitters: TransmitterRecord[]; rawHash: string; label?: string }>;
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
  /** Intended areas of the broadcast (target.areas, falling back to target.tags). */
  readonly targetTags?: readonly string[];
  readonly status?: "irregular" | "test" | "tentative";
  /** YYYY-MM */
  readonly lastHeard?: string;
  /** Registered power; "unlisted" when a register was read and does not have the broadcast. */
  readonly powerKw?: number | "unlisted";
  /** Registered direction of the antenna; it replaces the target tags in the score. */
  readonly beam?: Beam;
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
  /** A short name for the site menu (e.g. "ATS Mini"); falls back to `label`. */
  readonly shortLabel?: string;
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
  /**
   * What the antenna socket is. The planner's antenna advice says so when the
   * tuned size of an antenna may not be the best one on this radio.
   */
  readonly antennaInput?: AntennaInput;
  /** A guide page about this radio, if the site has one (e.g. "/receivers/ats-mini-berndt/"). */
  readonly docsPath?: string;
  /**
   * Files worth backing up from the radio's storage (USB drive), as names or
   * simple globs. Used by `vp run backup` (Node only, scripts/radio-backup.ts).
   */
  readonly backup?: { readonly files: readonly string[]; readonly note?: string };
  /**
   * The radio's USB serial link, if it has one. The Radio page talks to it
   * straight from the browser (Web Serial, src/app/web-serial.ts) and shows
   * the operations that are present here.
   */
  readonly link?: ReceiverLink;
  /** A real screenshot of the radio's display, tuned to one station, with its parts explained. */
  readonly showcase?: ReceiverShowcase;
}

/** One marked part of a showcase screenshot. */
export interface ShowcaseCallout {
  /** Position on the image, as fractions of its width and height (0 to 1). */
  readonly x: number;
  readonly y: number;
  /** A short name for the legend, e.g. "Station name (RDS)". */
  readonly label: string;
  /** One line: what this part of the screen says. */
  readonly text: string;
  /** Marks the parts the home page sets against the Planner's data. */
  readonly role?: "frequency" | "name" | "signal";
}

/**
 * A real screenshot of the radio's display while it was tuned to one station,
 * so the home page can set what the Planner says beside what the radio shows.
 * Only plain data: the image is a path under docs/public, never imported, so
 * Node scripts can load the profile.
 */
export interface ReceiverShowcase {
  /** Site path of the image, e.g. "/receivers/ats-mini-berndt/screen-fm-94-5-cable2.png". */
  readonly image: string;
  /** Native pixel size; the page scales by whole numbers. */
  readonly width: number;
  readonly height: number;
  readonly alt: string;
  /** When and where it was taken. */
  readonly caption: string;
  /** What the radio was tuned to. */
  readonly tuned: { readonly khz: number; readonly mode: Mode };
  /** A line under the comparison, e.g. what a different setup did to the reading. */
  readonly note?: string;
  /** Where the receiver's handbook explains the whole screen, a site path with an anchor. */
  readonly docs?: string;
  /** Numbered markers over the image; the home page shows those with a `role`. */
  readonly callouts: readonly ShowcaseCallout[];
}

// ------------------------------------------------------------- radio link

/** When a reply is complete. */
export type LinkReplyEnd =
  /** The command has no reply; whatever arrives is dropped. */
  | { readonly kind: "none" }
  /** One line of text: the first that is not empty, or with `match` the first it accepts. */
  | { readonly kind: "line"; readonly match?: (line: string) => boolean }
  /** Text that ends with this marker, alone on a line. `timeoutMs` starts again while text arrives. */
  | { readonly kind: "marker"; readonly text: string }
  /** Text; complete as soon as `done` accepts everything received so far. */
  | { readonly kind: "seen"; readonly done: (text: string) => boolean }
  /**
   * Text that starts with a line `starts` accepts (what comes before it is
   * dropped); over when nothing arrived for `ms`. A reply that never starts is
   * an error, or an empty text with `optional`.
   */
  | {
      readonly kind: "idle";
      readonly ms: number;
      readonly starts: (line: string) => boolean;
      readonly optional?: boolean;
    }
  /** A bitmap; its header gives the length. */
  | { readonly kind: "bmp" };

export interface LinkReply {
  /** The reply as text, without carriage returns and without the lines `unsolicited` matched. */
  readonly text: string;
  /** The raw bytes (for a bitmap: exactly the image). With a marker: everything received, unchanged. */
  readonly bytes: Uint8Array;
}

/** One command for the radio: what to send, when the reply is complete, how to read it. */
export interface LinkCommand<T> {
  readonly send: string;
  /**
   * Send `send` line by line with this pause after each line, for a block the
   * radio works through one line at a time (a file, a list of records).
   */
  readonly lineMs?: number;
  /** Pause after the first line, where the radio needs longer to get ready for the rest. Default `lineMs`. */
  readonly firstLineMs?: number;
  /**
   * The radio takes the block as finished when no line came for this long. A
   * block that was held up longer (the computer slept) is not continued.
   */
  readonly maxGapMs?: number;
  /**
   * Quiet time after this command, when it is not the link's `quietMs`: some
   * commands leave the radio ready, so the next one may follow almost at once.
   */
  readonly nextMs?: number;
  readonly end: LinkReplyEnd;
  /** How long to wait for the reply to start, or to go on (for a bitmap: to finish). Default 5 s. */
  readonly timeoutMs?: number;
  /** Throws when the reply is not what the command expects. */
  parse(reply: LinkReply): T;
}

export interface LinkStatus {
  /** Always kHz, FM included. */
  readonly khz: number;
  readonly mode: Mode;
  /** The band as the radio names it. */
  readonly band?: string;
  readonly volume?: number;
  /** Raw readings, not calibrated. */
  readonly rssi?: number;
  readonly snr?: number;
  readonly batteryV?: number;
  readonly firmware?: string;
}

/** The strength of what the radio is tuned to, as it reports it. Not calibrated. */
export interface LinkSignal {
  readonly rssi: number;
  readonly snr: number;
}

/** How to get the radio to a frequency. */
export interface LinkTune {
  readonly commands: readonly LinkCommand<void>[];
  /** Where the radio should be afterwards. A guess until its status is read. */
  readonly expect: LinkStatus;
}

/** A list read from the radio: the text as sent, and what it holds. */
export interface LinkStations {
  readonly text: string;
  readonly stations: readonly ImportedStation[];
}

/** Where a statement about the radio comes from, most certain first. */
export type LinkBasis = "observed" | "read" | "documented" | "inferred";

/** Something the page sends to the radio: the text, as a file one could also copy by hand. */
export interface LinkWrite {
  /** The file this is on the radio's drive, or the name its file would have. */
  readonly filename: string;
  readonly text: string;
  /** Things the listener should know before sending. */
  readonly warnings: readonly string[];
  /** Reasons the radio would not take it; with any of these there are no commands. */
  readonly problems: readonly string[];
  /** In order. Empty when there is nothing to send. */
  readonly commands: readonly LinkCommand<void>[];
}

/** One memory of the radio. The page edits a list of these and syncs it back. */
export interface MemoryEntry {
  /** 1 to `LinkMemories.slots`. */
  readonly slot: number;
  /** Always kHz, FM included. */
  readonly khz: number;
  readonly mode: Mode;
  /** The radio's own fields, carried along untouched (a band code, a fine-tuning offset). */
  readonly raw?: Readonly<Record<string, number>>;
}

/** How the page names a part of the link and where the receiver's guide explains it. */
export interface LinkPart {
  /** The tab's name; the page falls back to a generic one. (Not `label`: a station list has a `label()` method.) */
  readonly title?: string;
  /** A site path with an anchor in the receiver's guide (e.g. "/receivers/x/files#mem-txt"). */
  readonly docs?: string;
}

/** The radio's memories as a bank of numbered slots. */
export interface LinkMemories extends LinkPart {
  readonly slots: number;
  read(): LinkCommand<readonly MemoryEntry[]>;
  /** Why the radio cannot store this entry, if it cannot. */
  problem?(entry: Pick<MemoryEntry, "khz" | "mode">): string | undefined;
  /** The commands that turn `from` (what the radio holds) into `to`. Only slots that differ are sent. */
  write(to: readonly MemoryEntry[], from: readonly MemoryEntry[]): LinkWrite;
  /**
   * Memories a file on the radio's drive writes again at every start, which
   * undoes a sync for those slots. `undefined` when there is no such file.
   */
  readonly startFile?: {
    readonly name: string;
    read(drive?: LinkDrive): LinkCommand<readonly MemoryEntry[] | undefined>;
    /** Deletes the file; the memories themselves stay. */
    remove(): LinkCommand<void>;
  };
}

/** One entry of the radio's station directory: a name for a frequency. */
export interface StationEntry {
  readonly khz: number;
  readonly label: string;
}

/** The listener's own station directory on the radio (names on the dial). */
export interface LinkStationList extends LinkPart {
  readonly max: number;
  readonly maxLabel: number;
  readonly fromKhz: number;
  readonly toKhz: number;
  /** What the list is on this radio and what replacing it means, for the page. */
  readonly about: string;
  /** A label as the radio can show it (its character set, its length). */
  label(text: string): string;
  /** The listener's list; `undefined` when the radio has none and uses its built-in one. `drive`: see `LinkDrive`. */
  read(drive?: LinkDrive): LinkCommand<readonly StationEntry[] | undefined>;
  /** The directory the radio uses right now: the listener's, or the built-in one. */
  readActive?(): LinkCommand<readonly StationEntry[]>;
  write(list: readonly StationEntry[]): LinkWrite;
  /** Removes the listener's list. `note` says when the built-in one is back. */
  readonly remove?: { readonly note: string; command(): LinkCommand<void> };
}

/** One setting of the radio, as the page explains and edits it. */
export interface SettingField {
  readonly key: string;
  readonly label: string;
  /** A heading the page groups fields under. */
  readonly group: string;
  /** What the setting does, in one or two sentences. */
  readonly help: string;
  readonly input:
    | {
        readonly kind: "number";
        readonly min: number;
        readonly max: number;
        readonly unit?: string;
      }
    | { readonly kind: "choice"; readonly choices: readonly { value: number; label: string }[] }
    | { readonly kind: "switch"; readonly on: string; readonly off: string }
    /** Latitude and longitude, written as `lat, lon`. */
    | { readonly kind: "position" };
  /** Where the meaning of the values comes from. */
  readonly basis: LinkBasis;
  /** Shown when the listener switches the setting on, e.g. that it forces the volume at every start. */
  readonly caution?: string;
  /** False for a value the radio reports but does not take back. */
  readonly writable?: boolean;
  /** A docs path with more, relative to the site root. */
  readonly docs?: string;
}

/** One line of the radio's settings: a key the page knows, or one it only carries along. */
export interface SettingLine {
  readonly key: string;
  readonly value: string;
}

/** The radio's settings as a short list of lines the listener chooses. */
export interface LinkSettings extends LinkPart {
  /** What the list is and when the radio applies it, for the page. */
  readonly about: string;
  readonly fields: readonly SettingField[];
  /** Why the radio would not take this value, if it would not. */
  problem(line: SettingLine): string | undefined;
  /** The lines in force; `undefined` when the radio has none. `drive`: see `LinkDrive`. */
  read(drive?: LinkDrive): LinkCommand<readonly SettingLine[] | undefined>;
  /** The values the radio last wrote out by itself, if it has done so. `note` says how to make it. */
  readonly current?: {
    readonly note: string;
    read(drive?: LinkDrive): LinkCommand<readonly SettingLine[] | undefined>;
  };
  write(lines: readonly SettingLine[]): LinkWrite;
}

/**
 * The radio's storage, as far as the page needs it before it writes a file.
 * A command that reads a file takes the listing too: it then checks that the
 * file arrived whole, because a radio can cut a reply short without saying so.
 */
export interface LinkDrive {
  /** `name` is the path from the root: "user.txt", "folder/user.txt". */
  readonly files: readonly { readonly name: string; readonly bytes: number }[];
  readonly freeBytes?: number;
  readonly totalBytes?: number;
}

/**
 * What a radio can do over its serial port. Every operation except `status`
 * is optional; an adapter lists only what was verified on a device.
 */
export interface ReceiverLink {
  /** USB ids of the port, lower-case hex, so the browser's port chooser lists only this radio. */
  readonly usb: { readonly vendorId: string; readonly productId: string };
  /** The port speed the radio usually answers at. The page starts with it and lets the listener choose another. */
  readonly baudRate: number;
  /** Quiet time the radio needs after the end of one reply before it accepts the next command. */
  readonly quietMs: number;
  /** True for a line the radio sends on its own (e.g. a signal reading every second). */
  unsolicited?(line: string): boolean;
  status(): LinkCommand<LinkStatus>;
  /** Reads a signal reading the radio sends on its own; `undefined` for any other line. */
  signal?(line: string): LinkSignal | undefined;
  /** The modes it sends them in. Absent: in every mode. */
  readonly signalModes?: readonly Mode[];
  /**
   * The commands that tune to a frequency. `now` is where the radio is; without
   * it they must work from anywhere. Throws a RangeError outside the radio's ranges.
   */
  tune?(target: { khz: number; mode: Mode }, now?: LinkStatus): LinkTune;
  /** The modes `tune` can put the radio in. Absent: all of the radio's modes. */
  readonly tuneModes?: readonly Mode[];
  setVolume?(value: number): LinkCommand<void>;
  setClock?(now: Date): readonly LinkCommand<void>[];
  /** The radio's screen as an image file. */
  screenshot?(): { readonly type: string; readonly command: LinkCommand<Uint8Array> };
  /** The memories, to read, edit in the browser and sync back. */
  readonly memories?: LinkMemories;
  /** The listener's station directory, the same way. */
  readonly stations?: LinkStationList;
  /** The settings, the same way. */
  readonly settings?: LinkSettings;
  /** What is on the radio's storage and how much room is left. */
  drive?(): LinkCommand<LinkDrive>;
  /** Start a band scan and return what it found. */
  scan?(): LinkCommand<LinkStations>;
  /** The result of the last scan, if the radio still has it. */
  lastScan?(): LinkCommand<LinkStations>;
  /** A file from the radio's storage; `undefined` when it does not exist. Throws on a name it does not accept. */
  readFile?(name: string, drive?: LinkDrive): LinkCommand<string | undefined>;
  /** The drive and its files (the Files tab): name and guide page. */
  readonly files?: LinkPart;
  /** The guide page about the serial commands, linked from the page's foot. */
  readonly commands?: LinkPart;
  /**
   * Side effects the listener should know, shown next to the control. `scan`:
   * when a scan finds nothing; `signal`: when no signal reading arrives.
   */
  readonly notes?: {
    readonly volume?: string;
    readonly clock?: string;
    readonly scan?: string;
    readonly signal?: string;
  };
}

export interface AiSettingsLike {
  readonly baseURL: string;
  readonly apiKey?: string;
  readonly model: string;
}

/** How much a model reasons before it answers; "none" switches it off. */
export type ReasoningLevel = "none" | "low" | "medium" | "high";

/** One model a provider offers. An absent field means the provider does not say. */
export interface LlmModel {
  readonly id: string;
  /** The provider's name for the model, when it is not the id. */
  readonly label?: string;
  /** A few words shown behind the name: the size, where it runs. */
  readonly note?: string;
  /** Whether it can call tools. The assistant needs tools, so `false` is listed but cannot be chosen. */
  readonly tools?: boolean;
  /** The reasoning levels it accepts, or `false` when there is nothing to set. */
  readonly reasoning?: readonly ReasoningLevel[] | false;
}

/** An LLM provider the assistant can talk to straight from the browser. */
export interface LlmProvider {
  readonly id: string;
  readonly label: string;
  readonly needsKey: boolean;
  readonly defaultBaseURL?: string;
  readonly defaultModels?: readonly string[];
  create(s: AiSettingsLike): Promise<LanguageModel>;
  /**
   * Lists the models that can chat, in the order to show them, with what the
   * provider says about each. Throws when it cannot. Default: the ids from the
   * OpenAI-style `{baseURL}/models`.
   */
  models?(s: AiSettingsLike, signal?: AbortSignal): Promise<readonly LlmModel[]>;
  /** Runs on the listener's own computer without a key: the first run looks for it. */
  readonly local?: boolean;
  /** The key may be left empty but is accepted (custom endpoints). */
  readonly keyOptional?: boolean;
  /** Auth headers for the default `/models` listing. Default: Bearer token. */
  readonly headers?: (apiKey: string) => Record<string, string>;
  /** Query string for the default `/models` listing (no leading "?"). */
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
/** A receiver anyone can tune in a browser. */
export interface WebReceiverLink extends LatLon {
  /** The town, as in "Listen in Landshut". */
  readonly label: string;
  /** Opens it on a frequency, in AM. */
  readonly url: (khz: number) => string;
}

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
  /**
   * Public receivers near the region, the best first, to hear whether a station
   * is on the air. `vp run receivers` lists candidates.
   */
  readonly webReceivers?: readonly WebReceiverLink[];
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
  /**
   * The listener's antennas. The planner sizes the one in use for each
   * frequency; the first is the default, and the listener can pick another and
   * enter an own size. Without any, the planner shows no antenna advice.
   */
  readonly antennas?: readonly Antenna[];
  readonly planner?: {
    /**
     * The planner's band list until the listener chooses. "receiver": the receiver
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
  /** Registers of transmitter power, joined to the schedules. No output file of their own. */
  readonly transmitters?: readonly TransmitterSource[];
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
    readonly kind?: "schedule" | "stations" | "transmitters";
    readonly meta: SourceMeta;
    readonly version: number;
    /** E.g. the EiBi season "B26". */
    readonly label?: string;
    readonly rawHash: string;
    /** When this source's output last changed. */
    readonly fetched: string;
    /** Output file, relative to the data dir. Absent for "transmitters": their data is in the schedules. */
    readonly file?: string;
    readonly count: number;
  }[];
}

export const defineConfig = (c: WellenplanConfig): WellenplanConfig => c;
export const defineIngest = (c: IngestConfig): IngestConfig => c;
