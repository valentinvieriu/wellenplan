import { describe, expect, it } from "vite-plus/test";
import { nearestReceivers } from "./kiwi-list.ts";

const entry = (more: Record<string, string>) =>
  JSON.stringify({
    status: "active",
    offline: "no",
    bands: "0-30000000",
    gps: "(48.500000, 12.000000)",
    loc: "Exampletown",
    snr: "20,18",
    users: "1",
    users_max: "4",
    url: "http://near.example:8073",
    ...more,
  });
const file = (...entries: string[]) =>
  `// a comment\nvar kiwisdr_com =\n[\n${entries.map((e) => `${e.replace("}", ",}")},`).join("\n")}\n]\n;`;

describe("nearestReceivers", () => {
  const munich = { lat: 48.14, lon: 11.58 };

  it("sorts by distance and reads the numbers", () => {
    const list = nearestReceivers(
      file(entry({ gps: "(-33.9, 151.2)", loc: "Far" }), entry({ loc: "\u001b[31mNear\n 🇦🇹" })),
      munich,
    );
    expect(list.map((r) => r.place)).toEqual(["[31mNear", "Far"]);
    expect(list[0]).toMatchObject({ km: 51, snr: 20, users: 1, places: 4 });
    expect(list[0].url).toBe("http://near.example:8073");
  });
  it("leaves out what cannot be used", () => {
    const list = nearestReceivers(
      file(
        entry({ offline: "yes" }),
        entry({ gps: "" }),
        entry({ bands: "144000000-148000000" }),
        entry({ url: "javascript:alert(1)" }),
      ),
      munich,
    );
    expect(list).toEqual([]);
  });
});
