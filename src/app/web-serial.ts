// The browser's Web Serial API as the transport for radio-link.ts. No backend:
// the page talks to the radio itself. Chromium browsers only (Chrome, Edge,
// Opera), on https or localhost. The first connection needs a click, because
// the browser then shows its own port chooser. The port stays open from
// Connect to Disconnect; while it is open no other program can use it.

import type { ReceiverLink } from "../ports/index.ts";
import { LinkError, type OpenTransport } from "./radio-link.ts";

// The parts of the API used here (TypeScript's DOM types do not include it).
interface PortIds {
  readonly usbVendorId?: number;
  readonly usbProductId?: number;
}
interface WebSerialPort {
  readonly readable: ReadableStream<Uint8Array> | null;
  readonly writable: WritableStream<Uint8Array> | null;
  open(options: { baudRate: number; flowControl?: "none" | "hardware" }): Promise<void>;
  close(): Promise<void>;
  getInfo(): PortIds;
}
interface WebSerial {
  getPorts(): Promise<WebSerialPort[]>;
  requestPort(options?: { filters?: PortIds[] }): Promise<WebSerialPort>;
  addEventListener(type: "connect" | "disconnect", listener: () => void): void;
  removeEventListener(type: "connect" | "disconnect", listener: () => void): void;
}

/** The speeds the page offers. The profile's own speed is added if it is not one of them. */
export const BAUD_RATES: readonly number[] = [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200];

const serial = (): WebSerial | undefined =>
  typeof navigator === "undefined"
    ? undefined
    : (navigator as Navigator & { serial?: WebSerial }).serial;

const idsOf = (link: ReceiverLink): PortIds => ({
  usbVendorId: Number.parseInt(link.usb.vendorId, 16),
  usbProductId: Number.parseInt(link.usb.productId, 16),
});

export const serialSupported = (): boolean => !!serial();

/** The port picked in the chooser last, for a computer with two radios. */
let chosen: WebSerialPort | undefined;

/** The radio's port, if the listener allowed it before and it is plugged in. */
async function grantedPort(link: ReceiverLink): Promise<WebSerialPort | undefined> {
  const wanted = idsOf(link);
  const ports = ((await serial()?.getPorts()) ?? []).filter((port) => {
    const ids = port.getInfo();
    return ids.usbVendorId === wanted.usbVendorId && ids.usbProductId === wanted.usbProductId;
  });
  return ports.find((port) => port === chosen) ?? ports[0];
}

export const radioGranted = async (link: ReceiverLink): Promise<boolean> =>
  !!(await grantedPort(link));

/** Shows the browser's port chooser, limited to this radio. Call it from a click. False when dismissed. */
export async function requestRadio(link: ReceiverLink): Promise<boolean> {
  const api = serial();
  if (!api) return false;
  try {
    chosen = await api.requestPort({ filters: [idsOf(link)] });
    return true;
  } catch {
    return false;
  }
}

/**
 * Calls `onChange` when an allowed radio is plugged in or pulled out. Returns
 * the function that stops it.
 */
export function watchRadio(onChange: () => void): () => void {
  const api = serial();
  if (!api) return () => {};
  api.addEventListener("connect", onChange);
  api.addEventListener("disconnect", onChange);
  return () => {
    api.removeEventListener("connect", onChange);
    api.removeEventListener("disconnect", onChange);
  };
}

/** The transport for the radio's port. `baudRate` is asked at every open; the profile's speed without it. */
export const webSerial =
  (link: ReceiverLink, baudRate: () => number = () => link.baudRate): OpenTransport =>
  async (onData, onLost) => {
    const port = await grantedPort(link);
    if (!port) {
      throw new LinkError(
        503,
        "No radio found. Plug it in with a data cable, switch it on, and choose it with Connect.",
      );
    }
    try {
      await port.open({ baudRate: baudRate(), flowControl: "none" });
    } catch {
      throw new LinkError(
        503,
        "Could not open the radio's port. Another program or browser tab may be using it.",
      );
    }
    const reader = port.readable?.getReader();
    const writer = port.writable?.getWriter();
    if (!reader || !writer) {
      await port.close().catch(() => {});
      throw new LinkError(503, "The radio's port cannot be read. Unplug it and try again.");
    }
    let closing = false;
    const reading = (async () => {
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value) onData(value);
        }
      } catch {
        // The stream broke: the radio was unplugged or switched off.
      }
      if (!closing) onLost();
    })();
    return {
      write: (data) => writer.write(data),
      async close() {
        closing = true;
        await reader.cancel().catch(() => {});
        await reading;
        reader.releaseLock();
        writer.releaseLock();
        await port.close().catch(() => {});
      },
    };
  };
