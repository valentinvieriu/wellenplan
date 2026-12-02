import { describe, it, expect } from "vite-plus/test";
import type { Store } from "../../app/storage.ts";
import { useRadioList } from "./use-radio-list.ts";

interface Row {
  slot: number;
  name: string;
}

function memoryStore(): Store {
  const data = new Map<string, string>();
  return {
    get(key) {
      const raw = data.get(key);
      return raw === undefined ? undefined : JSON.parse(raw);
    },
    set: (key, value) => void data.set(key, JSON.stringify(value)),
  };
}
const list = (store: Store) =>
  useRadioList<Row>(store, "rows", {
    key: (row) => row.slot,
    same: (a, b) => a.name === b.name,
    order: (rows) => rows.toSorted((a, b) => a.slot - b.slot),
  });
const row = (slot: number, name: string): Row => ({ slot, name });

describe("radio list", () => {
  it("follows the radio until the listener edits, then lists what differs", () => {
    const rows = list(memoryStore());
    expect(rows.readAt).toBeUndefined();
    rows.took([row(1, "a"), row(2, "b")]);
    expect(rows.draft).toEqual([row(1, "a"), row(2, "b")]);
    expect(rows.dirty).toBe(false);

    rows.edit([row(3, "new"), row(1, "A")]);
    expect(rows.draft.map((r) => r.slot)).toEqual([1, 3]);
    expect([...rows.changes]).toEqual([
      [1, "changed"],
      [3, "added"],
      [2, "removed"],
    ]);
    rows.discard();
    expect(rows.dirty).toBe(false);
  });

  it("keeps the listener's changes over a fresh read and takes the radio's everywhere else", () => {
    const rows = list(memoryStore());
    rows.took([row(1, "a"), row(2, "b"), row(3, "c"), row(4, "d")]);
    // Mine: 1 renamed, 2 removed, 9 added. Untouched: 3 and 4.
    rows.edit([row(1, "mine"), row(3, "c"), row(4, "d"), row(9, "added")]);
    // Meanwhile on the radio: 3 changed, 4 freed, 7 stored.
    rows.took([row(1, "a"), row(2, "b"), row(3, "radio"), row(7, "stored")]);
    expect(rows.draft).toEqual([
      row(1, "mine"),
      row(3, "radio"),
      row(7, "stored"),
      row(9, "added"),
    ]);
    expect([...rows.changes].toSorted((a, b) => Number(a[0]) - Number(b[0]))).toEqual([
      [1, "changed"],
      [2, "removed"],
      [9, "added"],
    ]);
    // After a sync the radio holds the draft: nothing is left.
    rows.took([row(1, "mine"), row(3, "radio"), row(7, "stored"), row(9, "added")]);
    expect(rows.dirty).toBe(false);
  });

  it("keeps the draft when a read-back after a sync lacks something, and can restore", () => {
    const store = memoryStore();
    const rows = list(store);
    rows.took([row(1, "a"), row(2, "b")]);
    rows.edit([row(1, "A"), row(2, "b")]);
    const sent = [...rows.draft];
    rows.sending();
    // Row 2 was not edited and is gone from the radio: that is a difference.
    expect(rows.sentAndRead(sent, [row(1, "A")])).toBe(1);
    expect(rows.draft).toEqual(sent);
    expect([...rows.changes]).toEqual([[2, "added"]]);
    // Sent again: the copy from before the failed sync stays.
    rows.sending();
    expect(list(store).previous).toBeUndefined();
    expect(rows.previous).toEqual([row(1, "a"), row(2, "b")]);
    expect(rows.sentAndRead(sent, sent)).toBe(0);
    rows.restorePrevious();
    expect(rows.draft).toEqual([row(1, "a"), row(2, "b")]);
    // A confirmed sync is the start of the next copy.
    rows.sending();
    expect(rows.previous).toEqual(sent);
    const reloaded = list(store);
    reloaded.restore();
    expect(reloaded.previous).toEqual(sent);
  });

  it("keeps the whole draft when the radio is read after a sync that was cut off", () => {
    const store = memoryStore();
    const first = list(store);
    first.took([row(1, "a"), row(2, "b"), row(3, "c")]);
    first.edit([row(1, "A"), row(2, "b")]);
    first.sending();
    // The sync was cut off; the page was reloaded. Row 2 is lost, row 9 is new on the radio.
    const rows = list(store);
    rows.restore();
    rows.took([row(1, "A"), row(3, "c"), row(9, "stored")]);
    expect(rows.draft).toEqual([row(1, "A"), row(2, "b"), row(9, "stored")]);
    expect([...rows.changes]).toEqual([
      [2, "added"],
      [3, "removed"],
    ]);
    // Still not settled: the next read does the same.
    rows.took([row(1, "A"), row(9, "stored")]);
    expect([...rows.changes]).toEqual([[2, "added"]]);
    // Settled: the radio is followed again.
    rows.took([row(1, "A"), row(2, "b"), row(9, "stored")]);
    expect(rows.dirty).toBe(false);
    rows.took([row(1, "A"), row(2, "b")]);
    expect(rows.draft).toEqual([row(1, "A"), row(2, "b")]);
  });

  it("survives a reload", () => {
    const store = memoryStore();
    const first = list(store);
    first.took([row(1, "a")]);
    first.edit([row(1, "a"), row(2, "b")]);
    const second = list(store);
    second.restore();
    expect(second.base).toEqual([row(1, "a")]);
    expect(second.draft).toEqual([row(1, "a"), row(2, "b")]);
    expect(second.changes.get(2)).toBe("added");
  });
});
