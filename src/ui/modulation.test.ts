import { describe, expect, it } from "vite-plus/test";
import { heard, loudness, sideband, wave } from "./modulation.ts";

const PAUSE = 0.5;
const strength = (mode: Parameters<typeof wave>[0], from: number, to: number) =>
  Math.max(
    ...Array.from({ length: 400 }, (_, i) => Math.abs(wave(mode, from + ((to - from) * i) / 400))),
  );

describe("wave", () => {
  it("keeps the carrier in a pause in AM and FM, and sends nothing in SSB", () => {
    expect(loudness(PAUSE)).toBe(0);
    expect(strength("AM", 0.45, 0.55)).toBeCloseTo(0.5, 1);
    expect(strength("FM", 0.45, 0.55)).toBeCloseTo(0.8, 1);
    expect(strength("USB", 0.45, 0.55)).toBe(0);
    expect(strength("LSB", 0.45, 0.55)).toBe(0);
  });
  it("changes the strength in AM, not in FM", () => {
    expect(strength("AM", 0.1, 0.35)).toBeGreaterThan(0.8);
    expect(strength("FM", 0.1, 0.35)).toBeCloseTo(0.8, 1);
  });
});

describe("heard", () => {
  it("halves the noise with half the width", () => {
    expect(heard(6).noiseDb).toBe(0);
    expect(heard(3).noiseDb).toBeCloseTo(-3, 1);
    expect(heard(2).noiseDb).toBeCloseTo(-4.8, 1);
  });
  it("lets tones up to its number through, as far as the station sends them", () => {
    expect(heard(3).highestTone).toBe(3);
    expect(heard(6).highestTone).toBe(4.5);
  });
  it("loses the neighbour step by step", () => {
    expect(heard(6).neighbour).toBe(1);
    expect(heard(4).neighbour).toBeCloseTo(0.43, 1);
    expect(heard(3).neighbour).toBeCloseTo(0.19, 1);
    expect(heard(1).neighbour).toBeLessThan(0.01);
    expect(sideband(4.5, 4.5)).toBe(0);
  });
});
