// Runs a receiver's serial commands one at a time. It keeps the quiet time the
// radio needs between two commands, drops what the radio sends on its own, and
// lets go of the port when nothing has been asked for a while, so other
// programs can use it. The transport is injected: Web Serial in the browser
// (web-serial.ts), a fake in the tests.

import type { LinkCommand, LinkReplyEnd, ReceiverLink } from "../ports/index.ts";

export interface Transport {
  write(data: Uint8Array): Promise<void>;
  close(): Promise<void>;
}

/** Opens the port and reports every chunk that arrives. */
export type OpenTransport = (onData: (chunk: Uint8Array) => void) => Promise<Transport>;

export class LinkError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export interface RadioLinkOptions {
  /** Close the port after this long without a command. */
  readonly idleCloseMs?: number;
  /** How long a command without a reply gets before the next step. */
  readonly settleMs?: number;
  /** Wait after opening, for text the radio had buffered (its boot banner). */
  readonly openMs?: number;
  readonly pollMs?: number;
  /** More waiting commands than this are refused. */
  readonly maxQueue?: number;
  /** Called whenever the link starts waiting, talking or resting. */
  readonly onProgress?: (progress: LinkProgress) => void;
}

export interface LinkProgress {
  /** "waiting": the radio's quiet time runs until `until`. "talking": a command is out. */
  readonly phase: "idle" | "waiting" | "talking";
  /** Commands waiting or running. */
  readonly pending: number;
  /** End of the quiet time, as a timestamp. */
  readonly until?: number;
}

export interface RadioLink {
  run<T>(command: LinkCommand<T>): Promise<T>;
  /** Commands waiting or running. */
  readonly pending: () => number;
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
  const idleCloseMs = options.idleCloseMs ?? 20_000;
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
  let closeTimer: ReturnType<typeof setTimeout> | undefined;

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

  const release = async (): Promise<void> => {
    clearTimeout(closeTimer);
    const current = transport;
    transport = undefined;
    await current?.close().catch(() => {});
  };

  const connect = async (): Promise<Transport> => {
    if (transport) return transport;
    transport = await open((chunk) => {
      chunks.push(chunk);
      lastByteAt = Date.now();
    });
    await sleep(openMs);
    return transport;
  };

  /** Waits until `done` returns a value, or throws when `timeoutMs` has passed. */
  const until = async <T>(
    done: () => T | undefined,
    timeoutMs: number,
    message: string,
  ): Promise<T> => {
    const deadline = Date.now() + timeoutMs;
    for (;;) {
      const value = done();
      if (value !== undefined) return value;
      if (Date.now() >= deadline) throw new LinkError(504, message);
      await sleep(pollMs);
    }
  };

  const collect = async (end: LinkReplyEnd, timeoutMs: number): Promise<Uint8Array> => {
    const silent = "The radio did not answer. Is it switched on, and not in drive mode?";
    switch (end.kind) {
      case "none": {
        // Some radios answer a command that has no reply of its own (a list they
        // still hold, for example). Let that pass, then drop it.
        await sleep(settleMs);
        const limit = Date.now() + 6000;
        while (Date.now() - lastByteAt < 500 && Date.now() < limit) await sleep(pollMs);
        return new Uint8Array(0);
      }
      case "line":
        return bytesOf(
          await until(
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
            () => (text().trimEnd().endsWith(end.text) ? text() : undefined),
            timeoutMs,
            silent,
          ),
        );
      case "idle": {
        // Nothing at all is a valid answer here (an empty list).
        const deadline = Date.now() + timeoutMs;
        while (text() === "" && Date.now() < deadline) await sleep(pollMs);
        let seen = text();
        let changedAt = Date.now();
        while (seen !== "" && Date.now() - changedAt < end.ms) {
          await sleep(pollMs);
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
          () => bitmapIn(received()),
          timeoutMs,
          "The radio did not send a complete image.",
        );
    }
  };

  const execute = async <T>(command: LinkCommand<T>): Promise<T> => {
    clearTimeout(closeTimer);
    try {
      const port = await connect();
      const wait = lastCommandAt + link.quietMs - Date.now();
      if (wait > 0) {
        options.onProgress?.({ phase: "waiting", pending, until: lastCommandAt + link.quietMs });
        await sleep(wait);
      }
      options.onProgress?.({ phase: "talking", pending });
      chunks = [];
      await port.write(bytesOf(command.send));
      let bytes: Uint8Array;
      try {
        bytes = await collect(command.end, command.timeoutMs ?? DEFAULT_TIMEOUT_MS);
      } finally {
        // An unanswered command restarts the radio's quiet time as well.
        lastCommandAt = Date.now();
      }
      return command.parse({
        bytes,
        text: command.end.kind === "bmp" ? "" : keptText(latin1(bytes), own),
      });
    } catch (error) {
      if (!(error instanceof LinkError) || error.status === 503) await release();
      throw error;
    } finally {
      if (transport) {
        closeTimer = setTimeout(() => void release(), idleCloseMs);
        closeTimer.unref?.();
      }
    }
  };

  return {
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
    close: release,
  };
}
