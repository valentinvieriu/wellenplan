// EiBi season codes. "A" is the summer season, from the last Sunday of March;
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
