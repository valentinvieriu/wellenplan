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
  it("writes thunderstorm hours on the given clock, or in UTC and says so", () => {
    const weather = ["18", "19", "22"].map((h) => ({ time: `2026-01-01T${h}:00:00Z`, code: 95 }));
    const c = { weather, fetched: "", errors: [] };
    const text = (clock?: (at: Date) => string) => conditionNotes(c, window, clock)[0]?.text;
    expect(text()).toBe("Thunderstorm risk 18:00–20:00, 22:00–23:00 UTC");
    expect(text((d) => `${d.getUTCHours() + 1} h`)).toBe("Thunderstorm risk 19 h–21 h, 23 h–24 h");
  });
  it("summarizeConditions returns the note texts", () => {
    const c = { sfi: 91, fetched: "", errors: [] };
    expect(summarizeConditions(c, window)).toEqual(["Solar flux 91: good conditions"]);
  });
  it("does not say 'No storms' when lightning potential alone affects reception", () => {
    const weather = [{ time: "2026-01-01T22:00:00Z", code: 3, lightningPotential: 1 }];
    const [note] = conditionNotes({ weather, fetched: "", errors: [] }, window);
    expect(note.warn).toBe(true);
    expect(note.text).toContain("22:00–23:00");
  });
});
