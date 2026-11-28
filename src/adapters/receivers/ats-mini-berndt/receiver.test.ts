import { describe, it, expect } from "vite-plus/test";
import { readFileSync } from "node:fs";
import { atsMiniBerndt } from "./index.ts";
import type { ListItem } from "../../../domain/types.ts";

const r = atsMiniBerndt();
const ex = (id: string) => r.exporters.find((e) => e.id === id)!;
const im = (id: string) => r.importers.find((e) => e.id === id)!;
const fx = (n: string) => readFileSync(new URL(`./fixtures/${n}`, import.meta.url), "utf8");

const item = (
  kind: ListItem["kind"],
  khz: number,
  mode: ListItem["mode"],
  label: string,
): ListItem => ({
  key: `${kind}${khz}`,
  kind,
  khz,
  mode,
  label,
});
const items = [
  item("broadcast", 6175, "AM", "Radio Österreich, Wien"),
  item("broadcast", 6175, "AM", "Beispiel Sender"),
  item("broadcast", 1323, "AM", "Sehr langer Stationsname hier"),
  item("fm", 95500, "FM", "Antenne"),
  item("activity", 7100, "LSB", "40 m ham"),
  item("activity", 14250, "USB", "20 m ham"),
];

describe("exporters", () => {
  it("user.txt: broadcasts only, merged per kHz, ASCII, ascending", () => {
    const out = ex("user-txt").build(items);
    expect(out.text).toBe(["9998", "1323,Sehr langer Stat", "6175,Radio Osterreich W"].join("\n"));
    expect(out.warnings.join(" ")).toMatch(/3 FM or activity/);
  });
  it("mem.txt: byte-identical layout from slot 50", () => {
    const out = ex("mem-txt").build(items, { firstSlot: 50 });
    expect(out.text).toBe(
      [
        "9999",
        "50,01323,2,3,0",
        "51,06175,6,3,0",
        "52,07100,7,1,0",
        "53,14250,12,2,0",
        "54,09550,0,0,0",
      ].join("\n"),
    );
  });
  it("mem.txt: overflow is cut and warned", () => {
    const out = ex("mem-txt").build(items, { firstSlot: 63 });
    expect(out.text.split("\n")).toHaveLength(3);
    expect(out.warnings.join(" ")).toMatch(/do not fit/);
  });
});

describe("importers", () => {
  it("etm FM with and without RDS", () => {
    const s = im("etm-txt").parse(fx("etm-fm.txt"));
    expect(s).toEqual([
      { khz: 90000, mode: "FM", level: 45, label: "Test Radio", pi: "D312" },
      { khz: 95500, mode: "FM", level: 72, label: "Beispiel 1", pi: "D313" },
      { khz: 98900, mode: "FM", level: 88 },
    ]);
  });
  it("etm AM with CRLF", () => {
    const s = im("etm-txt").parse(fx("etm-am.txt"));
    expect(s.map((x) => [x.khz, x.mode])).toEqual([
      [648, "AM"],
      [6175, "AM"],
      [9770, "AM"],
    ]);
  });
  it("etm with +-fenced RDS names", () => {
    expect(im("etm-txt").parse(fx("etm-fm-plus.txt"))).toEqual([
      { khz: 87400, mode: "FM", level: 39 },
      { khz: 90000, mode: "FM", level: 47, label: "Test 5", pi: "D312" },
      { khz: 89400, mode: "FM", level: 54, label: "NEWS89.4", pi: "DD9F" },
    ]);
    const am = im("etm-txt").parse(fx("etm-am-plus.txt"));
    expect(am.map((x) => [x.khz, x.mode, x.label])).toEqual([
      [648, "AM", undefined],
      [6175, "AM", undefined],
    ]);
  });
  it("memo.txt", () => {
    const s = im("memo-txt").parse(fx("memo.txt"));
    expect(s.map((x) => [x.khz, x.mode])).toEqual([
      [90000, "FM"],
      [6000, "AM"],
      [7100, "LSB"],
      [14250, "USB"],
    ]);
  });
});

describe("tuningHint", () => {
  const band = {
    id: "mw",
    label: "MW",
    kind: "mw",
    fromKhz: 531,
    toKhz: 1700,
    mode: "AM",
    stepKhz: 9,
  } as const;
  it("mw step 9, fm 100, ssb 0.1", () => {
    expect(r.tuningHint({ khz: 900, mode: "AM", band }).stepKhz).toBe(9);
    expect(r.tuningHint({ khz: 95500, mode: "FM", band }).stepKhz).toBe(100);
    expect(r.tuningHint({ khz: 4583, mode: "USB", band }).notes.join()).toMatch(/4581\.82/);
  });
});

describe("tuning hint band note", () => {
  const rx = atsMiniBerndt();
  const band = {
    id: "x",
    label: "x",
    kind: "sw",
    fromKhz: 0,
    toKhz: 0,
    mode: "AM",
    stepKhz: 5,
  } as const;
  it("names the narrowest preset, or the catch-all", () => {
    expect(rx.tuningHint({ khz: 6090, mode: "AM", band }).notes[0]).toBe(
      "Band SW2 (5500–6500 kHz)",
    );
    expect(rx.tuningHint({ khz: 24000, mode: "AM", band }).notes[0]).toBe(
      "Band ALL (named SW in newer builds)",
    );
    expect(rx.tuningHint({ khz: 7100, mode: "LSB", band }).notes[0]).toBe(
      "Band 40M (6500–7300 kHz)",
    );
  });
});

describe("mem.txt band codes", () => {
  const line = (rx: ReturnType<typeof atsMiniBerndt>, khz: number, mode: "AM" | "FM" = "AM") =>
    rx.exporters
      .find((e) => e.id === "mem-txt")!
      .build([item(mode === "FM" ? "fm" : "broadcast", khz, mode, "x")], { firstSlot: 1 })
      .text.split("\n")[1];
  it("writes the index of the narrowest preset", () => {
    const rx = atsMiniBerndt();
    expect(line(rx, 1755)).toBe("01,01755,3,3,0");
    expect(line(rx, 6090)).toBe("01,06090,6,3,0");
    expect(line(rx, 7250)).toBe("01,07250,7,3,0");
    expect(line(rx, 9005)).toBe("01,09005,8,3,0");
    expect(line(rx, 18950)).toBe("01,18950,19,3,0");
    expect(line(rx, 648)).toBe("01,00648,2,3,0");
    expect(line(rx, 198)).toBe("01,00198,1,3,0");
    expect(line(rx, 95500, "FM")).toBe("01,09550,0,0,0");
  });
  it('memBand "all" writes the catch-all index for AM and SSB', () => {
    const rx = atsMiniBerndt({ memBand: "all" });
    expect(line(rx, 6090)).toBe("01,06090,19,3,0");
    expect(line(rx, 198)).toBe("01,00198,19,3,0");
    expect(line(rx, 95500, "FM")).toBe("01,09550,0,0,0");
  });
  it("names the codes used, in preset mode only", () => {
    const build = (m: "preset" | "all") =>
      atsMiniBerndt({ memBand: m })
        .exporters.find((e) => e.id === "mem-txt")!
        .build(items, { firstSlot: 1 })
        .warnings.join(" ");
    expect(build("preset")).toContain("(0 = FM, 2 = MW2, 6 = SW2, 7 = 40M, 12 = 20M)");
    expect(build("all")).not.toContain("BAND menu");
  });
});
