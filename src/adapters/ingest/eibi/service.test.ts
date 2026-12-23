import { describe, expect, it } from "vite-plus/test";
import { basePersistence, serviceOf } from "./service.ts";
import { targetName } from "./targets.ts";

describe("serviceOf", () => {
  it("knows utility, digital and jammer entries by name", () => {
    for (const s of [
      "Shannon Volmet",
      "DWD 1 Pinneberg RTTY",
      "Coruña Radio",
      "CROSS Corsen Radio",
    ])
      expect(serviceOf(s), s).toBe("utility");
    expect(serviceOf("Radio Romania DIGITAL")).toBe("digital");
    expect(serviceOf("CNR1 Jammer/Firedrake")).toBe("jammer");
  });
  it("leaves broadcasters alone", () => {
    for (const s of [
      "Radio Romania Int.",
      "CNR5 Cross-Strait Radio",
      "NDR Gruß an Bord",
      "KBS World",
    ])
      expect(serviceOf(s), s).toBeUndefined();
  });
  it("reads the utility flag in the persistence code", () => {
    expect(serviceOf("Anything", 91)).toBe("utility");
    expect(basePersistence(96)).toBe(6);
    expect(basePersistence(4)).toBe(4);
  });
});

describe("targetName", () => {
  const codes = {
    targets: { Eu: "Europe (often including North Africa)", Am: "America(s)", FE: "Far East" },
    countries: { CHN: "China" },
  };
  it("reads listed codes, directions and countries", () => {
    expect(targetName("FE", codes)).toBe("Far East");
    expect(targetName("SEu", codes)).toBe("Southern Europe");
    expect(targetName("NAm", codes)).toBe("North America");
    expect(targetName("CHN", codes)).toBe("China");
    expect(targetName("Tas", codes)).toBeUndefined();
  });
});
