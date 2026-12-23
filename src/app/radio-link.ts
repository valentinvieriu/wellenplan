// Runs a receiver's serial commands one at a time, on a port the caller opens
// and closes (the page's Connect and Disconnect). It keeps the quiet time the
// radio needs between two commands and drops what the radio sends on its own.
// The transport is injected: Web Serial in the browser (web-serial.ts), a fake
// in the tests.

import type { LinkCommand, LinkReplyEnd, LinkSignal, ReceiverLink } from "../ports/index.ts";

export interface Transport {
  write(data: Uint8Array): Promise<void>;
  close(): Promise<void>;
}

/**
 * Opens the port and reports every chunk that arrives. `onLost` is for a port
 * that ends by itself (the radio was unplugged or switched off).
 */
export type OpenTransport = (
  onData: (chunk: Uint8Array) => void,
  onLost: () => void,
) => Promise<Transport>;

export class LinkError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export interface RadioLinkOptions {
  /** How long a command without a reply gets before the next step. */
  readonly settleMs?: number;
  /** Wait after opening, for text the radio had buffered (its boot banner). */
  readonly openMs?: number;
  readonly pollMs?: number;
  /** More waiting commands than this are refused. */
  readonly maxQueue?: number;
  /** Called whenever the link starts waiting, talking or resting. */
  readonly onProgress?: (progress: LinkProgress) => void;
  /** Called with every signal reading the radio sends on its own, also between commands. */
  readonly onSignal?: (signal: LinkSignal) => void;
  /** Called when an open port is closed; `lost` when it ended by itself. */
  readonly onClose?: (lost: boolean) => void;
}

export interface LinkProgress {
  /** "waiting": the radio's quiet time runs until `until`. "talking": a command is out. */
  readonly phase: "idle" | "waiting" | "talking";
  /** Commands waiting or running. */
  readonly pending: number;
  /** End of the quiet time, as a timestamp. */
  readonly until?: number;
  /** For a block sent line by line: lines out so far, and how many there are. */
  readonly sent?: number;
  readonly total?: number;
}

export interface RadioLink {
  /** Opens the port. Commands are refused until this has succeeded. */
  open(): Promise<void>;
  run<T>(command: LinkCommand<T>): Promise<T>;
  /** Commands waiting or running. */
  readonly pending: () => number;
  /** When the radio takes the next command, as a timestamp. In the past: now. */
  readonly readyAt: () => number;
  /** Closes the port. A command that is waiting or running ends with an error. */
  close(): Promise<void>;
}

const DEFAULT_TIMEOUT_MS = 5000;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
/** Longer than any signal reading; a longer unfinished line (an image) is not kept. */
const MAX_SIGNAL_LINE = 80;
/** The longest a reply may go on (a 632 kB file takes about 30 s). */
const MAX_REPLY_MS = 120_000;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const latin1 = (bytes: Uint8Array): string => {
  let out = "";
  for (let i = 0; i < bytes.length; i += 8192) {
    out += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return out;
};

const bytesOf = (text: string): Uint8Array =>
  Uint8Array.from(text, (character) => character.charCodeAt(0) & 0xff);

/** The text without carriage returns and without complete lines the radio sent on its own. */
export function keptText(raw: string, unsolicited?: (line: string) => boolean): string {
  const text = raw.replace(/\r/g, "");
  if (!unsolicited) return text;
  const lines = text.split("\n");
  const last = lines.pop() ?? "";
  return [...lines.filter((line) => !unsolicited(line)), last].join("\n");
}

/**
 * True when the text ends with the marker, alone on a complete line. The line
 * break matters: the marker's word may also stand at the end of a line of a file.
 */
export function endsWithMarker(text: string, marker: string): boolean {
  const lines = text.replace(/\n+$/, "\n").split("\n");
  return lines.length > 1 && lines.at(-1) === "" && lines.at(-2)?.trim() === marker;
}

/** The part of `text` from the first complete line `starts` accepts, or "" when there is none yet. */
export function textFrom(text: string, starts: (line: string) => boolean): string {
  let at = 0;
  for (;;) {
    const end = text.indexOf("\n", at);
    if (end < 0) return "";
    if (starts(text.slice(at, end).trim())) return text.slice(at);
    at = end + 1;
  }
}

/** The bitmap inside `buffer`, once it is complete. Text before it is skipped. */
export function bitmapIn(buffer: Uint8Array): Uint8Array | undefined {
  for (let start = 0; start + 6 <= buffer.length; start++) {
    if (buffer[start] !== 0x42 || buffer[start + 1] !== 0x4d) continue;
    const size =
      buffer[start + 2] |
      (buffer[start + 3] << 8) |
      (buffer[start + 4] << 16) |
      (buffer[start + 5] << 24);
    if (size < 54 || size > MAX_IMAGE_BYTES) continue;
    return buffer.length >= start + size ? buffer.slice(start, start + size) : undefined;
  }
  return undefined;
}

export function createRadioLink(
  link: ReceiverLink,
  open: OpenTransport,
  options: RadioLinkOptions = {},
): RadioLink {
  const settleMs = options.settleMs ?? 2000;
  const openMs = options.openMs ?? 400;
  const pollMs = options.pollMs ?? 25;
  const maxQueue = options.maxQueue ?? 8;

  let transport: Transport | undefined;
  let chunks: Uint8Array[] = [];
  let lastByteAt = 0;
  let readyAt = 0;
  /** The unfinished last line, for the signal readings. */
  let tail = "";
  let pending = 0;
  let queue: Promise<unknown> = Promise.resolve();
  let opening: Promise<void> | undefined;

  const received = (): Uint8Array => {
    if (chunks.length > 1) {
      const all = new Uint8Array(chunks.reduce((sum, chunk) => sum + chunk.length, 0));
      let offset = 0;
      for (const chunk of chunks) {
        all.set(chunk, offset);
        offset += chunk.length;
      }
      chunks = [all];
    }
    return chunks[0] ?? new Uint8Array(0);
  };
  const listen = (chunk: Uint8Array): void => {
    if (!link.signal || !options.onSignal) return;
    const lines = (tail + latin1(chunk)).split("\n");
    tail = (lines.pop() ?? "").slice(-MAX_SIGNAL_LINE);
    for (const line of lines) {
      const signal = line.length <= MAX_SIGNAL_LINE ? link.signal(line.trim()) : undefined;
      if (signal) options.onSignal(signal);
    }
  };
  const own = (line: string) => link.unsolicited?.(line) ?? false;
  const text = () => keptText(latin1(received()), own);

  const release = async (lost = false): Promise<void> => {
    const current = transport;
    if (!current) return;
    transport = undefined;
    chunks = [];
    tail = "";
    options.onClose?.(lost);
    await current.close().catch(() => {});
  };

  const connect = async (): Promise<void> => {
    if (transport) return;
    const opened: Transport = await open(
      (chunk) => {
        // Between commands the radio's own output (a signal reading every second) is not kept.
        if (pending > 0) chunks.push(chunk);
        lastByteAt = Date.now();
        listen(chunk);
      },
      () => {
        if (transport === opened) void release(true);
      },
    );
    transport = opened;
    // The radio may have text waiting from before (its boot banner). Each
    // command starts with an empty buffer, so it is dropped.
    await sleep(openMs);
    if (transport !== opened) throw new LinkError(503, "The connection to the radio was lost.");
  };

  /** Throws once `port` is no longer the open one: a waiting command ends there. */
  const held = (port: Transport): void => {
    if (transport !== port) throw new LinkError(503, "The connection to the radio was closed.");
  };

  /** Waits until `done` returns a value, or throws when `timeoutMs` has passed. */
  const until = async <T>(
    port: Transport,
    done: () => T | undefined,
    timeoutMs: number,
    message: string,
  ): Promise<T> => {
    const deadline = Date.now() + timeoutMs;
    for (;;) {
      const value = done();
      if (value !== undefined) return value;
      held(port);
      if (Date.now() >= deadline) throw new LinkError(504, message);
      await sleep(pollMs);
    }
  };
  /** One poll interval; ends the command when the port was closed meanwhile. */
  const pause = async (port: Transport): Promise<void> => {
    await sleep(pollMs);
    held(port);
  };

  const collect = async (
    port: Transport,
    end: LinkReplyEnd,
    timeoutMs: number,
  ): Promise<Uint8Array> => {
    const silent = "The radio did not answer. Is it switched on, and not in drive mode?";
    switch (end.kind) {
      case "none": {
        // Some radios answer a command that has no reply of its own (a list they
        // still hold, for example). Let that pass, then drop it.
        const settled = Date.now() + settleMs;
        while (Date.now() < settled) await pause(port);
        const limit = Date.now() + 6000;
        while (Date.now() - lastByteAt < 500 && Date.now() < limit) await pause(port);
        return new Uint8Array(0);
      }
      case "line":
        return bytesOf(
          await until(
            port,
            () =>
              text()
                .split("\n")
                .slice(0, -1)
                .find((line) => line.trim() !== "" && (end.match?.(line) ?? true)),
            timeoutMs,
            silent,
          ),
        );
      case "marker": {
        // The end is looked for in the last part only: a file may be long.
        const limit = Date.now() + MAX_REPLY_MS;
        let size = 0;
        let deadline = Date.now() + timeoutMs;
        for (;;) {
          const raw = received();
          if (endsWithMarker(keptText(latin1(raw.subarray(-512)), own), end.text)) {
            return raw.slice();
          }
          held(port);
          if (raw.length > size) {
            // Text goes on arriving: only a pause ends the wait.
            const fresh = keptText(latin1(raw.subarray(size)), own);
            if (fresh.trim() !== "") deadline = Date.now() + timeoutMs;
            size = raw.length;
          }
          if (Date.now() >= Math.min(deadline, limit)) throw new LinkError(504, silent);
          await sleep(pollMs);
        }
      }
      case "seen":
        return bytesOf(
          await until(port, () => (end.done(text()) ? text() : undefined), timeoutMs, silent),
        );
      case "idle": {
        const reply = () => textFrom(text(), end.starts);
        const deadline = Date.now() + timeoutMs;
        while (reply() === "" && Date.now() < deadline) await pause(port);
        let seen = reply();
        if (seen === "" && !end.optional) throw new LinkError(504, silent);
        let changedAt = Date.now();
        while (seen !== "" && Date.now() - changedAt < end.ms) {
          await pause(port);
          const now = reply();
          if (now !== seen) {
            seen = now;
            changedAt = Date.now();
          }
        }
        return bytesOf(seen);
      }
      default:
        return until(
          port,
          () => bitmapIn(received()),
          timeoutMs,
          "The radio did not send a complete image.",
        );
    }
  };

  const execute = async <T>(command: LinkCommand<T>): Promise<T> => {
    const port = transport;
    if (!port) throw new LinkError(503, "The radio is not connected.");
    if (readyAt > Date.now()) {
      options.onProgress?.({ phase: "waiting", pending, until: readyAt });
      while (Date.now() < readyAt) await pause(port);
    }
    options.onProgress?.({ phase: "talking", pending });
    chunks = [];
    // A write that failed means the port is gone. A reply that could not be read does not.
    const write = async (data: Uint8Array): Promise<void> => {
      try {
        await port.write(data);
      } catch {
        await release(true);
        throw new LinkError(503, "The connection to the radio was lost.");
      }
    };
    let bytes: Uint8Array;
    try {
      if (command.lineMs === undefined) await write(bytesOf(command.send));
      else {
        // One line at a time: the radio works through a block slowly and its input buffer is small.
        const lines = command.send.match(/[^\n]*\n|[^\n]+$/g) ?? [];
        let writtenAt = Date.now();
        for (const [i, line] of lines.entries()) {
          // The radio may have ended the block by itself: the rest would be read as commands.
          if (command.end.kind === "seen" && command.end.done(text())) break;
          if (
            i > 0 &&
            command.maxGapMs !== undefined &&
            Date.now() - writtenAt > command.maxGapMs
          ) {
            throw new LinkError(
              408,
              "The transfer was held up (did the computer sleep?) and the radio has closed it. The rest was not sent. Sync again.",
            );
          }
          await write(bytesOf(line));
          writtenAt = Date.now();
          options.onProgress?.({ phase: "talking", pending, sent: i + 1, total: lines.length });
          const next =
            writtenAt + (i === 0 ? (command.firstLineMs ?? command.lineMs) : command.lineMs);
          while (Date.now() < next) await pause(port);
        }
      }
      // Nothing to wait for after a command that leaves the radio ready.
      bytes =
        command.end.kind === "none" && command.nextMs !== undefined
          ? new Uint8Array(0)
          : await collect(port, command.end, command.timeoutMs ?? DEFAULT_TIMEOUT_MS);
    } finally {
      // An unanswered command restarts the radio's quiet time as well.
      readyAt = Date.now() + (command.nextMs ?? link.quietMs);
    }
    return command.parse({
      bytes,
      text: command.end.kind === "bmp" ? "" : keptText(latin1(bytes), own),
    });
  };

  return {
    open() {
      opening ??= connect().finally(() => (opening = undefined));
      return opening;
    },
    run<T>(command: LinkCommand<T>): Promise<T> {
      if (pending >= maxQueue) {
        return Promise.reject(
          new LinkError(
            429,
            "The radio is busy: too many commands are waiting. Try again shortly.",
          ),
        );
      }
      pending++;
      const result = queue.then(() => execute(command));
      const settled = () => {
        pending--;
        if (pending === 0) options.onProgress?.({ phase: "idle", pending });
      };
      queue = result.then(settled, settled);
      return result;
    },
    pending: () => pending,
    readyAt: () => readyAt,
    close: () => release(),
  };
}
