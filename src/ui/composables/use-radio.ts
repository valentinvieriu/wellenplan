// The site's connection to the receiver: the port (Web Serial), its speed,
// connect and disconnect, `ask`, which runs one piece of work at a time, and
// on top of it tuning and the signal readings. The Planner and Radio Control
// share one session, so moving between the two pages keeps the port open.

import {
  computed,
  effectScope,
  onMounted,
  reactive,
  ref,
  shallowReactive,
  shallowRef,
  watch,
} from "vue";
import type {
  LinkCommand,
  LinkDrive,
  LinkSignal,
  LinkStatus,
  LinkWrite,
  ReceiverProfile,
} from "../../ports/index.ts";
import type { Store } from "../../app/storage.ts";
import { createRadioLink, type LinkProgress, type RadioLink } from "../../app/radio-link.ts";
import {
  dialKey,
  middle,
  setsMode,
  SETTLE_MS,
  surveyRadio,
  tuneRadio,
  type Reading,
  type TuneIO,
  type TuneTarget,
} from "../../app/radio-tune.ts";
import {
  BAUD_RATES,
  radioGranted,
  requestRadio,
  serialSupported,
  watchRadio,
  webSerial,
} from "../../app/web-serial.ts";

/** Runs one command on the radio and returns its reply. */
export type Run = <T>(command: LinkCommand<T>) => Promise<T>;

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));
/** "94.50 MHz", "6070 kHz". */
export const dialText = ({ khz, mode }: TuneTarget): string =>
  mode === "FM" ? `${(khz / 1000).toFixed(2)} MHz` : `${Math.round(khz)} kHz`;
/** A status older than this says little: the knob may have been turned since. */
const LATELY_MS = 60_000;
/** Readings noted after tuning, and for how long; later ones may belong to wherever the knob went. */
const KEEP_READINGS = 5;
const COLLECT_MS = 8000;
/** The radio sends a reading about every second; after this long without one it has stopped. */
const SIGNAL_MS = 4000;
const megabytes = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(3)} MB`;

/** Where the radio is: read from it, or only sent there. */
export interface RadioPlace {
  readonly status: LinkStatus;
  readonly read: boolean;
  /** Since when, as a timestamp. */
  readonly at: number;
}

let shared: RadioSession | undefined;

/**
 * The site's one session. It outlives the page that asks for it: the port stays
 * open until Disconnect, a reload, or the cable is pulled.
 * @param enabled false where the page must not talk to a radio (the published
 *   site): the session then never opens a port.
 */
export function useRadio(receiver: ReceiverProfile, store: Store, enabled: boolean): RadioSession {
  const session = (shared ??= effectScope(true).run(() =>
    createSession(receiver, store, enabled),
  )!);
  onMounted(session.start);
  return session;
}

function createSession(receiver: ReceiverProfile, store: Store, enabled: boolean) {
  const link = receiver.link;

  const supported = ref(false);
  /** The browser may open the radio's port without asking: it was chosen before and is plugged in. */
  const granted = ref(false);
  const connecting = ref(false);
  const connected = ref(false);
  /** The radio has answered a command since the port was opened. */
  const answered = ref(false);
  const baud = ref(link?.baudRate ?? 9600);
  const progress = ref<LinkProgress>({ phase: "idle", pending: 0 });
  const clock = ref(Date.now());
  const busy = ref("");
  const error = ref("");
  const note = ref("");
  const status = ref<LinkStatus>();
  const statusAt = ref(0);
  /** The drive as last listed, if the radio can list it. */
  const drive = ref<LinkDrive>();
  /** The port ended by itself: the cable was pulled, or the radio switched off. */
  const lost = ref(false);
  const here = shallowRef<RadioPlace>();
  /** Where the radio is being tuned to. */
  const tuning = shallowRef<TuneTarget>();
  /** The last reading the radio sent on its own, wherever it is tuned. */
  const signal = shallowRef<Reading>();
  /** What was measured on each frequency (`dialKey`), shortly after tuning there. */
  const readings = shallowReactive(new Map<string, Reading>());
  /** A survey under way: which of its stations it is on. */
  const surveying = ref<{ index: number; total: number }>();
  let radio: RadioLink | undefined;
  let ticker: ReturnType<typeof setInterval> | undefined;
  let started = false;
  let stopSurvey = false;
  /** The readings since the radio arrived where it is, and from when to when they count. */
  let heard: LinkSignal[] = [];
  let settledAt = 0;
  let collectUntil = 0;
  /** Ends the rest a tuning step takes. */
  let wake: (() => void) | undefined;

  const rates = computed(() =>
    [...new Set([...BAUD_RATES, link?.baudRate ?? 9600])].toSorted((a, b) => a - b),
  );
  const locked = computed(() => !connected.value || !!busy.value);
  const seconds = computed(() =>
    Math.max(0, Math.ceil(((progress.value.until ?? 0) - clock.value) / 1000)),
  );
  /** Seconds between two commands, rounded, for the page's texts. */
  const quiet = computed(() => Math.round((link?.quietMs ?? 0) / 1000));
  /** How much of the radio's quiet time has passed, 0 to 1. */
  const gap = computed(() => {
    const { phase, until } = progress.value;
    if (phase !== "waiting" || !until || !link) return phase === "talking" ? 1 : 0;
    return Math.min(1, Math.max(0, 1 - (until - clock.value) / link.quietMs));
  });
  /** What the link is doing, for the status strip. */
  const activity = computed(() => {
    if (!connected.value) return "";
    if (!busy.value) return "Ready.";
    const { phase, sent, total } = progress.value;
    if (phase === "waiting") return `${busy.value}: the radio is ready in ${seconds.value} s`;
    if (sent !== undefined && total) return `${busy.value}: line ${sent} of ${total}`;
    return `${busy.value}…`;
  });

  /** Looks for the radio's port. Called when a page that uses the session is shown. */
  async function start() {
    note.value = "";
    if (started) return;
    started = true;
    supported.value = serialSupported();
    if (!link || !supported.value || !enabled) return;
    const saved = store.get<number>("radio-baud");
    if (saved && rates.value.includes(saved)) baud.value = saved;
    granted.value = await radioGranted(link);
    watchRadio(async () => (granted.value = await radioGranted(link)));
    radio = createRadioLink(
      link,
      webSerial(link, () => baud.value),
      {
        onProgress: (p) => (progress.value = p),
        onSignal: hear,
        onClose(gone) {
          connected.value = false;
          lost.value = gone;
          progress.value = { phase: "idle", pending: 0 };
          signal.value = undefined;
          moved();
          clearInterval(ticker);
          wake?.();
          if (gone)
            error.value = "The connection to the radio was lost. Was it unplugged or switched off?";
        },
      },
    );
  }
  watch(baud, (value) => store.set("radio-baud", value));

  /** Runs one piece of work on the radio; one at a time. False when it failed: the reason is in `error`. */
  async function ask(label: string, work: (run: Run) => Promise<void>): Promise<boolean> {
    if (!radio || !connected.value || busy.value) return false;
    busy.value = label;
    error.value = "";
    note.value = "";
    try {
      await work(async (command) => {
        const reply = await radio!.run(command);
        answered.value = true;
        return reply;
      });
      return true;
    } catch (e) {
      // After a disconnect or a lost port, that is the message; not the command it ended.
      if (connected.value) error.value = message(e);
      return false;
    } finally {
      busy.value = "";
    }
  }

  /** A message for the banner, from a tab. */
  const fail = (text: string) => void (error.value = text);
  const tell = (text: string) => void (note.value = text);
  /** The listener has read the message. */
  function dismiss() {
    error.value = "";
    note.value = "";
    lost.value = false;
  }

  const readStatus = async (run: Run) => {
    const now = await run(link!.status());
    arrive(now, true);
    return now;
  };
  const refresh = () => ask("Reading the status", async (run) => void (await readStatus(run)));
  /** Lists the drive, for the file reads that check sizes against it. */
  const listDrive = async (run: Run): Promise<LinkDrive | undefined> =>
    link?.drive ? (drive.value = await run(link.drive())) : undefined;
  const readDrive = () => ask("Reading the drive", async (run) => void (await listDrive(run)));

  // --------------------------------------------------- tuning and signal

  /** The radio is on another frequency now, or has confirmed the one it was sent to. */
  function arrive(now: LinkStatus, read: boolean) {
    const before = here.value;
    here.value = { status: now, read, at: Date.now() };
    if (read) {
      status.value = now;
      statusAt.value = Date.now();
    }
    const confirms = read && !!before && !before.read && dialKey(before.status) === dialKey(now);
    if (!confirms) {
      // It never got there: what was noted for that frequency belongs elsewhere.
      if (read && before && !before.read) readings.delete(dialKey(before.status));
      heard = [];
      settledAt = read ? 0 : Date.now() + SETTLE_MS;
      collectUntil = Date.now() + COLLECT_MS;
      signal.value = undefined;
    }
    // A radio (or a mode) without readings of its own still reports one with its status.
    if (read && !heard.length && now.rssi !== undefined && now.snr !== undefined) {
      readings.set(dialKey(now), { rssi: now.rssi, snr: now.snr, at: Date.now() });
    }
  }
  /** Commands that take the radio elsewhere go out now: what it reports meanwhile belongs to neither place. */
  function leave() {
    const before = here.value;
    // Given up before it was confirmed: the radio may never have been there.
    if (tuning.value && before && !before.read) readings.delete(dialKey(before.status));
    settledAt = Infinity;
    signal.value = undefined;
  }
  /** Something else has moved the radio, a scan for example: where it is now is not known. */
  function moved() {
    here.value = undefined;
    heard = [];
    settledAt = 0;
  }
  function hear(reading: LinkSignal) {
    const at = Date.now();
    if (at < settledAt) return;
    // A reading in a mode that sends none: the knob has moved the radio.
    const mode = here.value?.status.mode;
    if (mode && link?.signalModes && !link.signalModes.includes(mode)) return;
    signal.value = { ...reading, at };
    if (!here.value || heard.length >= KEEP_READINGS || at > collectUntil) return;
    heard.push(reading);
    readings.set(dialKey(here.value.status), middle(heard, at)!);
  }

  const rest = (ms: number) =>
    new Promise<void>((resolve) => {
      const end = () => {
        clearTimeout(timer);
        wake = undefined;
        resolve();
      };
      const timer = setTimeout(end, ms);
      wake = end;
    });
  /** Resolves when the radio takes the next command, or when that no longer matters. */
  async function ready(over = () => false) {
    for (;;) {
      const until = radio!.readyAt();
      if (!connected.value || until <= Date.now() || over()) return;
      progress.value = { phase: "waiting", pending: 1, until };
      await rest(until - Date.now());
    }
  }
  const tuneIO = (run: Run): TuneIO => ({ run, rest, leave, at: arrive, ready: () => ready() });
  /** Where the radio is, if it said so lately. */
  const lately = () =>
    here.value?.read && Date.now() - here.value.at < LATELY_MS ? here.value.status : undefined;
  /** The radio was on that target when it was last asked, and that was not long ago. */
  function isOn(target: TuneTarget): boolean {
    const now = tuning.value ? undefined : lately();
    if (!now || !link || dialKey(now) !== dialKey(target)) return false;
    return now.mode === target.mode || !setsMode(link, target.mode);
  }

  /**
   * Tunes the radio, connecting first if need be (the browser may then ask for
   * the port, so call it from a click). While one target is under way a new one
   * takes over. False when it did not work: the reason is in `error`.
   */
  async function tune(target: TuneTarget): Promise<boolean> {
    if (!link?.tune) return false;
    if (tuning.value) {
      if (tuning.value.khz !== target.khz || tuning.value.mode !== target.mode) {
        tuning.value = target;
        busy.value = `Tuning to ${dialText(target)}`;
        wake?.();
      }
      return true;
    }
    if (busy.value || (!connected.value && !(await connect(false, false)))) return false;
    tuning.value = target;
    let there = false;
    const ok = await ask(`Tuning to ${dialText(target)}`, async (run) => {
      const end = await tuneRadio(link, tuneIO(run), () => tuning.value!, lately());
      there = end.there;
      if (!there) {
        fail(
          `The radio is on ${dialText(end.status)}, not ${dialText(end.target)}. It did not take the command; try again.`,
        );
      } else if (end.status.mode !== end.target.mode) {
        tell(
          `The radio is in ${end.status.mode}. ${setsMode(link, end.target.mode) ? "It did not change to" : "Set"} ${end.target.mode}${setsMode(link, end.target.mode) ? "; try again" : " on the radio: the mode cannot be changed from here"}.`,
        );
      }
    });
    tuning.value = undefined;
    return ok && there;
  }

  /**
   * Measures the signal on each of the targets, then goes back to where the
   * radio was. True when it went through, false when it failed or was stopped.
   */
  async function survey(targets: readonly TuneTarget[]): Promise<boolean> {
    if (!link?.tune || !link.signal || !connected.value || busy.value || !targets.length) {
      return false;
    }
    stopSurvey = false;
    surveying.value = { index: 0, total: targets.length };
    let measured = 0;
    const ok = await ask("Checking the signals", async (run) => {
      const from = await readStatus(run);
      const io = tuneIO(run);
      const stopped = () => stopSurvey;
      measured = await surveyRadio(
        link,
        { ...io, ready: () => ready(stopped), heard: () => heard, stopped },
        targets,
        from,
        (index) => (surveying.value = { index, total: targets.length }),
      );
      surveying.value = undefined;
      // Stopped before the first step: the radio is still where it was.
      if (here.value?.read) progress.value = { phase: "idle", pending: 0 };
      else await tuneRadio(link, io, () => from, here.value?.status);
      if (!measured && !stopSurvey) {
        fail(["The radio sent no signal readings.", link.notes?.signal].filter(Boolean).join(" "));
      }
    });
    surveying.value = undefined;
    return ok && measured > 0 && !stopSurvey;
  }
  function endSurvey() {
    stopSurvey = true;
    wake?.();
  }

  /**
   * Opens the port at the chosen speed. `choose` shows the browser's port list
   * again; `read` asks the radio where it is. True when the port is open.
   */
  async function connect(choose = false, read = true): Promise<boolean> {
    if (connected.value) return true;
    if (!link || !radio || connecting.value) return false;
    error.value = "";
    note.value = "";
    lost.value = false;
    if (choose || !granted.value) {
      const picked = await requestRadio(link);
      granted.value = await radioGranted(link);
      if (!picked) return false;
    }
    connecting.value = true;
    answered.value = false;
    try {
      await radio.open();
      connected.value = true;
    } catch (e) {
      error.value = message(e);
      granted.value = await radioGranted(link);
      return false;
    } finally {
      connecting.value = false;
    }
    ticker = setInterval(() => {
      clock.value = Date.now();
      if (signal.value && clock.value - signal.value.at > SIGNAL_MS) signal.value = undefined;
    }, 250);
    // The radio ignores a question that comes too soon after another program's last one: ask twice.
    if (read) {
      await ask("Reading the status", async (run) => {
        await readStatus(run).catch(() => readStatus(run));
      });
    }
    return true;
  }

  /** Closes the port, so other programs can use it. A running command ends there. */
  async function disconnect() {
    await radio?.close();
    lost.value = false;
    error.value = "";
    note.value = "Disconnected. The radio's port is free for other programs.";
  }

  /**
   * Sends what an adapter prepared. For a file it first asks the radio how
   * much room its drive has, if the radio can say, and stops when the file
   * would not fit: a full drive stores an empty file without an error.
   * `sending` is called when the checks are through, before the first command.
   */
  async function send(run: Run, write: LinkWrite, options: { file: boolean; sending: () => void }) {
    if (write.problems.length) throw new Error(write.problems[0]);
    const listed = options.file ? await listDrive(run) : undefined;
    if (listed) {
      const free = listed.freeBytes;
      const need = write.text.length + 1024;
      if (free !== undefined && free < need) {
        throw new Error(
          `The radio's drive has ${megabytes(free)} free and ${write.filename} needs ${megabytes(need)}. Make room on the drive first.`,
        );
      }
    }
    options.sending();
    for (const command of write.commands) await run(command);
  }

  return reactive({
    receiver,
    link,
    enabled,
    supported,
    granted,
    connecting,
    connected,
    answered,
    baud,
    rates,
    progress,
    busy,
    error,
    note,
    locked,
    seconds,
    quiet,
    gap,
    activity,
    status,
    statusAt,
    drive,
    lost,
    here,
    tuning,
    signal,
    readings,
    surveying,
    start,
    tune,
    survey,
    endSurvey,
    isOn,
    moved,
    ask,
    fail,
    tell,
    dismiss,
    readDrive,
    listDrive,
    send,
    readStatus,
    refresh,
    connect,
    disconnect,
  });
}

/** One connection to the radio, shared by the pages that use it. Refs are unwrapped: `radio.connected`. */
export type RadioSession = ReturnType<typeof createSession>;
