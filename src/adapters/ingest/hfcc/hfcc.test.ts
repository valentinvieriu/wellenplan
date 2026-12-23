import { expect, test } from "vite-plus/test";
import type { IngestIO } from "../../../ports/index.ts";
import { hfcc } from "./index.ts";
import { parseSchedule, parseSites } from "./parse.ts";

// Synthetic rows in the layout of the real files.
const SITES = `;Co Site Name                      ADM Lati  Longi
AAA Testtown                       D   50N30 010E15
DB  Two Letters                    X   10S00 020W30
`;
const SCHEDULE = `;----+----+----+----------+---+----+-------+---+
;FREQ STRT STOP CIRAF      LOC POWR AZIMUTH ANT
;----+----+----+----------+---+----+-------+---+
 6000 1800 2400 27,28      AAA  250 310     146
 9500 2300 0100 27         DB     1 0       750
 9600 0000 2400 27         ZZZ  100 0       146
`;

test("reads HFCC weekdays from Sunday and only keeps restrictions within the season", () => {
  const rows = `;----+----+----+---+----+-------+---+-------+------+------+
;FREQ STRT STOP LOC POWR AZIMUTH ANT DAYS    FDATE  TDATE
 6000 2300 0100 AAA  250 310     146 12      291126 070127
 6000 0100 0300 AAA  100 90      146 1234567 251026 280327
`;
  const { records } = parseSchedule(rows, parseSites(SITES), {
    from: "2026-10-25",
    to: "2027-03-28",
  });
  expect(records[0]).toMatchObject({
    utcWeekdays: 64 | 1,
    startUtc: 1380,
    endUtc: 60,
    valid: { from: "2026-11-29", to: "2027-01-07" },
  });
  expect(records[1].utcWeekdays).toBeUndefined();
  expect(records[1].valid).toBeUndefined();
});

/** A ZIP with one deflated and otherwise stored entries; no checksums, as the reader ignores them. */
async function zip(files: Record<string, string>): Promise<Uint8Array> {
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const [i, [name, text]] of Object.entries(files).entries()) {
    const plain = new TextEncoder().encode(text);
    const method = i === 0 ? 8 : 0;
    const stream = new Blob([plain]).stream().pipeThrough(new CompressionStream("deflate-raw"));
    const data = method ? new Uint8Array(await new Response(stream).arrayBuffer()) : plain;
    const label = new TextEncoder().encode(name);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(26, label.length, true);
    const dir = new DataView(new ArrayBuffer(46));
    dir.setUint32(0, 0x02014b50, true);
    dir.setUint16(10, method, true);
    dir.setUint32(20, data.length, true);
    dir.setUint16(28, label.length, true);
    dir.setUint32(42, offset, true);
    parts.push(new Uint8Array(local.buffer), label, data);
    central.push(new Uint8Array(dir.buffer), label);
    offset += 30 + label.length + data.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(10, Object.keys(files).length, true);
  end.setUint32(16, offset, true);
  const all = [...parts, ...central, new Uint8Array(end.buffer)];
  return new Uint8Array(await new Blob(all as Uint8Array<ArrayBuffer>[]).arrayBuffer());
}

test("finds the season's ZIP and reads power, hours and site", async () => {
  const bytes = await zip({ "B26all00.TXT": SCHEDULE, "site.txt": SITES, "admin.txt": "" });
  const stored: string[] = [];
  const pages: Record<string, Response> = {
    "https://new.hfcc.org/data/b26/": new Response('<a href="b26allx9.zip">B26</a>'),
    "https://new.hfcc.org/data/b26/b26allx9.zip": new Response(bytes as Uint8Array<ArrayBuffer>),
  };
  const io = {
    offline: false,
    fetch: async (url: string) => pages[url] ?? new Response("", { status: 404 }),
    store: async (name: string) => void stored.push(name),
    cached: async () => undefined,
    log: () => {},
  } as unknown as IngestIO;
  const { transmitters, label } = await hfcc({ season: "B26" }).ingest(io);
  expect(label).toBe("B26");
  expect(stored).toEqual(["hfcc-b26.zip"]);
  // The row with an unknown site is dropped.
  expect(transmitters).toEqual([
    {
      khz: 6000,
      startUtc: 1080,
      endUtc: 1440,
      country: "D",
      lat: 50.5,
      lon: 10.25,
      powerKw: 250,
      beam: 310,
    },
    {
      khz: 9500,
      startUtc: 1380,
      endUtc: 60,
      country: "X",
      lat: -10,
      lon: -20.5,
      powerKw: 1,
      beam: "all",
    },
  ]);
});
