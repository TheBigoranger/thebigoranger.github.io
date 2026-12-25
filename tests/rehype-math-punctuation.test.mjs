import assert from "node:assert/strict";
import test from "node:test";
import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import rehypeMathPunctuation from "../src/lib/rehype-math-punctuation.mjs";

const processor = await createMarkdownProcessor({
  remarkPlugins: [remarkMath],
  rehypePlugins: [rehypeMathPunctuation, rehypeKatex],
});
const render = async (markdown) => (await processor.render(markdown)).code;

test("keeps a formula and the punctuation after it on one line", async () => {
  const code = await render("设 $x$），则 $y$。");
  assert.match(code, /<span class="math-unit"><span class="katex">.*?<\/span>），<\/span>则 /);
  assert.match(code, /<\/span>。<\/span><\/p>/);
});

test("leaves other formulas alone", async () => {
  for (const markdown of ["若 $x$ 为正", "Let $x$, then", "$x$", "`x`，"]) {
    assert.doesNotMatch(await render(markdown), /math-unit/);
  }
});
