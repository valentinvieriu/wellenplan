// A tiny, safe Markdown renderer: paragraphs, headings, bold, italics, inline
// code, bullet/numbered lists, tables (GitHub style), http(s) links. All text is HTML-escaped first,
// so the output can be used with v-html.

export const escapeHtml = (s: string): string =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const inline = (raw: string): string => {
  const codes: string[] = [];
  let s = escapeHtml(raw).replaceAll(/`([^`\n]+)`/gu, (_m, c: string) => {
    codes.push(`<code>${c}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  s = s
    .replaceAll(
      /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/gu,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
    )
    .replaceAll(/\*\*([^*\n]+)\*\*/gu, "<strong>$1</strong>")
    .replaceAll(/__([^_\n]+)__/gu, "<strong>$1</strong>")
    .replaceAll(/(^|[^*\w])\*([^*\s][^*\n]*?)\*(?!\*)/gu, "$1<em>$2</em>")
    .replaceAll(/(^|[^_\w])_([^_\s][^_\n]*?)_(?![_\w])/gu, "$1<em>$2</em>");
  // eslint-disable-next-line no-control-regex -- placeholders
  return s.replaceAll(/\u0000(\d+)\u0000/gu, (_m, i: string) => codes[Number(i)] ?? "");
};

/** The cells of a table row: "| a | b |" → ["a", "b"]. "\|" is a literal pipe. */
const cells = (line: string): string[] =>
  line
    .trim()
    .replace(/^\|/u, "")
    .replace(/(?<!\\)\|$/u, "")
    .split(/(?<!\\)\|/u)
    .map((c) => c.trim().replaceAll("\\|", "|"));

const isTableRow = (line: string | undefined): boolean => /^\s*\|.*\|\s*$/u.test(line ?? "");
const isSeparator = (line: string | undefined): boolean =>
  isTableRow(line) && cells(line ?? "").every((c) => /^:?-{1,}:?$/u.test(c));

const table = (head: string[], rows: string[][]): string => {
  const width = Math.max(head.length, ...rows.map((r) => r.length));
  const row = (r: string[], tag: "th" | "td") =>
    `<tr>${Array.from({ length: width }, (_, i) => `<${tag}>${inline(r[i] ?? "")}</${tag}>`).join("")}</tr>`;
  // Models often write an empty header ("| | |") for a two-column fact table.
  const thead = head.some((c) => c !== "") ? `<thead>${row(head, "th")}</thead>` : "";
  return `<div class="md-table"><table>${thead}<tbody>${rows.map((r) => row(r, "td")).join("")}</tbody></table></div>`;
};

export const renderMarkdown = (src: string): string => {
  const lines = src.replaceAll("\r\n", "\n").split("\n");
  const out: string[] = [];
  let para: string[] = [];
  let list: { tag: "ul" | "ol"; items: string[] } | undefined;
  const flushPara = () => {
    if (para.length > 0) out.push(`<p>${inline(para.join(" "))}</p>`);
    para = [];
  };
  const flushList = () => {
    if (list) {
      out.push(
        `<${list.tag}>${list.items.map((i) => `<li>${inline(i)}</li>`).join("")}</${list.tag}>`,
      );
    }
    list = undefined;
  };
  for (let n = 0; n < lines.length; n++) {
    const line = lines[n] ?? "";
    if (isTableRow(line) && isSeparator(lines[n + 1])) {
      flushPara();
      flushList();
      const head = cells(line);
      const rows: string[][] = [];
      n += 2;
      while (n < lines.length && isTableRow(lines[n])) rows.push(cells(lines[n++] ?? ""));
      n -= 1;
      out.push(table(head, rows));
      continue;
    }
    const heading = /^\s{0,3}(#{1,4})\s+(.*)$/u.exec(line);
    const bullet = /^\s*[-*+]\s+(.*)$/u.exec(line);
    const numbered = /^\s*\d+[.)]\s+(.*)$/u.exec(line);
    if (heading) {
      flushPara();
      flushList();
      const level = Math.min(heading[1].length + 2, 6);
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`);
    } else if (bullet || numbered) {
      flushPara();
      const tag = bullet ? "ul" : "ol";
      if (list && list.tag !== tag) flushList();
      list ??= { tag, items: [] };
      list.items.push((bullet ?? numbered)![1]);
    } else if (line.trim() === "") {
      flushPara();
      flushList();
    } else if (list && /^\s{2,}\S/u.test(line)) {
      // Continuation of the previous list item.
      list.items[list.items.length - 1] += ` ${line.trim()}`;
    } else {
      flushList();
      para.push(line.trim());
    }
  }
  flushPara();
  flushList();
  return out.join("");
};

/** One-line chip label for a tool call + result. */
export const toolLabel = (name: string, output?: unknown): string => {
  const o = (output ?? {}) as Record<string, unknown>;
  const count = (k: string): number | undefined =>
    Array.isArray(o[k]) ? (o[k] as unknown[]).length : undefined;
  switch (name) {
    case "get_location":
      return "checked location and sunset";
    case "get_weather":
      return "checked the weather";
    case "get_space_weather":
      return "checked solar flux and Kp";
    case "list_candidates": {
      const n = count("candidates");
      return n === undefined ? "looking up candidates" : `looked up ${n} candidates`;
    }
    case "get_broadcast":
      return "read broadcast details";
    case "get_radio_tips":
      return "looked up radio tips";
    default:
      return name;
  }
};
