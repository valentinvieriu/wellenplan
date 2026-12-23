import { expect, test } from "vite-plus/test";
import { buildLanes, matchingLane } from "./lanes.ts";
import { BANDS } from "../domain/bands.ts";

const presets = [
  { label: "FM", fromKhz: 64000, toKhz: 108000 },
  { label: "WIDE", fromKhz: 4000, toKhz: 8000 },
  { label: "NARROW", fromKhz: 5500, toKhz: 6500 },
  { label: "ALL", fromKhz: 100, toKhz: 30000, catchAll: true },
];
const receiver = buildLanes({ bands: BANDS, presets });
const meter = buildLanes({ bands: BANDS, presets, groupBy: "bands" });
const labels = (l: readonly { label: string }[]) => l.map((g) => g.label);

test("the radio's bands: the catch-all first, then the menu order", () => {
  expect(receiver.by).toBe("receiver");
  expect(labels(receiver.groups)).toEqual(["ALL", "FM", "WIDE", "NARROW"]);
  expect(receiver.laneOf(6000)?.label).toBe("NARROW");
  expect(receiver.laneOf(4500)?.label).toBe("WIDE");
  expect(receiver.laneOf(20000)?.catchAll).toBe(true);
  expect(receiver.laneOf(50)).toBeUndefined();
});

test("the radio's bands: a frequency is under every preset that contains it", () => {
  expect(labels(receiver.membersOf(6000))).toEqual(["ALL", "WIDE", "NARROW"]);
  expect(labels(receiver.membersOf(4500))).toEqual(["ALL", "WIDE"]);
  expect(labels(receiver.membersOf(95500))).toEqual(["FM"]);
  expect(receiver.membersOf(50)).toEqual([]);
});

test("the meter bands: a frequency is under its band and All, FM only under FM", () => {
  expect(meter.by).toBe("bands");
  expect(labels(meter.groups).slice(0, 4)).toEqual(["All", "FM", "LW", "MW"]);
  expect(labels(meter.membersOf(6000))).toEqual(["All", "49 m"]);
  expect(labels(meter.membersOf(95500))).toEqual(["FM"]);
  expect(meter.laneOf(6000)?.label).toBe("49 m");
});

test("each list names the other one", () => {
  expect(receiver.laneOf(6000)?.other).toBe("49 m");
  expect(meter.laneOf(6000)?.other).toBe("NARROW");
  expect(receiver.laneOf(4500)?.other).toBe("60, 49, 41 m");
  expect(receiver.laneOf(95500)?.other).toBeUndefined();
});

test("without presets there are only the meter bands", () => {
  expect(buildLanes({ bands: BANDS, groupBy: "receiver" }).by).toBe("bands");
  expect(buildLanes({ bands: BANDS, presets: [] }).by).toBe("bands");
});

test("changing the list keeps the place on the dial", () => {
  const rank = (l: { label: string }) => (l.label === "49 m" ? 5 : 0);
  expect(matchingLane(receiver.laneOf(6000), meter, rank)?.label).toBe("49 m");
  expect(matchingLane(receiver.groups[0], meter, rank)?.label).toBe("All");
  expect(matchingLane(undefined, meter, rank)).toBeUndefined();
});
