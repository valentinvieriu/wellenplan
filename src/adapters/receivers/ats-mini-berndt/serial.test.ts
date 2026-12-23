import { describe, it, expect } from "vite-plus/test";
import type { LinkCommand, MemoryEntry } from "../../../ports/index.ts";
import { atsMiniBerndt } from "./index.ts";
import { parseDrive, parseFile, parseMemories, parseStations, parseStatus } from "./serial.ts";
import { textFrom } from "../../../app/radio-link.ts";

const link = atsMiniBerndt().link!;
const sends = (commands: readonly { send: string }[]) => commands.map((c) => c.send);
const reply = <T>(command: LinkCommand<T>, text: string): T =>
  command.parse({ text, bytes: new Uint8Array() });
/** True once the command's `seen` end accepts the text. */
const done = (command: LinkCommand<unknown>, text: string) =>
  command.end.kind === "seen" && command.end.done(text);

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

  it("tunes inside the band the radio is in, and changes the band only when it must", () => {
    const fm = parseStatus("400,6400,84,FM ,FM ,5,10,16,6,4.70");
    const all = parseStatus("400,6070,84,SW ,LSB,5,0,0,0,4.84");
    const sw2 = { ...all, band: "SW2" };
    const tune = (khz: number, mode: "AM" | "FM" | "USB", now?: typeof fm) => {
      const { commands, expect: then } = link.tune!({ khz, mode }, now);
      return [...sends(commands), then.khz, then.mode, then.band];
    };
    expect(tune(102800, "FM", fm)).toEqual(["F10280\n", 102800, "FM", "FM"]);
    expect(tune(102800, "FM", all)).toEqual(["B0\n", "F10280\n", 102800, "FM", "FM"]);
    expect(tune(6160, "AM", fm)).toEqual(["B6\n", "F6160\n", 6160, "AM", "SW2"]);
    // The all-band entry takes every frequency. `m` goes back one mode, `M` on to the next.
    expect(tune(9500, "AM", all)).toEqual(["m\n", "F9500\n", 9500, "AM", "SW"]);
    expect(tune(9500, "USB", all)).toEqual(["M\n", "F9500\n", 9500, "USB", "SW"]);
    expect(tune(9500, "USB", fm)).toEqual(["B9\n", "m\n", "F9500\n", 9500, "USB", "SW4"]);
    expect(tune(9500, "AM", { ...sw2, mode: "AM" })).toEqual([
      "B9\n",
      "F9500\n",
      9500,
      "AM",
      "SW4",
    ]);
    // From anywhere: always name the band.
    expect(tune(6160, "AM")).toEqual(["B6\n", "F6160\n", 6160, "AM", "SW2"]);
    expect(() => link.tune!({ khz: 40000, mode: "AM" }, fm)).toThrow(RangeError);
    // Such a step leaves the radio ready for the next one.
    expect(link.tune!({ khz: 6160, mode: "AM" }).commands[0].nextMs).toBeLessThan(1000);
  });

  it("reads the signal the radio sends on its own", () => {
    expect(link.signal!("13\t0")).toEqual({ rssi: 13, snr: 0 });
    expect(link.signal!("400,6070,84,SW ,AM ,5,0,0,0,4.84")).toBeUndefined();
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

  it("reads lists and files from their replies", () => {
    expect(parseStations("9998\n  147,Example One\n 3955,Example Two\n 6000,\n")).toEqual([
      { khz: 147, mode: "AM", label: "Example One" },
      { khz: 3955, mode: "AM", label: "Example Two" },
      { khz: 6000, mode: "AM", label: "" },
    ]);
    expect(parseFile("\n9997\nbattery 1\n\nDone.\n")).toBe("9997\nbattery 1\n");
    expect(parseFile("Failed to open file: /nope.txt\n\nDone.\n")).toBeUndefined();
    expect(link.unsolicited!("13\t0")).toBe(true);
    expect(link.unsolicited!("400,6070,84,SW ,AM ,5,0,13,0,4.84")).toBe(false);
  });

  it("reads the drive with its folders, to the last of several space lines", () => {
    const space = ["Total Space: 1.328 MB", "Free  Space: 0.586 MB"];
    const lines = [
      "a.txt\t\t\tSize: 37",
      ".one/",
      "\tdeeper/",
      "Failed to open directory: /deeper",
      ...space,
      ".two/",
      "\tuser.txt\t\t\tSize: 9",
      ...space,
      "user.txt\t\t\tSize: 2048",
      ...space,
    ];
    const drive = link.drive!();
    expect(drive.send).toBe("dir");
    const text = `${lines.join("\r\n")}\r\n`;
    for (let n = 1; n < lines.length; n++) {
      expect(done(drive, `${lines.slice(0, n).join("\r\n")}\r\n`)).toBe(false);
    }
    expect(done(drive, text)).toBe(true);
    expect(parseDrive(text)).toEqual({
      files: [
        { name: "a.txt", bytes: 37 },
        { name: ".two/user.txt", bytes: 9 },
        { name: "user.txt", bytes: 2048 },
      ],
      totalBytes: 1392509,
      freeBytes: 614466,
    });
  });

  it("takes a file only whole, by the size in the drive's listing", () => {
    const content = "9998\r\n6000,Example One\r\n";
    const drive = { files: [{ name: "user.txt", bytes: content.length }] };
    const raw = (text: string) => ({
      text: text.replace(/\r/g, ""),
      bytes: Uint8Array.from(text, (c) => c.charCodeAt(0)),
    });
    const read = link.stations!.read(drive);
    const whole = [{ khz: 6000, label: "Example One" }];
    expect(read.parse(raw(`\r\n${content}\nDone.\r\n`))).toEqual(whole);
    // What the radio sends on its own around the reply does not count.
    expect(read.parse(raw(`Title\r\n\r\n${content}\nDone.\r\n13\t0\r\n`))).toEqual(whole);
    expect(() => read.parse(raw("\r\n9998\r\n6000,Ex\nDone.\r\n"))).toThrow(/did not send all/);
    // Cut by as many bytes as a line break in front has: the start must not be mistaken.
    for (const before of ["", "13\t0\r\n", "13\t0\r\n13\t0\r\n", "Title\r\n"]) {
      for (let cut = 1; cut < content.length; cut++) {
        const part = `${before}\r\n${content.slice(0, -cut)}\nDone.\r\n`;
        expect(() => read.parse(raw(part))).toThrow(/did not send all/);
      }
    }
    const none = link.stations!.read({ files: [] });
    const missing = "Failed to open file: /user.txt\r\n\nDone.\r\n";
    expect(none.parse(raw(missing))).toBeUndefined();
    expect(() => none.parse(raw(`\r\n${content}\nDone.\r\n`))).toThrow(/listing/);
    expect(() => read.parse(raw(missing))).toThrow();
  });

  it("starts a list at its header", () => {
    for (const [command, header] of [
      [link.memories!.read(), "9999"],
      [link.stations!.readActive!(), "9998"],
      [link.scan!(), "ETM at 01.01.1970 - 00:20 Local"],
    ] as const) {
      const end = command.end;
      if (end.kind !== "idle") throw new Error("not a list");
      expect(textFrom(`Title\n${header}\nrest`, end.starts)).toBe(`${header}\nrest`);
      expect(textFrom("Title\n", end.starts)).toBe("");
    }
  });
});

describe("memories", () => {
  const memories = link.memories!;
  const fm: MemoryEntry = { slot: 1, khz: 95500, mode: "FM", raw: { band: 0, bfo: 59 } };
  const sw: MemoryEntry = { slot: 22, khz: 6000, mode: "AM", raw: { band: 19, bfo: 0 } };

  it("reads used slots and skips free ones", () => {
    const text = "9999\n01,09550,0,0,59\n05,09999,19,3,0\n22,06000,19,3,0\n70,06000,19,3,0\n";
    expect(parseMemories(text)).toEqual([fm, sw]);
    expect(reply(memories.read(), text)).toEqual([fm, sw]);
    expect(memories.read().send).toBe("4");
  });

  it("rejects what the radio cannot store", () => {
    expect(memories.problem!({ khz: 9999, mode: "AM" })).toMatch(/9999/);
    expect(memories.problem!({ khz: 99990, mode: "FM" })).toMatch(/99.99 MHz/);
    expect(memories.problem!({ khz: 50000, mode: "FM" })).toBeDefined();
    expect(memories.problem!({ khz: 95555, mode: "FM" })).toMatch(/steps/);
    expect(memories.problem!({ khz: 31000, mode: "USB" })).toBeDefined();
    expect(memories.problem!({ khz: 7100, mode: "LSB" })).toBeUndefined();
  });

  it("sends only the slots that differ and frees the ones removed", () => {
    const to: MemoryEntry[] = [fm, { slot: 3, khz: 7100, mode: "LSB" }, { ...sw, khz: 6010 }];
    const out = memories.write(to, [fm, sw, { slot: 40, khz: 1000, mode: "AM" }]);
    expect(out.problems).toEqual([]);
    expect(out.filename).toBe("mem.txt");
    const [, slot3, slot22, slot40] = out.text.split("\n");
    expect(slot3).toMatch(/^03,07100,\d+,1,0$/);
    expect(slot22).toBe("22,06010,19,3,0");
    expect(slot40).toBe("40,09999,19,3,0");
    expect(out.text.split("\n")).toHaveLength(4);
    expect(out.commands).toHaveLength(1);
    const [command] = out.commands;
    expect(command.send).toBe(`${out.text}\n`);
    expect(command.lineMs).toBe(450);
    expect(() => reply(command, "Done.\n")).toThrow();
    expect(() => reply(command, "Receiving Memories...\nError in line: 3\nDone.\n")).toThrow();
    expect(reply(command, "Receiving Memories...\nDone.\n")).toBeUndefined();

    expect(memories.write([fm, sw], [sw, fm]).commands).toEqual([]);
    const bad = memories.write([fm, { ...sw, slot: 1 }, { ...sw, slot: 65 }], []);
    expect(bad.problems).toHaveLength(2);
    expect(bad.commands).toEqual([]);
  });

  it("reads and removes mem.txt", () => {
    const file = memories.startFile!;
    expect(file.read().send).toBe("type mem.txt");
    expect(reply(file.read(), "\n9999\n22,06000,19,3,0\n\nDone.\n")).toEqual([sw]);
    expect(reply(file.read(), "Failed to open file: /mem.txt\nDone.\n")).toBeUndefined();
    expect(file.remove().send).toBe("remove mem.txt");
    expect(reply(file.remove(), "deleting mem.txt\nDone.\n")).toBeUndefined();
  });
});

describe("station directory", () => {
  const stations = link.stations!;

  it("reads the listener's list only under its header", () => {
    expect(stations.read().send).toBe("type user.txt");
    expect(reply(stations.read(), "\n9998\n6000,Example One\n\nDone.\n")).toEqual([
      { khz: 6000, label: "Example One" },
    ]);
    expect(reply(stations.read(), "\n6000,Example One\nDone.\n")).toBeUndefined();
    expect(reply(stations.read(), "Failed to open file: /user.txt\nDone.\n")).toBeUndefined();
    expect(reply(stations.readActive!(), "9998\n  147,Example One\n")).toEqual([
      { khz: 147, label: "Example One" },
    ]);
  });

  it("writes user.txt with copy, sorted, and checks what the radio loaded", () => {
    const out = stations.write([
      { khz: 9500.2, label: "Example, Two" },
      { khz: 6000, label: "Example One with a long name" },
    ]);
    expect(out.problems).toEqual([]);
    expect(out.text).toBe("9998\n6000,Example One with\n9500,Example Two");
    const [command] = out.commands;
    expect(command.send).toBe("copy user.txt\n9998\n6000,Example One with\n9500,Example Two\n");
    expect(command.lineMs).toBe(350);
    const stored = "1 9998\n2 6000,Example One with a\n3 9500,Example Two\n-----------------\n";
    expect(done(command, `${stored}3 entries found.\nUserdata found\n`)).toBe(false);
    const ok = `${stored}3 entries found.\nUserdata found\n2 user stations ready.\n`;
    expect(done(command, ok)).toBe(true);
    expect(reply(command, ok)).toBeUndefined();
    expect(() => reply(command, `${stored}2 entries found.\n`)).toThrow(/2 of 3/);
    expect(command.maxGapMs).toBeLessThan(5000);
    // No count follows this one.
    expect(done(command, "copy user.txt\n\nFailed to save incoming data\n")).toBe(true);
    expect(() => reply(command, "copy user.txt\n\nFailed to save incoming data\n")).toThrow(
      /could not open/,
    );
    expect(stations.write([{ khz: 6000, label: "Example One" }]).warnings.join()).not.toMatch(
      /another form/,
    );
    expect(out.warnings.join()).toMatch(/2 name\(s\) .* 6000 kHz "Example One with"/);
    expect(() => reply(command, `${stored}3 entries found.\n No 9998 found\n`)).toThrow();
    expect(() => reply(command, `${stored}3 entries found.\n1 user stations ready.\n`)).toThrow();

    expect(stations.write([]).text).toBe("9998");
    expect(stations.write([]).commands).toHaveLength(1);
    expect(stations.label("Ünïcode, name")).toBe("Unicode name");
  });

  it("refuses lists the radio would not take", () => {
    expect(stations.write([{ khz: 100, label: "Example" }]).problems).toHaveLength(1);
    expect(
      stations.write([
        { khz: 6000, label: "Example" },
        { khz: 6000.4, label: "Other" },
      ]).problems,
    ).toHaveLength(1);
    expect(stations.write([{ khz: 6000, label: "" }]).commands).toEqual([]);
  });
});

describe("settings", () => {
  const settings = link.settings!;

  it("reads setting.txt and the radio's export", () => {
    expect(settings.read().send).toBe("type setting.txt");
    expect(reply(settings.read(), "\n9997\nvolume 20\n\nDone.\n")).toEqual([
      { key: "volume", value: "20" },
    ]);
    expect(reply(settings.read(), "Failed to open file: /setting.txt\nDone.\n")).toBeUndefined();
    const current = settings.current!.read();
    expect(current.send).toBe("type settings.txt");
    // The export's inverted switches come out as setting.txt reads them.
    expect(reply(current, "\n9997\nseek 0\nvolume 1\n\nDone.\n")).toEqual([
      { key: "seek", value: "1" },
      { key: "volume", value: "1" },
    ]);
  });

  it("writes setting.txt with copy and refuses bad lines", () => {
    const out = settings.write([
      { key: "volume", value: "20" },
      { key: "greyscale", value: "1" },
    ]);
    expect(out.problems).toEqual([]);
    expect(out.filename).toBe("setting.txt");
    expect(out.commands[0].send).toBe("copy setting.txt\n9997\nvolume 20\ngreyscale 1\n");
    expect(settings.write([]).commands[0].send).toBe("copy setting.txt\n9997\n");
    const bad = settings.write([
      { key: "volume", value: "99" },
      { key: "volume", value: "20" },
    ]);
    expect(bad.problems).toHaveLength(2);
    expect(bad.commands).toEqual([]);
  });
});
