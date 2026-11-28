import { expect, test } from "vite-plus/test";
import { bandFor } from "./bands.ts";

test("bandFor follows the BANDS table", () => {
  expect(bandFor(1602)?.id).toBe("mw");
  expect(bandFor(1606)?.id).toBe("mw");
  expect(bandFor(1650)?.id).toBe("sw-other");
  expect(bandFor(6090)?.id).toBe("49m");
  expect(bandFor(100000)?.id).toBe("fm");
  expect(bandFor(400)).toBeUndefined();
});
