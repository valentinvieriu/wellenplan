// Pure readers for ESP32 flash images and the constant tables inside them.
// Used by scripts/firmware-info.ts (research tool, Node only; nothing here runs in the browser).
// Everything is read-only parsing of bytes: no code is disassembled or executed.
// Explicit .ts imports and erasable syntax only, so Node can run it with type stripping.

export interface Segment {
  /** Virtual load address. */
  addr: number;
  length: number;
  /** File offset of the first data byte. */
  fileOffset: number;
}

export interface EspImage {
  /** File offset of the image header (0x0 for the bootloader, 0x10000 for the app in a merged image). */
  offset: number;
  entry: number;
  segments: Segment[];
}

const u16 = (b: Uint8Array, o: number) => b[o] | (b[o + 1] << 8);
const i8 = (b: Uint8Array, o: number) => (b[o] << 24) >> 24;
export const u32 = (b: Uint8Array, o: number) =>
  (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;

/** Parse one ESP image: byte 0 = 0xE9, byte 1 = segment count, 24-byte header, then (addr, length, data) segments. */
export function parseEspImage(buf: Uint8Array, offset: number): EspImage | undefined {
  if (offset + 24 > buf.length || buf[offset] !== 0xe9) return undefined;
  const count = buf[offset + 1];
  if (count === 0 || count > 16) return undefined;
  const segments: Segment[] = [];
  let o = offset + 24;
  for (let i = 0; i < count; i++) {
    if (o + 8 > buf.length) return undefined;
    const length = u32(buf, o + 4);
    if (o + 8 + length > buf.length) return undefined;
    segments.push({ addr: u32(buf, o), length, fileOffset: o + 8 });
    o += 8 + length;
  }
  return { offset, entry: u32(buf, offset + 4), segments };
}

/** Images of a merged flash: bootloader at 0x0, application at 0x10000. */
export function findEspImages(buf: Uint8Array): EspImage[] {
  return [0x0, 0x10000]
    .map((o) => parseEspImage(buf, o))
    .filter((i): i is EspImage => i !== undefined);
}

/** Virtual address to file offset through the segment list. */
export function addrToOffset(segs: Segment[], addr: number): number | undefined {
  for (const s of segs)
    if (addr >= s.addr && addr < s.addr + s.length) return s.fileOffset + (addr - s.addr);
  return undefined;
}

/** File offset to virtual address (inverse of addrToOffset). */
export function offsetToAddr(segs: Segment[], off: number): number | undefined {
  for (const s of segs)
    if (off >= s.fileOffset && off < s.fileOffset + s.length) return s.addr + (off - s.fileOffset);
  return undefined;
}

/** Segments that can hold read-only or initialised data (not instruction RAM, not RTC). */
export const isDataSegment = (s: Segment) => s.addr >= 0x3c000000 && s.addr < 0x40000000;

const printable = (c: number) => (c >= 32 && c < 127) || c === 9 || c === 10 || c === 13;

/** C string at a virtual address. Undefined unless it is 1..maxLen printable ASCII bytes and NUL-terminated. */
export function cStringAt(
  buf: Uint8Array,
  segs: Segment[],
  addr: number,
  maxLen = 40,
): string | undefined {
  const f = addrToOffset(segs, addr);
  if (f === undefined) return undefined;
  let e = f;
  while (e < buf.length && buf[e] !== 0 && e - f <= maxLen) {
    if (!printable(buf[e])) return undefined;
    e++;
  }
  if (e >= buf.length || buf[e] !== 0 || e === f || e - f > maxLen) return undefined;
  return String.fromCharCode(...buf.subarray(f, e));
}

// ---- Strings ------------------------------------------------------------------------------

export interface FoundString {
  offset: number;
  text: string;
}

/** Every NUL-terminated printable run of at least `minLen` characters inside the given segments. */
export function scanStrings(buf: Uint8Array, segs: Segment[], minLen = 4): FoundString[] {
  const out: FoundString[] = [];
  for (const s of segs) {
    const end = s.fileOffset + s.length;
    let start = -1;
    for (let o = s.fileOffset; o <= end; o++) {
      const c = o < end ? buf[o] : 0;
      if (c !== 0 && printable(c)) {
        if (start < 0) start = o;
      } else {
        if (start >= 0 && c === 0 && o - start >= minLen)
          out.push({ offset: start, text: String.fromCharCode(...buf.subarray(start, o)) });
        start = -1;
      }
    }
  }
  return out;
}

/** Strings that belong to the ESP-IDF / Arduino core, FreeRTOS, newlib or the toolchain rather than to the radio firmware. */
const SDK_PATTERNS: RegExp[] = [
  /^[EWIDV] \(%\w+\) /, // ESP_LOGx format: "E (%u) %s: ..."
  /^%s:\d+/,
  /^(assert|abort|Guru Meditation|Backtrace|ELF file SHA256|Core\s+\d)/i,
  /\b(esp_|ESP_|esp32|ESP32|freertos|FreeRTOS|xTask|xQueue|Tmr Svc|IDLE\d?|pthread|lwip|LwIP|mbedtls|nvs_|spi_flash|spiffs|ets_|heap_|vTask|panic|newlib|ledc|i2c_|uart_|gpio_|rmt_|rtc_|periph_|intr_|cpu_start|boot:)/,
  /\.(c|h|cpp|S)(:\d+)?$/, // source file names (assert messages)
  /^(IllegalInstruction|LoadStoreError|InstrFetchProhibited|Cp\dDis|EXCCAUSE|EXCVADDR|LBEG|LEND|LCOUNT|SAR|PC|PS|A\d+)\s*$/,
  /^\s*(0x[0-9a-f]+|%(0)?\d*[xXlu]+)\s*$/i,
  /^(Unknown|Invalid|Error|Failed|failed|could not|Could not|cannot|Cannot|out of memory|no mem)\b/,
  /^(Syscall|InstructionFetchError|Level1Interrupt|Alloca|IntegerDivideByZero|PCValue|Privileged|LoadStoreAlignment|Instr\w+Error|Inst\w*(Miss|MultiHit|Privilege)|LoadStore\w+|LoadProhibited|StoreProhibited|InstrFetchProhibited|res)$/,
  /^(true|false|NULL|null|nan|inf|INF|NAN)$/,
  /(Stack|stack) (overflow|smashing)|stack canary|Task watchdog|task_wdt|brownout|\bwdt\b/i,
];
export const isSdkString = (t: string) => SDK_PATTERNS.some((r) => r.test(t));

// ---- Pointer runs ------------------------------------------------------------------------

export interface PointerRun {
  /** File offset of the first pointer. */
  offset: number;
  /** Virtual address of the first pointer. */
  addr: number;
  strings: string[];
}

/** Runs of `minRun` or more consecutive 32-bit words that each point to a short printable string. */
export function findPointerRuns(
  buf: Uint8Array,
  segs: Segment[],
  minRun = 5,
  maxLen = 24,
): PointerRun[] {
  const out: PointerRun[] = [];
  for (const s of segs.filter(isDataSegment)) {
    let run: string[] = [];
    const flush = (endOff: number) => {
      if (run.length >= minRun) {
        const offset = endOff - 4 * run.length;
        out.push({ offset, addr: offsetToAddr(segs, offset) ?? 0, strings: run });
      }
      run = [];
    };
    const end = s.fileOffset + s.length;
    let o = s.fileOffset;
    for (; o + 4 <= end; o += 4) {
      const p = u32(buf, o);
      const t = p >= 0x3c000000 && p < 0x40000000 ? cStringAt(buf, segs, p, maxLen) : undefined;
      if (t !== undefined) run.push(t);
      else flush(o);
    }
    flush(o);
  }
  return out;
}

// ---- Record tables -----------------------------------------------------------------------

export interface BandRecord {
  index: number;
  /** File offset of the record. */
  offset: number;
  /** Name, or undefined when the pointer does not lead to a readable string. */
  name?: string;
  type: number;
  lower: number;
  upper: number;
  default: number;
  stepIdx: number;
  bandwidthIdx: number;
}

export const BAND_RECORD = 16;

/** Read one 16-byte band record: u32 namePtr, u8 type (+pad), u16 lower, upper, default, i8 stepIdx, i8 bandwidthIdx, u16 zero. */
export function readBandRecord(
  buf: Uint8Array,
  segs: Segment[],
  offset: number,
  index = 0,
): BandRecord | undefined {
  if (offset + BAND_RECORD > buf.length || u16(buf, offset + 14) !== 0) return undefined;
  const lower = u16(buf, offset + 6);
  const upper = u16(buf, offset + 8);
  const def = u16(buf, offset + 10);
  if (lower >= upper || def < lower || def > upper || buf[offset + 5] !== 0 || buf[offset + 4] > 8)
    return undefined;
  const stepIdx = i8(buf, offset + 12);
  const bandwidthIdx = i8(buf, offset + 13);
  if (stepIdx < -1 || stepIdx > 31 || bandwidthIdx < -1 || bandwidthIdx > 31) return undefined;
  const name = cStringAt(buf, segs, u32(buf, offset), 12);
  return {
    index,
    offset,
    name,
    type: buf[offset + 4],
    lower,
    upper,
    default: def,
    stepIdx,
    bandwidthIdx,
  };
}

/**
 * Find the BAND preset table: the longest chain of consecutive 16-byte records whose name pointers
 * resolve to short strings and whose numbers are sane. A last record whose name cannot be read is
 * kept (name undefined) when its numbers are valid. Needs at least `minRecords` named records.
 */
export function findBandTable(buf: Uint8Array, segs: Segment[], minRecords = 10): BandRecord[] {
  let best: BandRecord[] = [];
  for (const s of segs.filter(isDataSegment)) {
    const end = s.fileOffset + s.length;
    for (let o = s.fileOffset; o + BAND_RECORD <= end; o += 4) {
      // Only start at the beginning of a chain.
      const prev =
        o - BAND_RECORD >= s.fileOffset ? readBandRecord(buf, segs, o - BAND_RECORD) : undefined;
      if (prev?.name) continue;
      const chain: BandRecord[] = [];
      for (let p = o; p + BAND_RECORD <= end; p += BAND_RECORD) {
        const r = readBandRecord(buf, segs, p, chain.length);
        if (!r) break;
        chain.push(r);
        if (!r.name) break; // unnamed record ends the chain, kept as last
      }
      const named = chain.filter((r) => r.name).length;
      if (new Set(chain.map((r) => r.name)).size < chain.length - 1) continue; // real preset names are distinct
      if (named >= minRecords && named > best.filter((r) => r.name).length) best = chain;
    }
  }
  return best;
}

export interface LabelRecord {
  offset: number;
  name: string;
  lower: number;
  upper: number;
  category: number;
}

const LABEL_RECORD = 12;

/** Read one 12-byte label record: u32 namePtr, u16 lower, u16 upper, u32 category. */
export function readLabelRecord(
  buf: Uint8Array,
  segs: Segment[],
  offset: number,
): LabelRecord | undefined {
  if (offset + LABEL_RECORD > buf.length) return undefined;
  const lower = u16(buf, offset + 4);
  const upper = u16(buf, offset + 6);
  const category = u32(buf, offset + 8);
  if (lower >= upper || category > 9) return undefined;
  const name = cStringAt(buf, segs, u32(buf, offset), 8);
  return name ? { offset, name, lower, upper, category } : undefined;
}

/** Find the band-label table (and the utility ranges that follow it): the longest chain of valid 12-byte records. */
export function findLabelTable(buf: Uint8Array, segs: Segment[], minRecords = 10): LabelRecord[] {
  let best: LabelRecord[] = [];
  for (const s of segs.filter(isDataSegment)) {
    const end = s.fileOffset + s.length;
    for (let o = s.fileOffset; o + LABEL_RECORD <= end; o += 4) {
      if (o - LABEL_RECORD >= s.fileOffset && readLabelRecord(buf, segs, o - LABEL_RECORD))
        continue;
      const chain: LabelRecord[] = [];
      for (let p = o; p + LABEL_RECORD <= end; p += LABEL_RECORD) {
        const r = readLabelRecord(buf, segs, p);
        if (!r) break;
        chain.push(r);
      }
      if (chain.length >= minRecords && chain.length > best.length) best = chain;
    }
  }
  return best;
}

// ---- Value/label tables --------------------------------------------------------------------

export interface PairRun {
  offset: number;
  addr: number;
  /** Records of `u32 value, u32 labelPtr`. */
  pairs: { value: number; label: string }[];
}

/**
 * Runs of `minRun` or more consecutive 8-byte records `u32 value (< 65536), u32 pointer to a short printable string`.
 * Step tables, bandwidth tables and station-by-frequency lists all have this shape.
 */
export function findPairRuns(buf: Uint8Array, segs: Segment[], minRun = 5, maxLen = 16): PairRun[] {
  const out: PairRun[] = [];
  for (const s of segs.filter(isDataSegment)) {
    const end = s.fileOffset + s.length;
    let o = s.fileOffset;
    while (o + 8 <= end) {
      const pairs: PairRun["pairs"] = [];
      let p = o;
      for (; p + 8 <= end; p += 8) {
        const value = u32(buf, p);
        const ptr = u32(buf, p + 4);
        const label =
          value < 0x10000 && ptr >= 0x3c000000 && ptr < 0x40000000
            ? cStringAt(buf, segs, ptr, maxLen)
            : undefined;
        if (label === undefined) break;
        pairs.push({ value, label });
      }
      if (pairs.length >= minRun) {
        out.push({ offset: o, addr: offsetToAddr(segs, o) ?? 0, pairs });
        o = p;
      } else o += 4;
    }
  }
  return out;
}

// ---- Preset list (frequency, mode, BFO) ----------------------------------------------------

export interface PresetRecord {
  offset: number;
  /** Tuning frequency in kHz. */
  freq: number;
  /** Mode code as stored (2 in every record of the builds read). */
  mode: number;
  /** Signed BFO offset in Hz. */
  bfo: number;
}

/**
 * Runs of `minRun` or more 8-byte records `u32 kHz (100..30000), u16 mode (0..4), i16 bfo`.
 * Longest run first. The built-in SSB/ETM preset list has this shape.
 */
export function findPresetLists(buf: Uint8Array, segs: Segment[], minRun = 8): PresetRecord[][] {
  const out: PresetRecord[][] = [];
  for (const s of segs.filter(isDataSegment)) {
    const end = s.fileOffset + s.length;
    let o = s.fileOffset;
    while (o + 8 <= end) {
      const run: PresetRecord[] = [];
      let p = o;
      for (; p + 8 <= end; p += 8) {
        const freq = u32(buf, p);
        const mode = u16(buf, p + 4);
        if (freq < 100 || freq > 30000 || mode > 4) break;
        run.push({ offset: p, freq, mode, bfo: (u16(buf, p + 6) << 16) >> 16 });
      }
      if (run.length >= minRun) {
        out.push(run);
        o = p;
      } else o += 4;
    }
  }
  return out.toSorted((a, b) => b.length - a.length);
}

// ---- Minimal zip reader --------------------------------------------------------------------

/** Entries of a zip archive (stored or deflated). Reads the central directory; no zip64, no encryption. */
export function readZip(
  buf: Uint8Array,
  inflate: (raw: Uint8Array) => Uint8Array,
): { name: string; data: Uint8Array }[] {
  let eocd = -1;
  for (let o = buf.length - 22; o >= Math.max(0, buf.length - 65557); o--) {
    if (u32(buf, o) === 0x06054b50) {
      eocd = o;
      break;
    }
  }
  if (eocd < 0) throw new Error("not a zip file (no end-of-central-directory record)");
  const count = u16(buf, eocd + 10);
  let c = u32(buf, eocd + 16);
  const out: { name: string; data: Uint8Array }[] = [];
  for (let i = 0; i < count; i++) {
    if (u32(buf, c) !== 0x02014b50) throw new Error("corrupt zip central directory");
    const method = u16(buf, c + 10);
    const csize = u32(buf, c + 20);
    const nameLen = u16(buf, c + 28);
    const extraLen = u16(buf, c + 30);
    const commentLen = u16(buf, c + 32);
    const local = u32(buf, c + 42);
    const name = String.fromCharCode(...buf.subarray(c + 46, c + 46 + nameLen));
    const dataStart = local + 30 + u16(buf, local + 26) + u16(buf, local + 28);
    const raw = buf.subarray(dataStart, dataStart + csize);
    if (!name.endsWith("/")) {
      if (method !== 0 && method !== 8)
        throw new Error(`unsupported zip method ${method} for ${name}`);
      out.push({ name, data: method === 0 ? raw : inflate(raw) });
    }
    c += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}
