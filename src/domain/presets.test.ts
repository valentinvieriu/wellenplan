import { expect, test } from "vite-plus/test";
import { presetFor } from "./presets.ts";

const presets = [
  { label: "WIDE", fromKhz: 1000, toKhz: 5000 },
  { label: "NARROW", fromKhz: 2000, toKhz: 3000 },
  { label: "TWIN", fromKhz: 2000, toKhz: 3000 },
  { label: "ALL", fromKhz: 100, toKhz: 30000, catchAll: true },
];

test("overlap picks the narrower preset, ties the earlier one", () => {
  expect(presetFor(presets, 2500)?.label).toBe("NARROW");
  expect(presetFor(presets, 4000)?.label).toBe("WIDE");
});
test("catch-all only as fallback", () => {
  expect(presetFor(presets, 20000)?.label).toBe("ALL");
});
test("outside everything or no presets is undefined", () => {
  expect(presetFor(presets, 50)).toBeUndefined();
  expect(presetFor([], 2500)).toBeUndefined();
  expect(presetFor(undefined, 2500)).toBeUndefined();
});
test("boundaries are inclusive", () => {
  expect(presetFor(presets, 2000)?.label).toBe("NARROW");
  expect(presetFor(presets, 3000)?.label).toBe("NARROW");
  expect(presetFor(presets, 5000)?.label).toBe("WIDE");
});
