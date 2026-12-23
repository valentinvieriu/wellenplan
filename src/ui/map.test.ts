import { describe, expect, it } from "vite-plus/test";
import { destinationPoint } from "../domain/geo.ts";
import {
  atEdge,
  fitted,
  flatMap,
  gather,
  neighbour,
  placeLabels,
  RIM_KM,
  ringsIn,
  toScreen,
  zoomed,
} from "./map.ts";

const munich = { lat: 48.1, lon: 11.6 };
const size = { width: 800, height: 600 };
/** The points of a path, without its letters. */
const points = (d: string) =>
  [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/gu)].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));

describe("flatMap", () => {
  const map = flatMap(munich);

  it("keeps distance and direction from the listener", () => {
    const east = map.at(destinationPoint(munich, 90, 5000));
    expect(east.x).toBeCloseTo(5000, 0);
    expect(east.y).toBeCloseTo(0, 0);
    const north = map.at(destinationPoint(munich, 0, 1000));
    expect(north.y).toBeCloseTo(-1000, 0);
  });

  it("bends a border that follows a parallel", () => {
    // The 49th parallel in North America, two points in the file.
    const d = map.lines([[-12300, 4900, 2800, 0]]);
    expect(points(d).length).toBeGreaterThan(8);
    const mid = map.at({ lat: 49, lon: -109 });
    expect(Math.min(...points(d).map((p) => Math.hypot(p.x - mid.x, p.y - mid.y)))).toBeLessThan(1);
  });

  it("fills land on the far side up to the edge, and only that", () => {
    // Boxes of four degrees: around the far side of Munich (48.1 S, 168.4 W), and in Africa.
    expect(map.areas([[-17000, -5000, 400, 0, 0, 400, -400, 0]])).toContain("a20015");
    expect(map.areas([[2000, 0, 400, 0, 0, 400, -400, 0]])).not.toContain("a");
  });

  it("puts the night around the listener after dark, and around the edge by day", () => {
    const [noon, midnight] = [
      { lat: -23, lon: 11.6 },
      { lat: -23, lon: -168.4 },
    ];
    expect(map.night(midnight)).not.toContain("a");
    expect(map.night(noon)).toContain("a20015");
    // Due south at noon the sun stands 71.1 degrees away: night starts 90 degrees behind it, in the north.
    const north = points(map.night(noon))[0];
    expect(north.x).toBeCloseTo(0, 0);
    expect(-north.y).toBeCloseTo((90 - 71.1) * 111.19, -1);
  });
});

describe("the view", () => {
  it("fits you and every station, and shows the whole Earth at most", () => {
    const far = [
      { x: 8000, y: -1000 },
      { x: -700, y: 300 },
    ];
    const v = fitted(far, size);
    for (const p of [{ x: 0, y: 0 }, ...far]) {
      const s = toScreen(p, v, size);
      expect(s.x).toBeGreaterThan(40);
      expect(s.x).toBeLessThan(760);
      expect(s.y).toBeGreaterThan(20);
      expect(s.y).toBeLessThan(580);
    }
    const out = zoomed(v, size, 0.0001, { x: 0, y: 0 });
    expect(2 * RIM_KM * out.k).toBeGreaterThan(500);
  });

  it("keeps the place under the pointer when zooming", () => {
    const v = { x: 1000, y: 200, k: 0.1 };
    const p = { x: 120, y: 450 };
    const place = { x: v.x + (p.x - 400) / v.k, y: v.y + (p.y - 300) / v.k };
    const s = toScreen(place, zoomed(v, size, 2, p), size);
    expect(s.x).toBeCloseTo(p.x, 6);
    expect(s.y).toBeCloseTo(p.y, 6);
  });

  it("draws the rings that cross the view", () => {
    expect(ringsIn({ x: 0, y: 0, k: 0.1 }, size)).toEqual([1000, 2000, 3000, 4000, 5000]);
    const away = ringsIn({ x: 10_000, y: 0, k: 0.1 }, size);
    expect(away[0]).toBe(6000);
  });

  it("finds the edge of the view in a compass direction", () => {
    expect(atEdge({ x: 0, y: 0, k: 0.1 }, size, 90, 10)).toEqual({ x: 790, y: 300 });
    expect(atEdge({ x: 10_000, y: 0, k: 0.1 }, size, 270, 10)).toBeUndefined();
  });
});

const mark = (x: number, y: number) => ({ at: { x, y }, r: 6, text: "Station" });

describe("the marks", () => {
  it("joins neighbours until the view is close enough", () => {
    const sites = [0, 100, 3000].map((x) => ({ pos: { x, y: 0 } }));
    expect(gather(sites, 0.1).map((m) => m.items.length)).toEqual([2, 1]);
    expect(gather(sites, 1)).toHaveLength(3);
    const first = gather(sites, 0.1, (s) => s === sites[1])[0];
    expect(first.items).toEqual(sites.slice(0, 2));
    expect(first.top).toBe(sites[1]);
  });

  it("names a mark on a free side, or not at all", () => {
    const [a, b] = placeLabels([mark(100, 100), mark(120, 100)], size).labels;
    expect(a?.anchor).toBe("end");
    expect(b?.anchor).toBe("start");
    const crowd = [mark(100, 100), mark(120, 100), mark(80, 100), mark(100, 118), mark(100, 82)];
    expect(placeLabels(crowd, size).labels[0]).toBeUndefined();
  });

  it("walks to the nearest mark in a direction", () => {
    const marks = [
      { x: 0, y: 0 },
      { x: 50, y: 10 },
      { x: 20, y: 60 },
      { x: -30, y: 0 },
    ];
    expect(neighbour(marks[0], marks, "ArrowRight")).toBe(1);
    expect(neighbour(marks[0], marks, "ArrowDown")).toBe(2);
    expect(neighbour(marks[3], marks, "ArrowLeft")).toBeUndefined();
  });
});
