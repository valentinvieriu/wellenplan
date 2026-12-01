import { describe, it, expect } from "vite-plus/test";
import type { LinkCommand, ReceiverLink } from "../ports/index.ts";
import {
  bitmapIn,
  createRadioLink,
  keptText,
  LinkError,
  type OpenTransport,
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
  const open: OpenTransport = async (onData) => {
    opened++;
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
  const fast = { openMs: 0, settleMs: 10, pollMs: 2, idleCloseMs: 30 };
  return { sent, open, fast, opened: () => opened, closed: () => closed };
}

describe("radio link", () => {
  it("returns the first line and drops what the radio sends on its own", async () => {
    const radio = fakeRadio({
      "?": ["13\t0\r\n", "400,6070,84,SW ,AM", " ,5,0,13,0,4.84\r\n12\t0\r\n"],
    });
    const run = createRadioLink(link, radio.open, radio.fast);
    expect(await run.run(text("?", { kind: "line" }))).toBe("400,6070,84,SW ,AM ,5,0,13,0,4.84");
  });

  it("skips lines a command does not accept as its reply", async () => {
    const radio = fakeRadio({
      "?": ["Some Band - A Song Title\r\n", "400,9450,84,FM ,FM ,5,0,32,6,4.84\r\n"],
    });
    const run = createRadioLink(link, radio.open, radio.fast);
    const status = text("?", { kind: "line", match: (line) => /^\d+,\d+,/.test(line) });
    expect(await run.run(status)).toBe("400,9450,84,FM ,FM ,5,0,32,6,4.84");
  });

  it("keeps the quiet time between two commands and then lets go of the port", async () => {
    const radio = fakeRadio({ a: ["one\n"], b: ["two\n"] });
    const run = createRadioLink(link, radio.open, radio.fast);
    const both = await Promise.all([
      run.run(text("a", { kind: "line" })),
      run.run(text("b", { kind: "line" })),
    ]);
    expect(both).toEqual(["one", "two"]);
    expect(radio.sent[1].at - radio.sent[0].at).toBeGreaterThanOrEqual(link.quietMs);
    expect(radio.opened()).toBe(1);
    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(radio.closed()).toBe(1);
  });

  it("reads to a marker, to silence, and reads nothing as an empty list", async () => {
    const radio = fakeRadio({
      "type a.txt": ["\r\n9998\n147,One\n", "Done.\r\n"],
      "5": ["9998\n", "  147,One\n", " 3955,Two\n"],
    });
    const run = createRadioLink(link, radio.open, radio.fast);
    expect(await run.run(text("type a.txt", { kind: "marker", text: "Done." }))).toContain(
      "147,One\nDone.",
    );
    expect(await run.run(text("5", { kind: "idle", ms: 25 }))).toBe("9998\n  147,One\n 3955,Two\n");
    expect(await run.run(text("!", { kind: "idle", ms: 25 }, 30))).toBe("");
  });

  it("reports a radio that stays silent", async () => {
    const radio = fakeRadio({});
    const run = createRadioLink(link, radio.open, radio.fast);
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
