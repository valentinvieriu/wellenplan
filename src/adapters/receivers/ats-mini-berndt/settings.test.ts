import { describe, it, expect } from "vite-plus/test";
import { berndtSettingFields, decodeExport, settingProblem } from "./settings.ts";
import { atsMiniBerndtPresets } from "./presets.ts";
import { userTxt, memTxt } from "./export.ts";
import type { ListItem } from "../../../domain/types.ts";

const fields = berndtSettingFields(atsMiniBerndtPresets);
const b = (khz: number, label = "x"): ListItem => ({
  key: `b${khz}`,
  kind: "broadcast",
  khz,
  mode: "AM",
  label,
});

describe("settings", () => {
  it("decodeExport flips seek, play and noise only", () => {
    expect(
      decodeExport([
        { key: "seek", value: "0" },
        { key: "play", value: "1" },
        { key: "noise", value: "0" },
        { key: "slow", value: "0" },
        { key: "unknown", value: "1" },
      ]),
    ).toEqual([
      { key: "seek", value: "1" },
      { key: "play", value: "0" },
      { key: "noise", value: "1" },
      { key: "slow", value: "0" },
      { key: "unknown", value: "1" },
    ]);
  });
  it("refuses lines the firmware runs as commands", () => {
    for (const key of ["erase", "del", "dir", "user", "ram"])
      expect(settingProblem(fields, { key, value: "" })).toMatch(/command/);
    expect(settingProblem(fields, { key: "erase", value: " " })).toMatch(/command/);
    expect(settingProblem(fields, { key: "foo", value: "1\nerase" })).toMatch(/one line/);
    expect(settingProblem(fields, { key: "showall", value: "1" })).toMatch(/command/);
    expect(settingProblem(fields, { key: "Dir", value: "" })).toBeUndefined();
    expect(settingProblem(fields, { key: "volume", value: "10" })).toBeUndefined();
  });
  it("offers band 20, and takes the station 529 the firmware accepts", () => {
    expect(settingProblem(fields, { key: "band", value: "20" })).toBeUndefined();
    expect(settingProblem(fields, { key: "band", value: "21" })).toBeDefined();
    expect(settingProblem(fields, { key: "station", value: "529" })).toBeUndefined();
    expect(settingProblem(fields, { key: "station", value: "530" })).toBeDefined();
  });
});

describe("export limits", () => {
  it("mem.txt leaves out frequency 9999", () => {
    const rx = memTxt({ presets: atsMiniBerndtPresets, memBand: "preset" });
    const out = rx.build([b(9999), b(6175)], { firstSlot: 1 });
    expect(out.text.split("\n")).toHaveLength(2);
    expect(out.warnings.join(" ")).toMatch(/1 item\(s\) left out/);
    const fm = rx.build([{ ...b(99990), kind: "fm", mode: "FM" }], { firstSlot: 1 });
    expect(fm.text).toBe("9999");
  });
  it("user.txt keeps 147 to 30000 kHz and 1000 entries", () => {
    expect(userTxt.build([b(100), b(6175), b(30001)]).text).toBe("9998\n6175,x");
    const many = Array.from({ length: 1002 }, (_, i) => b(200 + i));
    const out = userTxt.build(many);
    expect(out.text.split("\n")).toHaveLength(1001);
    expect(out.warnings.join(" ")).toMatch(/2 station\(s\) left out: user.txt holds at most 1000/);
  });
});
