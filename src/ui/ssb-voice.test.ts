import { describe, expect, it } from "vite-plus/test";
import { FURTHEST_HZ, VOICE_HZ, voiceTones } from "./ssb-voice.ts";

describe("voiceTones", () => {
  it("is a ladder of multiples when the tuning is right", () => {
    expect(voiceTones(0).map((t) => t.heard)).toEqual(
      [1, 2, 3, 4, 5, 6, 7, 8].map((n) => n * VOICE_HZ),
    );
  });
  it("moves every tone by the same number of hertz", () => {
    for (const t of voiceTones(100)) expect(t.heard - t.hz).toBe(100);
  });
  it("keeps every tone above zero", () => {
    expect(voiceTones(-FURTHEST_HZ)[0].heard).toBeGreaterThan(0);
  });
});
