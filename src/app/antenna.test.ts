import { expect, test } from "vite-plus/test";
import { adviseAntenna, dipole, rod, wire } from "../domain/antenna.ts";
import { adviceText, withSettings } from "./antenna.ts";

const configured = [
  rod({ id: "short", label: "Short rod", maxCm: 50 }),
  rod({ id: "long", label: "Long rod", maxCm: 100 }),
  dipole({ id: "dipole", label: "Dipole", maxCm: 200 }),
  rod({ id: "six", label: "Six metres", maxCm: 600 }),
  wire({ id: "wire", label: "Wire", maxCm: 700 }),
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
  expect(say("short", 6160).why).toMatch(
    /a quarter wave would be 11\.6 m.*below 4\.9 m.*capacitive probe/,
  );
  expect(say("short", 98500).why).toMatch(/98\.5 MHz is 73 cm.*probe limit of 30 cm/);
  expect(say("long", 98500)).toMatchObject({
    set: "73 cm.",
    why: "A quarter wave at 98.5 MHz: 27 cm less than fully out.",
  });
  expect(say("dipole", 98500).set).toBe("146 cm, 73 cm each side.");
});

test("text: a high-impedance socket, longer is better up to a fifth of the wave", () => {
  const t = say("short", 94500, "high-impedance");
  expect(t.set).toBe("Fully out (50 cm).");
  expect(t.why).toMatch(/50 cm is 0\.16 wavelengths, under a fifth of the wave \(63 cm\)/);
  expect(say("short", 6160, "high-impedance").why).toMatch(/capacitive probe/);
  expect(say("dipole", 98500, "high-impedance").set).toBe("146 cm, 73 cm each side.");
});

test("text: past a fifth of the wave, start fully out and try shorter", () => {
  const t = say("long", 94500, "high-impedance");
  expect(t.set).toBe("Fully out (100 cm) to start, then try it shorter.");
  expect(t.why).toMatch(/0\.32 wavelengths.*held or grounded.*down to 63 cm.*SNR/);
  expect(t.why).not.toMatch(/directions/);
  const six = say("six", 94500, "high-impedance");
  expect(six.why).toMatch(/1\.9 wavelengths.*several directions/);
  expect(say("wire", 21500, "high-impedance").set).toBe(
    "At full length (7.0 m) to start, then try it shorter.",
  );
});
