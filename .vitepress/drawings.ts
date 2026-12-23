// Drawings in the docs: a Markdown image that points to a relative .svg file
// whose root has class="drawing" goes into the page as inline SVG, so that it
// takes the site's colours (theme/drawings.css) and follows light and dark.
// Every other image stays a normal image. Also marks an italic paragraph right
// after a picture as its caption.
import { readFileSync, realpathSync } from "node:fs";
import { basename, dirname, resolve, sep } from "node:path";
import type { MarkdownEnv, MarkdownRenderer } from "vitepress";

type Token = ReturnType<MarkdownRenderer["parse"]>[number];

const ROOT = /<svg\b(?:"[^"]*"|'[^']*'|[^"'>])*>/;
const attribute = (tag: string, name: string) =>
  new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(tag)?.slice(1).find(Boolean) ?? "";

/** The SVG ready to stand in a page, or undefined when it is not a drawing. `alt` is escaped HTML. */
export function inlineDrawing(svg: string, alt: string, prefix: string): string | undefined {
  const body = svg
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(style|script)\b[\s\S]*?(?:\/>|<\/\1\s*>)/g, "");
  const root = ROOT.exec(body);
  if (!root || !attribute(root[0], "class").split(/\s+/).includes("drawing")) return undefined;

  const ids = new Set(Array.from(body.matchAll(/\sid\s*=\s*["']([^"']+)["']/g), (m) => m[1]));
  const own = (id: string) => (ids.has(id) ? prefix + id : id);
  const label = alt ? `role="img" aria-label="${alt}"` : `aria-hidden="true"`;
  const open = root[0]
    .replace(/\s(?:width|height|role|aria-[a-z]+)\s*=\s*(?:"[^"]*"|'[^']*')/g, "")
    // v-pre: Vue leaves everything inside alone, {{ }} included.
    .replace(/^<svg/, `<svg v-pre ${label}`);

  // Everything before the root (XML prolog, doctype) goes.
  return (open + body.slice(root.index + root[0].length))
    .replace(/(\sid\s*=\s*["'])([^"']+)/g, (_, start, id) => start + own(id))
    .replace(/(url\(\s*(?:["']|&quot;)?#)([^"'&)\s]+)/g, (_, start, id) => start + own(id))
    .replace(/(\s(?:xlink:)?href\s*=\s*["']#)([^"']+)/g, (_, start, id) => start + own(id))
    .replace(
      /(\saria-(?:labelledby|describedby)\s*=\s*["'])([^"']+)/g,
      (_, start, list) => start + list.split(/\s+/).map(own).join(" "),
    )
    .trim();
}

/** Reads the .svg a page points to; undefined when it is not a file inside docs/. */
function readInside(docs: string, file: string): string | undefined {
  try {
    const real = realpathSync(file);
    return real.startsWith(realpathSync(docs) + sep) ? readFileSync(real, "utf8") : undefined;
  } catch {
    return undefined;
  }
}

/** The tokens of a paragraph's text without the empty ones markdown-it leaves behind. */
const content = (inline: Token | undefined) =>
  (inline?.children ?? []).filter((t) => t.type !== "text" || t.content.trim());

const isPicture = (tokens: Token[]) => tokens.length === 1 && tokens[0].type === "image";
const isItalic = (tokens: Token[]) =>
  tokens.length > 2 &&
  tokens[0].type === "em_open" &&
  tokens.at(-1)?.type === "em_close" &&
  tokens.slice(1, -1).every((t) => t.level > tokens[0].level);

/** The markdown-it plugin; `docs` is the absolute path of the pages' folder. */
export function drawings(md: MarkdownRenderer, docs: string) {
  md.core.ruler.push("drawings", (state) => {
    const env: Partial<MarkdownEnv> = state.env;
    let count = 0;

    const drawing = (image: Token): string | undefined => {
      const src = decodeURI(image.attrGet("src") ?? "").replace(/[?#].*$/, "");
      // The search index renders pages without `includes`; it needs no drawings.
      if (!env.includes || !env.path || !/^(?!\/|[a-z][a-z\d+.-]*:).*\.svg$/i.test(src))
        return undefined;
      const file = resolve(dirname(env.realPath ?? env.path), src);
      if (!file.startsWith(docs + sep)) return undefined;
      // Like an included file: the dev server renders the page again when it changes or appears.
      env.includes.push(file);
      const svg = readInside(docs, file);
      if (!svg) return undefined;
      const alt = md.renderer.renderInlineAsText(image.children ?? [], state.md.options, env);
      const name = basename(file, ".svg").replace(/[^\w-]+/g, "-");
      return inlineDrawing(svg, md.utils.escapeHtml(alt), `${name}-${++count}-`);
    };

    const tokens: Token[] = [];
    let afterPicture = false;
    for (let i = 0; i < state.tokens.length; i++) {
      const token = state.tokens[i];
      if (token.type !== "paragraph_open") {
        if (token.type === "inline") replaceInText(token);
        tokens.push(token);
        afterPicture = false;
        continue;
      }
      // A paragraph is always three tokens: open, inline, close.
      const [inline, close] = state.tokens.slice(i + 1, i + 3);
      const parts = content(inline);
      const picture = isPicture(parts);
      const svg = picture ? drawing(parts[0]) : undefined;
      if (svg) {
        const block = new state.Token("html_block", "", 0);
        block.content = `<figure class="drawing-figure">${svg}</figure>\n`;
        block.map = token.map;
        block.level = token.level;
        tokens.push(block);
      } else {
        if (!picture) replaceInText(inline);
        if (afterPicture && isItalic(parts)) token.attrJoin("class", "caption");
        tokens.push(token, inline, close);
      }
      afterPicture = picture;
      i += 2;
    }
    state.tokens = tokens;

    /** A drawing inside a sentence, a link or a table cell: no <figure> there. */
    function replaceInText(inline: Token) {
      inline.children = (inline.children ?? []).map((child) => {
        const svg = child.type === "image" ? drawing(child) : undefined;
        if (!svg) return child;
        const html = new state.Token("html_inline", "", 0);
        html.content = `<span class="drawing-figure">${svg}</span>`;
        html.level = child.level;
        return html;
      });
    }
  });
}
