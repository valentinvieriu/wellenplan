import { describe, it, expect } from "vite-plus/test";
import { D_LAYER, F2_LAYER, hopGeometry } from "./hop.ts";
import { OUTLOOK_KM } from "./outlook.ts";

describe("hopGeometry", () => {
  const g = hopGeometry({ width: 1072, inset: 118, top: 30, foot: 36, mast: 24, rod: 30 });

  it("puts the ends of the path at the insets", () => {
    expect(g.tx.x).toBeCloseTo(118, 0);
    expect(g.rx.x).toBeCloseTo(1072 - 118, 0);
    expect(g.tx.y).toBe(g.rx.y);
  });
  it("draws heights at the scale of the distance", () => {
    const ground = g.yAt(536, 0);
    expect(ground - g.yAt(536, F2_LAYER[1])).toBeCloseTo(400 * g.scale, 0);
    expect(ground - g.yAt(536, D_LAYER[0])).toBeCloseTo(60 * g.scale, 0);
    // The chord is a little shorter than the 1,500 km along the ground.
    expect((g.rx.x - g.tx.x) / g.scale).toBeGreaterThan(OUTLOOK_KM * 0.99);
  });
  it("ends the absorbed ray inside the D layer", () => {
    expect(g.absorbed.y).toBeGreaterThan(g.yAt(g.absorbed.x, D_LAYER[1]));
    expect(g.absorbed.y).toBeLessThan(g.yAt(g.absorbed.x, D_LAYER[0]));
  });
});
