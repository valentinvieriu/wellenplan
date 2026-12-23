import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createMarkdownRenderer } from "vitepress";
import { expect, test } from "vite-plus/test";
import { drawings, inlineDrawing } from "./drawings.ts";

const SVG = `<?xml version="1.0"?>
<!-- a note -->
<svg xmlns="http://www.w3.org/2000/svg" class="drawing" viewBox="0 0 680 200" width="680" role="img" aria-labelledby="name">
<style>.t{fill:#000}</style>
<title id="name">Old name</title>
<defs><marker id="arrow"/></defs>
<path class="s-accent" marker-end="url(#arrow)"/><use href="#arrow"/><use href="#elsewhere"/>
<text class="t">{{ level }}</text>
</svg>`;

test("a drawing loses its own style and size and gets unique ids and the alt text", () => {
  const out = inlineDrawing(SVG, "Signal &quot;up&quot;", "a-1-") ?? "";
  expect(out).toMatch(/^<svg v-pre role="img" aria-label="Signal &quot;up&quot;" xmlns/);
  expect(out).not.toMatch(/<\?xml|<!--|<style|width=|aria-labelledby/);
  expect(out).toContain('<marker id="a-1-arrow"/>');
  expect(out).toContain('marker-end="url(#a-1-arrow)"');
  expect(out).toContain('<use href="#a-1-arrow"/><use href="#elsewhere"/>');
  expect(out).toContain("{{ level }}");
  expect(inlineDrawing(SVG.replace('"drawing"', '"drawing-old"'), "", "a-")).toBeUndefined();
});

test("in a page: drawings go inline, other images and files outside docs stay images", async () => {
  const root = mkdtempSync(join(tmpdir(), "drawings-"));
  try {
    const docs = join(root, "docs");
    mkdirSync(docs);
    writeFileSync(join(docs, "a.svg"), SVG);
    writeFileSync(join(docs, "plain.svg"), "<svg></svg>");
    writeFileSync(join(root, "outside.svg"), SVG);
    const md = await createMarkdownRenderer(docs, { config: (m) => drawings(m, docs) });
    const includes: string[] = [];
    const render = (src: string) =>
      md.renderAsync(src, { path: join(docs, "p.md"), relativePath: "p.md", includes });

    const page = await render(
      "![One](./a.svg)\n\n_What it shows._\n\n![Two](a.svg)\n\n_a_ and _b_",
    );
    expect(page.match(/<figure class="drawing-figure"><svg v-pre/g)).toHaveLength(2);
    expect(page).not.toMatch(/<p><figure/);
    expect(page).toContain('id="a-1-arrow"');
    expect(page).toContain('id="a-2-arrow"');
    expect(page).toContain('<p class="caption"><em>What it shows.</em></p>');
    expect(page).toContain("<p><em>a</em> and <em>b</em></p>");
    expect(includes).toContain(join(docs, "a.svg"));

    expect(await render("See ![One](./a.svg) here.")).toMatch(
      /<p>See <span class="drawing-figure">/,
    );
    const others = "![x](./plain.svg)\n\n![x](./missing.svg)\n\n![x](../outside.svg)";
    expect((await render(others)).match(/<img /g)).toHaveLength(3);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
