import { describe, it, expect } from "vite-plus/test";
import type { LinkCommand, LinkSignal, LinkStatus, ReceiverLink } from "../ports/index.ts";
import type { Mode } from "../domain/types.ts";
import {
  middle,
  surveyRadio,
  tuneRadio,
  type SurveyIO,
  type TuneIO,
  type TuneTarget,
} from "./radio-tune.ts";

const step = (send: string): LinkCommand<void> => ({
  send,
  end: { kind: "none" },
  parse: () => undefined,
});
const am = (khz: number): TuneTarget => ({ khz, mode: "AM" });

/** A radio with one band of 1000 kHz at a time; it ignores a frequency outside it, without a word. */
function fakeRadio(start: number) {
  let band = Math.floor(start / 1000);
  let khz = start;
  const sent: string[] = [];
  const events: string[] = [];
  const status = (): LinkStatus => ({ khz, mode: "AM", band: String(band) });
  const link: ReceiverLink = {
    usb: { vendorId: "0001", productId: "0002" },
    baudRate: 9600,
    quietMs: 0,
    status: () => ({ send: "?", end: { kind: "line" }, parse: status }),
    tune: (target, now) => ({
      commands: [
        ...(now?.band === String(Math.floor(target.khz / 1000))
          ? []
          : [step(`B${Math.floor(target.khz / 1000)}`)]),
        step(`F${target.khz}`),
      ],
      expect: { khz: target.khz, mode: "AM", band: String(Math.floor(target.khz / 1000)) },
    }),
  };
  const io: TuneIO = {
    async run(command) {
      sent.push(command.send);
      const value = Number(command.send.slice(1));
      if (command.send.startsWith("B")) [band, khz] = [value, value * 1000];
      if (command.send.startsWith("F") && Math.floor(value / 1000) === band) khz = value;
      return command.parse({ text: "", bytes: new Uint8Array() });
    },
    ready: async () => {},
    rest: async () => {},
    leave: () => void events.push("leave"),
    at: ({ khz: to }, read) => void events.push(`${read ? "read" : "sent"} ${to}`),
  };
  return {
    link,
    io,
    sent,
    events,
    turnTo: (to: number) => ([band, khz] = [Math.floor(to / 1000), to]),
  };
}

describe("tuning", () => {
  it("sends the radio there and reads it back once", async () => {
    const radio = fakeRadio(9500);
    const target = am(6160);
    const end = await tuneRadio(radio.link, radio.io, () => target);
    expect(end).toMatchObject({ there: true, status: { khz: 6160 } });
    expect(radio.sent).toEqual(["B6", "F6160", "?"]);
  });

  it("goes on to a newer target without asking in between", async () => {
    const radio = fakeRadio(6000);
    const targets = [am(6160), am(6170), am(6180)];
    let i = 0;
    const io = { ...radio.io, rest: async () => void (i = Math.min(i + 1, 2)) };
    const end = await tuneRadio(radio.link, io, () => targets[i]);
    expect(end.status.khz).toBe(6180);
    expect(radio.sent).toEqual(["B6", "F6160", "F6170", "F6180", "?"]);
  });

  it("does not wait at a target that was given up while its commands went out", async () => {
    const radio = fakeRadio(6000);
    let target = am(6160);
    let rests = 0;
    const io: TuneIO = {
      ...radio.io,
      run(command) {
        if (command.send === "F6160") target = am(6170);
        return radio.io.run(command);
      },
      rest: async () => void rests++,
    };
    await tuneRadio(radio.link, io, () => target);
    expect(rests).toBe(1);
    // What the radio reports between "leave" and "sent" belongs to neither frequency.
    expect(radio.events).toEqual(["leave", "sent 6160", "leave", "sent 6170", "read 6170"]);
  });

  it("starts over once when the radio was still deaf, and gives up on a silent one", async () => {
    const radio = fakeRadio(9500);
    let deaf = 3;
    const io: TuneIO = {
      ...radio.io,
      async run(command) {
        if (deaf-- <= 0) return radio.io.run(command);
        if (command.send === "?") throw new Error("no answer");
        return undefined as never;
      },
    };
    const target = am(6160);
    const end = await tuneRadio(radio.link, io, () => target);
    expect(end).toMatchObject({ there: true, status: { khz: 6160 } });
    expect(radio.sent).toEqual(["B6", "F6160", "?"]);
    deaf = 99;
    await expect(tuneRadio(radio.link, io, () => target)).rejects.toThrow("no answer");
  });

  it("tries again when the knob had moved the radio to another band", async () => {
    const radio = fakeRadio(6000);
    radio.turnTo(9500);
    const target = am(6160);
    const known = { khz: 6000, mode: "AM", band: "6" } as const;
    const end = await tuneRadio(radio.link, radio.io, () => target, known);
    expect(end.there).toBe(true);
    expect(radio.sent).toEqual(["F6160", "?", "B6", "F6160", "?"]);
  });

  it("sets the mode once it knows the one the radio is in", async () => {
    let mode: Mode = "LSB";
    const sent: string[] = [];
    const radio = fakeRadio(6000);
    const link: ReceiverLink = {
      ...radio.link,
      status: () => ({ send: "?", end: { kind: "line" }, parse: () => ({ khz: 6160, mode }) }),
      tune: (target, now) => ({
        commands:
          !now || now.mode === target.mode
            ? []
            : [{ ...step("mode"), parse: () => void (mode = target.mode) }],
        expect: target,
      }),
    };
    const io: TuneIO = {
      ...radio.io,
      async run(command) {
        sent.push(command.send);
        return command.parse({ text: "", bytes: new Uint8Array() });
      },
    };
    const target = am(6160);
    expect((await tuneRadio(link, io, () => target)).status.mode).toBe("AM");
    expect(sent).toEqual(["?", "mode", "?"]);
    // A radio whose mode cannot be set from here is asked once and left alone.
    mode = "LSB";
    sent.length = 0;
    const fixed = await tuneRadio({ ...link, tuneModes: ["FM"] }, io, () => target);
    expect(fixed).toMatchObject({ there: true, status: { mode: "LSB" } });
    expect(sent).toEqual(["?"]);
  });

  it("says so when the radio does not take the frequency", async () => {
    const radio = fakeRadio(9500);
    const target = am(6160);
    const io: TuneIO = {
      ...radio.io,
      run: (command) =>
        command.send === "?" ? radio.io.run(command) : Promise.resolve(undefined as never),
    };
    const end = await tuneRadio(radio.link, io, () => target);
    expect(end).toMatchObject({ there: false, status: { khz: 9500 } });
  });
});

describe("a survey", () => {
  const survey = (heard: () => readonly LinkSignal[], stopped = () => false) => {
    const radio = fakeRadio(6000);
    const io: SurveyIO = { ...radio.io, heard, stopped };
    const now = { khz: 6000, mode: "AM", band: "6" } as const;
    const targets = [6100, 6160, 6170, 6180].map(am);
    return surveyRadio(radio.link, io, targets, now, () => {}).then((n) => [n, radio.sent.length]);
  };

  it("visits every station, and gives up when the radio sends no readings", async () => {
    expect(await survey(() => [{ rssi: 20, snr: 3 }])).toEqual([4, 4]);
    expect(await survey(() => [])).toEqual([0, 2]);
  });

  it("stops when the listener wants it to", async () => {
    let visits = 0;
    const heard = () => (visits++, [{ rssi: 20, snr: 3 }]);
    expect(await survey(heard, () => visits >= 2)).toEqual([2, 2]);
  });

  it("takes the middle reading", () => {
    const at = 5;
    expect(middle([], at)).toBeUndefined();
    const crackle = [
      { rssi: 20, snr: 0 },
      { rssi: 60, snr: 25 },
      { rssi: 22, snr: 1 },
    ];
    expect(middle(crackle, at)).toEqual({ rssi: 22, snr: 1, at });
  });
});
