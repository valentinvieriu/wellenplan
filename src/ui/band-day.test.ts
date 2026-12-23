import { describe, it, expect } from "vite-plus/test";
import { DAY_BANDS, DAY_STEPS, bandDay, bandPosition, dayWords } from "./band-day.ts";

describe("bandDay", () => {
  const winter = bandDay("winter");

  it("covers midnight to midnight, 49 m to 16 m", () => {
    expect(winter).toHaveLength(DAY_STEPS + 1);
    expect(DAY_BANDS[0].id).toBe("49m");
    expect(DAY_BANDS.at(-1)?.id).toBe("16m");
  });
  it("opens the low bands at night and the high ones by day", () => {
    expect(dayWords(winter[40])).toMatchObject({ likely: "49 m to 31 m", escapes: "25 m to 16 m" });
    expect(dayWords(winter[24])).toMatchObject({
      likely: "25 m to 16 m",
      weakened: "49 m to 31 m",
    });
  });
  it("keeps the high bands open longer in June", () => {
    const [winterNight, summerNight] = [winter, bandDay("summer")].map((d) => dayWords(d[38]));
    expect(winterNight.likely).not.toContain("19 m");
    expect(summerNight.likely).toContain("19 m");
  });
});

describe("bandPosition", () => {
  it("puts a band's middle on its row and the rest between", () => {
    expect(bandPosition(6050)).toBe(0);
    expect(bandPosition(7325)).toBe(1);
    expect(bandPosition(8700)).toBeCloseTo(1.6, 1);
    expect(bandPosition(22000)).toBeGreaterThan(DAY_BANDS.length - 1);
  });
});
