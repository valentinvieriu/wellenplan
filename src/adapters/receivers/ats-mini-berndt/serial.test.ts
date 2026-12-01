import { describe, it, expect } from "vite-plus/test";
import { atsMiniBerndt } from "./index.ts";
import { parseFile, parseStations, parseStatus } from "./serial.ts";

const link = atsMiniBerndt().link!;
const sends = (commands: readonly { send: string }[]) => commands.map((c) => c.send);

describe("serial link", () => {
  it("reads the status line: FM counts in 10 kHz, AM in kHz", () => {
    expect(parseStatus("400,10280,84,FM ,FM ,5,10,30,17,4.80\r\n")).toEqual({
      khz: 102800,
      mode: "FM",
      band: "FM",
      volume: 10,
      rssi: 30,
      snr: 17,
      batteryV: 4.8,
      firmware: "400",
    });
    expect(parseStatus("400,6070,84,SW ,AM ,5,0,0,0,4.84")).toMatchObject({
      khz: 6070,
      mode: "AM",
      band: "SW",
    });
    expect(() => parseStatus("Userdata found")).toThrow();
  });

  it("tunes with a band switch only when the radio is in the other band", () => {
    const fm = parseStatus("400,6400,84,FM ,FM ,5,10,16,6,4.70");
    const sw = parseStatus("400,6070,84,SW ,AM ,5,0,0,0,4.84");
    const narrow = { ...sw, band: "SW2" };
    expect(sends(link.tune!({ khz: 102800, mode: "FM" }, fm))).toEqual(["F10280"]);
    expect(sends(link.tune!({ khz: 102800, mode: "FM" }, sw))).toEqual(["B0", "F10280"]);
    expect(sends(link.tune!({ khz: 6070, mode: "AM" }, fm))).toEqual(["B19", "F6070"]);
    expect(sends(link.tune!({ khz: 9500, mode: "AM" }, sw))).toEqual(["F9500"]);
    expect(sends(link.tune!({ khz: 9500, mode: "AM" }, narrow))).toEqual(["B19", "F9500"]);
    expect(() => link.tune!({ khz: 40000, mode: "AM" }, fm)).toThrow(RangeError);
  });

  it("builds clock, volume and file commands without a line ending", () => {
    expect(sends(link.setClock!(new Date(2026, 11, 1, 9, 5, 7)))).toEqual([
      "T09.05.07",
      "D01.12.2026",
    ]);
    expect(link.setVolume!(200).send).toBe("V62");
    expect(link.readFile!("user.txt").send).toBe("type user.txt");
    expect(() => link.readFile!("../x")).toThrow(RangeError);
  });

  it("writes My list as one memory block and expects the radio's confirmation", () => {
    const out = link.writeMemories!(
      [
        { key: "fm95500", kind: "fm", khz: 95500, mode: "FM", label: "Example FM" },
        { key: "broadcast6070", kind: "broadcast", khz: 6070, mode: "AM", label: "Example SW" },
      ],
      { firstSlot: 30 },
    );
    expect(out.command?.send).toBe(out.text);
    expect(out.text.split("\n")).toHaveLength(3);
    expect(out.text.startsWith("9999\n30,")).toBe(true);
    expect(() => out.command!.parse({ text: "Done.\n", bytes: new Uint8Array() })).toThrow();
    expect(
      out.command!.parse({ text: "Receiving Memories...\nDone.\n", bytes: new Uint8Array() }),
    ).toBeUndefined();
    expect(link.writeMemories!([]).command).toBeUndefined();
  });

  it("reads lists and files from their replies", () => {
    expect(parseStations("9998\n  147,Example One\n 3955,Example Two\n")).toEqual([
      { khz: 147, mode: "AM", label: "Example One" },
      { khz: 3955, mode: "AM", label: "Example Two" },
    ]);
    expect(parseFile("\n9997\nbattery 1\n\nDone.\n")).toBe("9997\nbattery 1\n");
    expect(parseFile("Failed to open file: /nope.txt\n\nDone.\n")).toBeUndefined();
    const memories = link.readMemories!().parse({
      text: "9999\n01,09550,0,0,59\n22,06000,19,3,0\n",
      bytes: new Uint8Array(),
    });
    expect(memories.stations.map((s) => [s.khz, s.mode])).toEqual([
      [95500, "FM"],
      [6000, "AM"],
    ]);
    expect(link.unsolicited!("13\t0")).toBe(true);
    expect(link.unsolicited!("400,6070,84,SW ,AM ,5,0,13,0,4.84")).toBe(false);
  });
});
