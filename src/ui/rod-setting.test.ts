import { describe, expect, it } from "vite-plus/test";
import { dialKhz, DIAL_MAX, dialPos, rodSetting } from "./rod-setting.ts";

describe("rodSetting", () => {
  it("stands a 50 cm rod upright and fully out at 17490 kHz: only a probe", () => {
    const s = rodSetting(17490, 50);
    expect(s).toMatchObject({ fm: false, wave: "17.2 m", fifth: "3.4 m", tryShorter: false });
    expect(s.set).toBe("Fully out (50 cm).");
    expect(s.why).toContain("2.9 % of the wave, only a short probe");
  });
  it("lays it flat on FM, and names no best length for a rod past a fifth", () => {
    expect(rodSetting(94500, 50)).toMatchObject({ fm: true, tryShorter: false });
    const long = rodSetting(94500, 100);
    expect(long).toMatchObject({ fm: true, tryShorter: true, fifth: "63 cm" });
    expect(long.set).toBe("Fully out (100 cm) to start, then try it shorter.");
  });
  it("never asks for a shorter rod below FM", () => {
    for (let pos = 0; pos <= DIAL_MAX; pos++)
      if (dialKhz(pos) < 30000) expect(rodSetting(dialKhz(pos), 100).tryShorter).toBe(false);
  });
});

describe("the slider", () => {
  it("runs from mediumwave to FM and comes back to the same place", () => {
    expect([dialKhz(0), dialKhz(DIAL_MAX)]).toEqual([531, 108000]);
    for (let pos = 1; pos <= DIAL_MAX; pos++) {
      expect(dialKhz(pos)).toBeGreaterThan(dialKhz(pos - 1));
      expect(dialPos(dialKhz(pos))).toBe(pos);
    }
  });
});
