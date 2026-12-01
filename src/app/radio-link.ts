// Runs a receiver's serial commands one at a time, on a port the caller opens
// and closes (the page's Connect and Disconnect). It keeps the quiet time the
// radio needs between two commands and drops what the radio sends on its own.
// The transport is injected: Web Serial in the browser (web-serial.ts), a fake
// in the tests.

import type { LinkCommand, LinkReplyEnd, ReceiverLink } from "../ports/index.ts";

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
  /** Closes the port. A command that is waiting or running ends with an error. */
  close(): Promise<void>;
}

const DEFAULT_TIMEOUT_MS = 5000;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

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
  let lastCommandAt = 0;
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
  const own = (line: string) => link.unsolicited?.(line) ?? false;
  const text = () => keptText(latin1(received()), own);

  const release = async (lost = false): Promise<void> => {
    const current = transport;
    if (!current) return;
    transport = undefined;
    chunks = [];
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
      },
      () => {
        if (transport === opened) void release(true);
      },
    );
    transport = opened;
    // The radio may have text waiting from before (its boot banner). Each
    // command starts with an empty buffer, so it is dropped.
    await sleep(openMs);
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
      case "marker":
        return bytesOf(
          await until(
            port,
            () => (text().trimEnd().endsWith(end.text) ? text() : undefined),
            timeoutMs,
            silent,
          ),
        );
      case "seen":
        return bytesOf(
          await until(port, () => (end.done(text()) ? text() : undefined), timeoutMs, silent),
        );
      case "idle": {
        // Nothing at all is a valid answer here (an empty list).
        const deadline = Date.now() + timeoutMs;
        while (text() === "" && Date.now() < deadline) await pause(port);
        let seen = text();
        let changedAt = Date.now();
        while (seen !== "" && Date.now() - changedAt < end.ms) {
          await pause(port);
          const now = text();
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
    try {
      const ready = lastCommandAt + link.quietMs;
      if (ready > Date.now()) {
        options.onProgress?.({ phase: "waiting", pending, until: ready });
        while (Date.now() < ready) await pause(port);
      }
      options.onProgress?.({ phase: "talking", pending });
      chunks = [];
      if (command.lineMs === undefined) await port.write(bytesOf(command.send));
      else {
        // One line at a time: the radio works through a block slowly and its input buffer is small.
        const lines = command.send.match(/[^\n]*\n|[^\n]+$/g) ?? [];
        for (const [i, line] of lines.entries()) {
          await port.write(bytesOf(line));
          options.onProgress?.({ phase: "talking", pending, sent: i + 1, total: lines.length });
          const next = Date.now() + command.lineMs;
          while (Date.now() < next) await pause(port);
        }
      }
      let bytes: Uint8Array;
      try {
        bytes = await collect(port, command.end, command.timeoutMs ?? DEFAULT_TIMEOUT_MS);
      } finally {
        // An unanswered command restarts the radio's quiet time as well.
        lastCommandAt = Date.now();
      }
      return command.parse({
        bytes,
        text: command.end.kind === "bmp" ? "" : keptText(latin1(bytes), own),
      });
    } catch (error) {
      // A write that failed means the port is gone.
      if (!(error instanceof LinkError)) await release(true);
      throw error;
    }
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
    close: () => release(),
  };
}
