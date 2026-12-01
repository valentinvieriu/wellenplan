import { describe, expect, it } from "vite-plus/test";
import type { MemoryEntry } from "../ports/index.ts";
import {
  changeText,
  compactMemories,
  diffMemories,
  diffSettings,
  diffStations,
  firstFreeSlot,
  moveMemory,
  placeMemory,
  putSetting,
  putStation,
  removeSetting,
  sameMemory,
  slotOf,
  sortStations,
} from "./radio-edit.ts";

const mem = (slot: number, khz: number, raw?: Record<string, number>): MemoryEntry => ({
  slot,
  khz,
  mode: "AM",
  raw,
});
const slots = (list: readonly MemoryEntry[]) => list.map((e) => `${e.slot}:${e.khz}`);

describe("memories", () => {
  const list = [mem(2, 6000), mem(3, 7000), mem(6, 9000)];

  it("moves down across free slots", () => {
    expect(slots(moveMemory(list, 2, 5))).toEqual(["2:7000", "5:6000", "6:9000"]);
  });

  it("moves up and shifts what lies between", () => {
    expect(slots(moveMemory(list, 6, 2))).toEqual(["2:9000", "3:6000", "4:7000"]);
  });

  it("leaves the input alone and ignores a move from an empty slot", () => {
    const copy = moveMemory(list, 4, 1);
    expect(copy).toEqual(list);
    expect(copy).not.toBe(list);
    expect(list[0].slot).toBe(2);
  });

  it("places over an occupied slot", () => {
    const out = placeMemory(list, { khz: 5000, mode: "AM" }, 3);
    expect(slots(out)).toEqual(["2:6000", "3:5000", "6:9000"]);
  });

  it("compacts and finds the first free slot", () => {
    expect(slots(compactMemories(list))).toEqual(["1:6000", "2:7000", "3:9000"]);
    expect(firstFreeSlot(list, 6)).toBe(1);
    expect(firstFreeSlot(list, 6, 2)).toBe(4);
    expect(firstFreeSlot([mem(1, 1), mem(2, 2)], 2)).toBeUndefined();
  });

  it("compares raw fields with a missing value as 0", () => {
    expect(sameMemory(mem(1, 6000, { bfo: 0 }), mem(9, 6000))).toBe(true);
    expect(sameMemory(mem(1, 6000, { bfo: 5 }), mem(1, 6000))).toBe(false);
    expect(slotOf(list, { khz: 7000, mode: "AM" })).toBe(3);
  });

  it("diffs added, changed and removed", () => {
    const draft = [mem(2, 6000), mem(3, 7100), mem(7, 5000)];
    expect([...diffMemories(list, draft)]).toEqual([
      [3, "changed"],
      [7, "added"],
      [6, "removed"],
    ]);
  });
});

describe("stations", () => {
  it("sorts, rounds and lets a later entry replace an earlier one", () => {
    const out = sortStations([
      { khz: 9000, label: "B" },
      { khz: 6000.2, label: "A" },
      { khz: 9000, label: "C" },
    ]);
    expect(out).toEqual([
      { khz: 6000, label: "A" },
      { khz: 9000, label: "C" },
    ]);
    expect(putStation(out, { khz: 6000, label: "Z" })[0].label).toBe("Z");
  });

  it("diffs per kHz", () => {
    const base = [
      { khz: 6000, label: "A" },
      { khz: 7000, label: "B" },
    ];
    const draft = [
      { khz: 6000, label: "A2" },
      { khz: 8000, label: "C" },
    ];
    expect([...diffStations(base, draft)]).toEqual([
      [6000, "changed"],
      [8000, "added"],
      [7000, "removed"],
    ]);
  });
});

describe("settings", () => {
  const lines = [
    { key: "a", value: "1" },
    { key: "b", value: "2" },
  ];

  it("puts in place or appends, and removes, keeping order", () => {
    expect(putSetting(lines, "a", "9").map((l) => l.value)).toEqual(["9", "2"]);
    expect(putSetting(lines, "c", "3").map((l) => l.key)).toEqual(["a", "b", "c"]);
    expect(removeSetting(lines, "a").map((l) => l.key)).toEqual(["b"]);
  });

  it("diffs per key and words the count", () => {
    const d = diffSettings(lines, putSetting(removeSetting(lines, "b"), "c", "3"));
    expect([...d]).toEqual([
      ["c", "added"],
      ["b", "removed"],
    ]);
    expect([changeText(0), changeText(1), changeText(3)]).toEqual([
      "No changes",
      "1 change",
      "3 changes",
    ]);
  });
});
