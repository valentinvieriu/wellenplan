// The Radio page's connection to the receiver: the port (Web Serial), its
// speed, connect and disconnect, and `ask`, which runs one piece of work at a
// time. The page's tabs share one session.

import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import type {
  LinkCommand,
  LinkDrive,
  LinkStatus,
  LinkWrite,
  ReceiverProfile,
} from "../../ports/index.ts";
import type { Store } from "../../app/storage.ts";
import { createRadioLink, type LinkProgress, type RadioLink } from "../../app/radio-link.ts";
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
const megabytes = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(3)} MB`;

/**
 * @param enabled false where the page must not talk to a radio (the published
 *   site): the session then never opens a port.
 */
export function useRadio(receiver: ReceiverProfile, store: Store, enabled: boolean) {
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
  let radio: RadioLink | undefined;
  let ticker: ReturnType<typeof setInterval> | undefined;
  let unwatch: (() => void) | undefined;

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

  onMounted(async () => {
    supported.value = serialSupported();
    if (!link || !supported.value || !enabled) return;
    const saved = store.get<number>("radio-baud");
    if (saved && rates.value.includes(saved)) baud.value = saved;
    granted.value = await radioGranted(link);
    unwatch = watchRadio(async () => (granted.value = await radioGranted(link)));
    radio = createRadioLink(
      link,
      webSerial(link, () => baud.value),
      {
        onProgress: (p) => (progress.value = p),
        onClose(lost) {
          connected.value = false;
          progress.value = { phase: "idle", pending: 0 };
          if (lost)
            error.value = "The connection to the radio was lost. Was it unplugged or switched off?";
        },
      },
    );
    ticker = setInterval(() => (clock.value = Date.now()), 250);
  });
  onBeforeUnmount(() => {
    clearInterval(ticker);
    unwatch?.();
    void radio?.close();
  });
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

  const readStatus = async (run: Run) => {
    status.value = await run(link!.status());
    statusAt.value = Date.now();
    return status.value;
  };
  const refresh = () => ask("Reading the status", async (run) => void (await readStatus(run)));
  /** Lists the drive, for the file reads that check sizes against it. */
  const listDrive = async (run: Run): Promise<LinkDrive | undefined> =>
    link?.drive ? (drive.value = await run(link.drive())) : undefined;
  const readDrive = () => ask("Reading the drive", async (run) => void (await listDrive(run)));

  /** Opens the port at the chosen speed and reads the status once. `choose` shows the browser's port list again. */
  async function connect(choose = false) {
    if (!link || !radio || connecting.value || connected.value) return;
    error.value = "";
    note.value = "";
    if (choose || !granted.value) {
      const picked = await requestRadio(link);
      granted.value = await radioGranted(link);
      if (!picked) return;
    }
    connecting.value = true;
    answered.value = false;
    try {
      await radio.open();
      connected.value = true;
    } catch (e) {
      error.value = message(e);
      granted.value = await radioGranted(link);
      return;
    } finally {
      connecting.value = false;
    }
    await refresh();
  }

  /** Closes the port, so other programs can use it. A running command ends there. */
  async function disconnect() {
    await radio?.close();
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
    ask,
    fail,
    tell,
    readDrive,
    listDrive,
    send,
    readStatus,
    refresh,
    connect,
    disconnect,
  });
}

/** One connection to the radio, shared by the page and its tabs. Refs are unwrapped: `radio.connected`. */
export type RadioSession = ReturnType<typeof useRadio>;
