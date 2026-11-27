import { describe, expect, it } from "vite-plus/test";
import { conditionNotes, summarizeConditions } from "./conditions.ts";

const window = { from: new Date("2026-01-01T17:00:00Z"), to: new Date("2026-01-02T01:00:00Z") };

describe("conditionNotes", () => {
  it("flags poor flux and active Kp", () => {
    const notes = conditionNotes({ sfi: 65, kp: 4.3, fetched: "", errors: [] }, window);
    expect(notes.map((n) => n.id)).toEqual(["sfi", "kp"]);
    expect(notes.every((n) => n.warn)).toBe(true);
  });
  it("formats short labels and keeps quiet values unflagged", () => {
    const notes = conditionNotes({ sfi: 91, kp: 0.33, fetched: "", errors: [] }, window);
    expect(notes.map((n) => n.short)).toEqual(["SFI 91", "Kp 0.3"]);
    expect(notes.some((n) => n.warn)).toBe(false);
  });
  it("summarizeConditions returns the note texts", () => {
    const c = { sfi: 91, fetched: "", errors: [] };
    expect(summarizeConditions(c, window)).toEqual(["Solar flux 91: good conditions"]);
  });
});
