// Just enough ZIP to open the HFCC package: stored and deflated entries, no
// encryption, no ZIP64. Uses the platform's own inflate (Node and browsers).

const EOCD = 0x06054b50;
const CENTRAL = 0x02014b50;

async function inflate(bytes: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([bytes as Uint8Array<ArrayBuffer>])
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** The files of a ZIP whose name passes `want`, by name. */
export async function unzip(
  zip: Uint8Array,
  want: (name: string) => boolean,
): Promise<Map<string, Uint8Array>> {
  const v = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  let end = zip.length - 22;
  while (end >= 0 && v.getUint32(end, true) !== EOCD) end--;
  if (end < 0) throw new Error("Not a ZIP file");
  const out = new Map<string, Uint8Array>();
  let p = v.getUint32(end + 16, true);
  for (let i = v.getUint16(end + 10, true); i > 0; i--) {
    if (v.getUint32(p, true) !== CENTRAL) throw new Error("Damaged ZIP directory");
    const method = v.getUint16(p + 10, true);
    const size = v.getUint32(p + 20, true);
    const nameLength = v.getUint16(p + 28, true);
    const local = v.getUint32(p + 42, true);
    const name = new TextDecoder().decode(zip.subarray(p + 46, p + 46 + nameLength));
    if (want(name)) {
      const from = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
      const data = zip.subarray(from, from + size);
      if (method !== 0 && method !== 8) throw new Error(`${name}: ZIP method ${method}`);
      out.set(name, method === 8 ? await inflate(data) : data);
    }
    p += 46 + nameLength + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return out;
}
