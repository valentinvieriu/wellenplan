import { expect, test } from "vite-plus/test";
import { readRoom, type Room } from "./noise-room.ts";

const noisy: Room = { charger: true, usb: true, lamp: true, window: false, wire: false };
const quiet: Room = { ...noisy, charger: false, usb: false, lamp: false };

test("less noise makes the station clear, although less arrives", () => {
  expect(readRoom(noisy)).toMatchObject({ strength: 35, clearness: 2, loudest: "charger" });
  expect(readRoom(quiet)).toMatchObject({ strength: 33, clearness: 21, loudest: undefined });
});

test("the wire makes both louder and gains next to nothing", () => {
  for (const room of [noisy, quiet]) {
    const [without, with3m] = [readRoom(room), readRoom({ ...room, wire: true })];
    expect(with3m.strength - without.strength).toBeGreaterThan(8);
    expect(with3m.clearness - without.clearness).toBeLessThan(3);
  }
});

test("at the window the charger is weaker, the USB cable is not", () => {
  expect(readRoom({ ...noisy, window: true }).loudest).toBe("usb");
});
