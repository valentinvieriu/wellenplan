// Name folding for the ATS Mini's ASCII-only station directory.

const FOLD: Record<string, string> = {
  ß: "ss",
  æ: "ae",
  Æ: "AE",
  ø: "o",
  Ø: "O",
  œ: "oe",
  Œ: "OE",
  đ: "d",
  Đ: "D",
  ł: "l",
  Ł: "L",
  ı: "i",
  þ: "th",
};
/** ASCII-fold umlauts and accents, drop commas and control characters. */
export function asciiFold(s: string): string {
  return s
    .replace(/[ßæÆøØœŒđĐłŁıþ]/g, (c) => FOLD[c] ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/,/g, " ")
    .replace(/[^\x20-\x7e]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
export function shortLabel(name: string, max = 16): string {
  const s = asciiFold(name);
  return s.length <= max ? s : s.slice(0, max).trim();
}
