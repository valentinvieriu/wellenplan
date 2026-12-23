import { describe, it, expect } from "vite-plus/test";
import type { LinkCommand, ReceiverLink } from "../ports/index.ts";
import {
  bitmapIn,
  createRadioLink,
  keptText,
  LinkError,
  type OpenTransport,
  type RadioLinkOptions,
} from "./radio-link.ts";

const bytes = (text: string) => Uint8Array.from(text, (c) => c.charCodeAt(0));
const text = <T = string>(
  send: string,
  end: LinkCommand<T>["end"],
  timeoutMs = 300,
): LinkCommand<string> => ({
  send,
  end,
  timeoutMs,
  parse: (reply) => reply.text,
});

const link: ReceiverLink = {
  usb: { vendorId: "0001", productId: "0002" },
  baudRate: 9600,
  quietMs: 40,
  unsolicited: (line) => /^\d+\t\d+$/.test(line),
  status: () => ({ send: "?", end: { kind: "line" }, parse: () => ({ khz: 1, mode: "AM" }) }),
};

/** A radio that answers each command with the scripted reply, in pieces. */
function fakeRadio(replies: Record<string, string[]>) {
  const sent: { at: number; text: string }[] = [];
  let opened = 0;
  let closed = 0;
  let lose: (() => void) | undefined;
  const open: OpenTransport = async (onData, onLost) => {
    opened++;
    lose = onLost;
    return {
      async write(data) {
        const command = String.fromCharCode(...data);
        sent.push({ at: Date.now(), text: command });
        for (const [i, piece] of (replies[command] ?? []).entries()) {
          setTimeout(() => onData(bytes(piece)), 5 * (i + 1));
        }
      },
      async close() {
        closed++;
      },
    };
  };
  const fast = { openMs: 0, settleMs: 10, pollMs: 2 };
  return { sent, open, fast, opened: () => opened, closed: () => closed, unplug: () => lose?.() };
}

/** A link on the fake radio, with its port open. */
async function connected(radio: ReturnType<typeof fakeRadio>, options: RadioLinkOptions = {}) {
  const run = createRadioLink(link, radio.open, { ...radio.fast, ...options });
  await run.open();
  return run;
}

describe("radio link", () => {
  it("returns the first line and drops what the radio sends on its own", async () => {
    const radio = fakeRadio({
      "?": ["13\t0\r\n", "400,6070,84,SW ,AM", " ,5,0,13,0,4.84\r\n12\t0\r\n"],
    });
    const run = await connected(radio);
    expect(await run.run(text("?", { kind: "line" }))).toBe("400,6070,84,SW ,AM ,5,0,13,0,4.84");
  });

  it("skips lines a command does not accept as its reply", async () => {
    const radio = fakeRadio({
      "?": ["Some Band - A Song Title\r\n", "400,9450,84,FM ,FM ,5,0,32,6,4.84\r\n"],
    });
    const run = await connected(radio);
    const status = text("?", { kind: "line", match: (line) => /^\d+,\d+,/.test(line) });
    expect(await run.run(status)).toBe("400,9450,84,FM ,FM ,5,0,32,6,4.84");
  });

  it("keeps the quiet time between two commands on one open port", async () => {
    const radio = fakeRadio({ a: ["one\n"], b: ["two\n"] });
    const run = await connected(radio);
    const both = await Promise.all([
      run.run(text("a", { kind: "line" })),
      run.run(text("b", { kind: "line" })),
    ]);
    expect(both).toEqual(["one", "two"]);
    expect(radio.sent[1].at - radio.sent[0].at).toBeGreaterThanOrEqual(link.quietMs);
    expect(radio.opened()).toBe(1);
    expect(radio.closed()).toBe(0);
  });

  it("lets the next command follow at once after one that leaves the radio ready", async () => {
    const radio = fakeRadio({ "?": ["one\n"] });
    const run = await connected(radio, { settleMs: 1000 });
    const step = { ...text("B6", { kind: "none" }), nextMs: 5 };
    await Promise.all([
      run.run(step),
      run.run({ ...step, send: "F6070" }),
      run.run(text("?", { kind: "line" })),
    ]);
    const [b, f, q] = radio.sent;
    expect(radio.sent.map((s) => s.text)).toEqual(["B6", "F6070", "?"]);
    expect(f.at - b.at).toBeGreaterThanOrEqual(5);
    expect(q.at - b.at).toBeLessThan(500);
    // The question has the link's own quiet time after it.
    expect(run.readyAt() - q.at).toBeGreaterThanOrEqual(link.quietMs);
  });

  it("passes on the radio's signal readings, also between commands and in pieces", async () => {
    let send: ((chunk: Uint8Array) => void) | undefined;
    const signals: unknown[] = [];
    const run = createRadioLink(
      {
        ...link,
        signal(line) {
          const m = /^(\d+)\t(\d+)$/.exec(line);
          return m ? { rssi: +m[1], snr: +m[2] } : undefined;
        },
      },
      async (onData) => {
        send = onData;
        return { write: async () => {}, close: async () => {} };
      },
      { openMs: 0, onSignal: (signal) => signals.push(signal) },
    );
    await run.open();
    for (const piece of ["13\t", "0\r\nArtist - Title\r\n2", "4\t11\r\n", "9\t9"])
      send!(bytes(piece));
    expect(signals).toEqual([
      { rssi: 13, snr: 0 },
      { rssi: 24, snr: 11 },
    ]);
  });

  it("takes commands only while the port is open, and ends a running one on close", async () => {
    const radio = fakeRadio({});
    const closes: boolean[] = [];
    const run = createRadioLink(link, radio.open, {
      ...radio.fast,
      onClose: (lost) => closes.push(lost),
    });
    await expect(run.run(text("?", { kind: "line" }))).rejects.toMatchObject({ status: 503 });
    expect(radio.sent).toEqual([]);

    await run.open();
    const silent = run.run(text("?", { kind: "line" }, 5000));
    await new Promise((resolve) => setTimeout(resolve, 10));
    await run.close();
    await expect(silent).rejects.toMatchObject({ status: 503 });
    expect(radio.closed()).toBe(1);

    // An unplugged radio closes the port by itself.
    await run.open();
    radio.unplug();
    await expect(run.run(text("?", { kind: "line" }))).rejects.toMatchObject({ status: 503 });
    expect(closes).toEqual([false, true]);
  });

  it("does not call a port open that was lost while it opened", async () => {
    const radio = fakeRadio({});
    const run = createRadioLink(link, radio.open, { ...radio.fast, openMs: 20 });
    const opening = run.open();
    setTimeout(radio.unplug, 5);
    await expect(opening).rejects.toMatchObject({ status: 503 });
    // Plugged in again, it opens as usual.
    await run.open();
    expect(radio.opened()).toBe(2);
  });

  it("reads to a marker, to silence, and reads nothing as an empty list", async () => {
    const radio = fakeRadio({
      "type a.txt": ["\r\n9998\n147,One\n", "Done.\r\n"],
      "5": ["9998\n", "  147,One\n", " 3955,Two\n"],
    });
    const run = await connected(radio);
    expect(await run.run(text("type a.txt", { kind: "marker", text: "Done." }))).toContain(
      "147,One\nDone.",
    );
    const starts = (line: string) => line === "9998";
    expect(await run.run(text("5", { kind: "idle", ms: 25, starts }))).toBe(
      "9998\n  147,One\n 3955,Two\n",
    );
    expect(await run.run(text("!", { kind: "idle", ms: 25, starts, optional: true }, 30))).toBe("");
  });

  it("waits for a list's first line, whatever the radio sends before it", async () => {
    const radio = fakeRadio({
      a: ["13", "\t0\r\n", "Artist - Title\r\n", "9999\r\n", "01,06000,19,3,0\r\n"],
      b: ["Artist - Title\r\n"],
    });
    const run = await connected(radio);
    const list = { kind: "idle", ms: 25, starts: (line: string) => line === "9999" } as const;
    expect(await run.run(text("a", list))).toBe("9999\n01,06000,19,3,0\n");
    // A reply without it is no empty list.
    await expect(run.run(text("b", list, 40))).rejects.toMatchObject({ status: 504 });
  });

  it("ends at the marker on a line of its own, and goes on while text arrives", async () => {
    const pieces = ["\r\n6000,All Done.", ...Array.from({ length: 12 }, () => "\r\nx")];
    const radio = fakeRadio({ type: [...pieces, "\r\n\nDone.\r\n"] });
    const run = await connected(radio);
    const reply = await run.run(text("type", { kind: "marker", text: "Done." }, 30));
    expect(reply).toMatch(/^\n6000,All Done\.\n(x\n)+\nDone\.\n$/);
  });

  it("keeps the port open when a reply cannot be read", async () => {
    const radio = fakeRadio({ a: ["no\n"], b: ["yes\n"] });
    const closes: boolean[] = [];
    const run = await connected(radio, { onClose: (lost) => closes.push(lost) });
    const refused = {
      ...text("a", { kind: "line" }),
      parse: () => {
        throw new Error("The radio refused it.");
      },
    };
    await expect(run.run(refused)).rejects.toThrow("The radio refused it.");
    expect(await run.run(text("b", { kind: "line" }))).toBe("yes");
    expect(closes).toEqual([]);
  });

  it("sends a block line by line with a pause after each, and reports the progress", async () => {
    const radio = fakeRadio({ "two\n": ["2 entries found.\n"] });
    const progress: [number | undefined, number | undefined][] = [];
    const run = await connected(radio, {
      onProgress: (p) => p.sent !== undefined && progress.push([p.sent, p.total]),
    });
    const block = { ...text("copy a.txt\none\ntwo\n", { kind: "line" }), lineMs: 20 };
    expect(await run.run(block)).toBe("2 entries found.");
    expect(radio.sent.map((s) => s.text)).toEqual(["copy a.txt\n", "one\n", "two\n"]);
    expect(radio.sent[1].at - radio.sent[0].at).toBeGreaterThanOrEqual(20);
    expect(radio.sent[2].at - radio.sent[1].at).toBeGreaterThanOrEqual(20);
    expect(progress).toEqual([
      [1, 3],
      [2, 3],
      [3, 3],
    ]);
  });

  it("does not go on with a block the radio has ended or that was held up", async () => {
    const radio = fakeRadio({ "copy a.txt\n": ["Failed\n"] });
    const run = await connected(radio);
    const block: LinkCommand<string> = {
      ...text("copy a.txt\none\ntwo\n", { kind: "seen", done: (t) => t.includes("Failed") }),
      lineMs: 1,
      firstLineMs: 30,
    };
    expect(await run.run(block)).toBe("Failed\n");
    expect(radio.sent.map((s) => s.text)).toEqual(["copy a.txt\n"]);

    const slept = fakeRadio({});
    const stalled = await connected(slept, {
      onProgress(p) {
        // The computer is busy or asleep.
        for (const end = Date.now() + 60; p.sent === 2 && Date.now() < end;);
      },
    });
    await expect(
      stalled.run({ ...text("a\nb\nc\n", { kind: "line" }), lineMs: 1, maxGapMs: 40 }),
    ).rejects.toMatchObject({ status: 408 });
    expect(slept.sent.map((s) => s.text)).toEqual(["a\n", "b\n"]);
  });

  it("ends a reply as soon as `seen` accepts the text so far", async () => {
    const radio = fakeRadio({ dir: ["a.txt -- Size: 1\n", "Free Space: 0.5 MB\n", "late\n"] });
    const run = await connected(radio);
    const dir = text("dir", { kind: "seen", done: (t) => t.includes("MB") });
    expect(await run.run(dir)).toBe("a.txt -- Size: 1\nFree Space: 0.5 MB\n");
    const never = text("dir", { kind: "seen", done: () => false }, 40);
    await expect(run.run(never)).rejects.toBeInstanceOf(LinkError);
  });

  it("reports a radio that stays silent", async () => {
    const radio = fakeRadio({});
    const run = await connected(radio);
    await expect(run.run(text("?", { kind: "line" }, 30))).rejects.toBeInstanceOf(LinkError);
  });

  it("cuts a bitmap out by the length in its header", () => {
    const image = new Uint8Array(60);
    image.set([0x42, 0x4d, 60, 0, 0, 0]);
    const stream = new Uint8Array([...bytes("13\t0\r\n"), ...image, ...bytes("12\t0\r\n")]);
    expect(bitmapIn(stream)).toEqual(image);
    expect(bitmapIn(stream.slice(0, 40))).toBeUndefined();
    expect(keptText("1\t2\r\nkeep\r\n3\t", (line) => /^\d+\t\d+$/.test(line))).toBe("keep\n3\t");
  });
});
