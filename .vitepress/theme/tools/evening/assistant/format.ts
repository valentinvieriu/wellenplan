// Local-time helpers shared by the tools and the prompt.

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
