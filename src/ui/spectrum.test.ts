import { describe, expect, it } from "vite-plus/test";
import {
  NEIGHBOURS,
  SHORTWAVE_BANDS,
  asShown,
  inOtherUnit,
  khzAt,
  lengthLike,
  lengthText,
  placeOnDial,
  spotAt,
  toChannel,
  waveMetres,
} from "./spectrum.ts";

const at = (khz: number) => [spotAt(khz).range, spotAt(khz).user];

describe("the lesson's example, 17490 kHz", () => {
  it("is 17.2 m long and lies in the 16 m broadcast band", () => {
    expect(lengthText(waveMetres(17490))).toBe("17.2\u00a0m");
    expect(lengthLike(waveMetres(17490))).toBe("about 10 people lying head to toe");
    expect(spotAt(17490).name).toBe("16 m broadcast band");
    expect(asShown(17490)).toEqual({ digits: "17490", unit: "kHz" });
    expect(inOtherUnit(17490)).toBe("17.49 MHz");
  });
});

describe("the dial", () => {
  it("runs from 150 kHz to 108 MHz and back", () => {
    expect([placeOnDial(150), placeOnDial(108_000)]).toEqual([0, 1]);
    expect(khzAt(placeOnDial(6070))).toBeCloseTo(6070);
  });
  it("lands on channels", () => {
    expect([toChannel(533), toChannel(6072), toChannel(94_460)]).toEqual([531, 6070, 94_500]);
    expect([toChannel(150), toChannel(108_000)]).toEqual([153, 108_000]);
  });
  it("knows who is where", () => {
    expect(at(225)).toEqual(["LW", "broadcast"]);
    expect(at(400)).toEqual(["", undefined]);
    expect(at(999)).toEqual(["MW", "broadcast"]);
    expect(at(14_200)).toEqual(["SW", "amateur"]);
    expect(at(27_200)).toEqual(["SW", "cb"]);
    expect(at(16_000)).toEqual(["SW", undefined]);
    expect(at(50_000)).toEqual(["", undefined]);
    expect(at(94_500)).toEqual(["FM", "broadcast"]);
  });
});

it("keeps the broadcast bands clear of their neighbours", () => {
  expect(SHORTWAVE_BANDS).toHaveLength(14);
  for (const b of SHORTWAVE_BANDS)
    for (const n of NEIGHBOURS)
      expect(n.toKhz <= b.fromKhz || n.fromKhz >= b.toKhz, `${b.label} and ${n.name}`).toBe(true);
});
