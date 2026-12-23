import { expect, test } from "vite-plus/test";
import { aimAt, beamText } from "./beam.ts";

const munich = { lat: 48.14, lon: 11.58 };
const bucharest = { lat: 44.7, lon: 26.1 };

test("a beam points at, beside or away from the listener", () => {
  // Munich lies about 294 degrees from there.
  expect(aimAt(300, bucharest, munich).hits).toBe("at");
  expect(aimAt(247, bucharest, munich).hits).toBe("beside");
  expect(aimAt(140, bucharest, munich).hits).toBe("away");
  expect(beamText(aimAt("all", bucharest, munich))).toBe("Sends in all directions.");
});
test("the angle is measured the short way round north", () => {
  const south = { lat: 38, lon: 11.58 };
  expect(aimAt(350, south, munich).offDeg).toBeCloseTo(10, 0);
  expect(aimAt(10, south, munich).offDeg).toBeCloseTo(-10, 0);
});
