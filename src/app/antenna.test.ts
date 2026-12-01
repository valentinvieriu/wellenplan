import { expect, test } from "vite-plus/test";
import { adviseAntenna, dipole, rod } from "../domain/antenna.ts";
import { adviceText, withSettings } from "./antenna.ts";

const configured = [
  rod({ id: "short", label: "Short rod", maxCm: 50 }),
  rod({ id: "long", label: "Long rod", maxCm: 100 }),
  dipole({ id: "dipole", label: "Dipole", maxCm: 200 }),
];
const say = (id: string, khz: number, input: "high-impedance" | "matched" = "matched") => {
  const a = configured.find((c) => c.id === id)!;
  return adviceText(a, adviseAntenna(a, khz, input), khz);
};

test("settings: the first antenna by default, own sizes replace the configured ones", () => {
  expect(withSettings(configured, {}).selected?.id).toBe("short");
  expect(withSettings(configured, { id: "gone" }).selected?.id).toBe("short");
  const s = withSettings(configured, { id: "long", sizes: { long: 86, short: -1 } });
  expect(s.selected).toMatchObject({ id: "long", maxCm: 86 });
  expect(s.antennas[0].maxCm).toBe(50);
});

test("text: probe on shortwave, short and tuned on FM", () => {
  expect(say("short", 6160)).toMatchObject({ set: "Fully out (50 cm)." });
  expect(say("short", 6160).why).toMatch(/tuned at 11\.6 m.*below 4\.9 m.*capacitive probe/);
  expect(say("short", 98500).why).toMatch(/98\.5 MHz is 73 cm.*probe limit of 30 cm/);
  expect(say("long", 98500)).toMatchObject({
    set: "73 cm.",
    why: "A quarter wave at 98.5 MHz: 27 cm less than fully out.",
  });
  expect(say("dipole", 98500).set).toBe("146 cm, 73 cm each side.");
});

test("text: a high-impedance socket wants the whole rod, a dipole keeps its tuned size", () => {
  const t = say("long", 98500, "high-impedance");
  expect(t.set).toBe("Fully out (100 cm).");
  expect(t.why).toMatch(/more length is more voltage.*98\.5 MHz is 73 cm/);
  expect(say("short", 6160, "high-impedance").why).toMatch(/capacitive probe/);
  expect(say("dipole", 98500, "high-impedance").set).toBe("146 cm, 73 cm each side.");
});
