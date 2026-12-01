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
