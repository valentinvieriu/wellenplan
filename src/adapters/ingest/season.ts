// Shortwave season codes, shared by EiBi and HFCC. "A" is the summer season, from the last Sunday of March;
// "B" the winter season, from the last Sunday of October. A27 = summer 2027,
// B26 = winter 2026/2027 (it runs into March 2027 but keeps the 26).

const lastSunday = (year: number, month: number): number => {
  // Month is 0-based; day 0 of the next month is the last day of this one.
  const last = new Date(Date.UTC(year, month + 1, 0));
  return last.getUTCDate() - last.getUTCDay();
};

const yy = (year: number): string => String(year % 100).padStart(2, "0");

/** The season in force on a date (UTC). */
export function seasonFor(date: Date): string {
  const year = date.getUTCFullYear();
  const summerStart = Date.UTC(year, 2, lastSunday(year, 2));
  const winterStart = Date.UTC(year, 9, lastSunday(year, 9));
  const t = date.getTime();
  if (t < summerStart) return `B${yy(year - 1)}`;
  if (t < winterStart) return `A${yy(year)}`;
  return `B${yy(year)}`;
}

/** The season before: A27 → B26, B26 → A26. */
export function previousSeason(code: string): string {
  const half = code[0]?.toUpperCase();
  const year = Number(code.slice(1));
  return half === "A" ? `B${yy(year - 1 + 100)}` : `A${yy(year)}`;
}

const iso = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

/**
 * The dates a season covers, inclusive, as YYYY-MM-DD. A26 = last Sunday of
 * March 2026 .. the day before the last Sunday of October 2026; B26 = last
 * Sunday of October 2026 .. last Sunday of March 2027.
 */
export function seasonRange(code: string): { from: string; to: string } {
  const half = code[0]?.toUpperCase();
  const year = 2000 + Number(code.slice(1));
  if (half === "A") {
    return {
      from: iso(Date.UTC(year, 2, lastSunday(year, 2))),
      to: iso(Date.UTC(year, 9, lastSunday(year, 9) - 1)),
    };
  }
  return {
    from: iso(Date.UTC(year, 9, lastSunday(year, 9))),
    to: iso(Date.UTC(year + 1, 2, lastSunday(year + 1, 2))),
  };
}

/** "A" (summer) or "B" (winter). */
export const seasonHalf = (code: string): "A" | "B" => (code[0]?.toUpperCase() === "A" ? "A" : "B");
