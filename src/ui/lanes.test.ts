import { expect, test } from "vite-plus/test";
import { buildLanes } from "./lanes.ts";
import type { Band } from "../domain/types.ts";

const presets = [
  { label: "WIDE", fromKhz: 4000, toKhz: 8000 },
  { label: "NARROW", fromKhz: 5500, toKhz: 6500 },
  { label: "ALL", fromKhz: 100, toKhz: 30000, catchAll: true },
];
const bands: Band[] = [
  { id: "49m", label: "49 m", kind: "sw", fromKhz: 5900, toKhz: 6200, mode: "AM", stepKhz: 5 },
];

test("receiver mode groups by preset in menu order", () => {
  const l = buildLanes({ bands, presets, groupBy: "receiver" });
  expect(l.by).toBe("receiver");
  expect(l.groups.map((g) => g.label)).toEqual(["WIDE", "NARROW", "ALL"]);
  expect(l.laneOf(6000)?.label).toBe("NARROW");
  expect(l.laneOf(4500)?.label).toBe("WIDE");
  expect(l.laneOf(20000)?.label).toBe("ALL");
  expect(l.laneOf(20000)?.catchAll).toBe(true);
  expect(l.laneOf(50)).toBeUndefined();
});

test("receiver mode: the broadcast band is the secondary label", () => {
  const l = buildLanes({ bands, presets });
  expect(l.secondaryOf(6000)).toMatchObject({ label: "49 m", tag: false });
  expect(l.secondaryOf(4500)).toMatchObject({ label: "between bands", tag: false });
});

test("bands mode groups by band and labels with the preset", () => {
  const l = buildLanes({ bands, presets, groupBy: "bands" });
  expect(l.by).toBe("bands");
  expect(l.groups.map((g) => g.id)).toEqual(["49m"]);
  expect(l.secondaryOf(6000)).toMatchObject({ label: "NARROW", tag: true });
});

test("no presets falls back to bands", () => {
  expect(buildLanes({ bands, groupBy: "receiver" }).by).toBe("bands");
  expect(buildLanes({ bands, presets: [] }).by).toBe("bands");
});

test("receiver mode: a frequency is a member of every preset whose range contains it", () => {
  const l = buildLanes({ bands, presets });
  expect(l.membersOf(6000).map((g) => g.label)).toEqual(["WIDE", "NARROW", "ALL"]);
  expect(l.membersOf(4500).map((g) => g.label)).toEqual(["WIDE", "ALL"]);
  expect(l.membersOf(5500).map((g) => g.label)).toEqual(["WIDE", "NARROW", "ALL"]);
  expect(l.membersOf(5499).map((g) => g.label)).toEqual(["WIDE", "ALL"]);
});

test("the catch-all contains everything but FM, FM is only in FM", () => {
  const fm = { label: "FM", fromKhz: 64000, toKhz: 108000 };
  const l = buildLanes({ bands, presets: [fm, ...presets] });
  expect(l.membersOf(20000).map((g) => g.label)).toEqual(["ALL"]);
  expect(l.membersOf(95500).map((g) => g.label)).toEqual(["FM"]);
  expect(l.membersOf(50)).toEqual([]);
});

test("bands mode: membership is the band alone", () => {
  const l = buildLanes({ bands, presets, groupBy: "bands" });
  expect(l.membersOf(6000, bands[0]).map((g) => g.id)).toEqual(["49m"]);
});
