// Local-time helpers shared by the tools, the prompt and the panel.

import type { Slot } from "../domain/types.ts";

export const localZone = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
};

/** "HH:MM" in the browser's local time zone. */
export const hhmm = (d: Date): string => {
  try {
    return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
  } catch {
    return d.toISOString().slice(11, 16);
  }
};

/** When a slot is on air, in local time: "20:00-21:30", past the window too, or "all day". */
export const whenText = (s: Pick<Slot, "from" | "end">): string =>
  s.end ? `${hhmm(s.from)}-${hhmm(s.end)}` : "all day";
