import { describe, expect, it } from "vite-plus/test";
import { addrToOffset, cStringAt, findBandTable, parseEspImage } from "./esp-image.ts";

/** Synthetic image: 24-byte header, one segment at 0x3c070020 holding the string "MW1" and one 16-byte band record that points to it. */
function tinyImage(): Uint8Array {
  const base = 0x3c070020;
  const data = new Uint8Array(4 + 16);
  data.set([0x4d, 0x57, 0x31, 0]); // "MW1\0" at base
  const v = new DataView(data.buffer);
  v.setUint32(4, base, true); // name pointer
  data[8] = 1; // type
  v.setUint16(10, 150, true); // lower
  v.setUint16(12, 1720, true); // upper
  v.setUint16(14, 648, true); // default
  data[16] = 2; // stepIdx
  data[17] = 4; // bandwidthIdx
  const buf = new Uint8Array(24 + 8 + data.length);
  buf[0] = 0xe9;
  buf[1] = 1;
  const h = new DataView(buf.buffer);
  h.setUint32(24, base, true);
  h.setUint32(28, data.length, true);
  buf.set(data, 32);
  return buf;
}

describe("esp-image", () => {
  const buf = tinyImage();
  const img = parseEspImage(buf, 0)!;

  it("parses the segment list and maps addresses to file offsets", () => {
    expect(img.segments).toEqual([{ addr: 0x3c070020, length: 20, fileOffset: 32 }]);
    expect(addrToOffset(img.segments, 0x3c070024)).toBe(36);
    expect(addrToOffset(img.segments, 0x3c070100)).toBeUndefined();
    expect(cStringAt(buf, img.segments, 0x3c070020)).toBe("MW1");
  });

  it("finds a band record by content and follows its name pointer", () => {
    expect(findBandTable(buf, img.segments, 1)).toEqual([
      {
        index: 0,
        offset: 36,
        name: "MW1",
        type: 1,
        lower: 150,
        upper: 1720,
        default: 648,
        stepIdx: 2,
        bandwidthIdx: 4,
      },
    ]);
  });

  it("rejects bytes that are not an ESP image", () => {
    expect(parseEspImage(new Uint8Array(64), 0)).toBeUndefined();
  });
});
