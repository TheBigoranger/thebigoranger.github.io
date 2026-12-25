import assert from "node:assert/strict";
import test from "node:test";
import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeExplicitHeadingIds from "../src/lib/rehype-explicit-heading-ids.mjs";

const processor = await createMarkdownProcessor({
  smartypants: true,
  syntaxHighlight: false,
  remarkPlugins: [remarkMath],
  rehypePlugins: [rehypeExplicitHeadingIds],
});
const render = async (markdown) => {
  const { code, metadata } = await processor.render(markdown);
  return { code, headings: metadata.headings };
};

test("uses the marker as the id, including a double hyphen", async () => {
  const { headings } = await render("## 关系 {#continuous--and-discrete}");
  assert.deepEqual(headings, [{ depth: 2, slug: "continuous--and-discrete", text: "关系" }]);
});

test("strips the marker from a heading that contains math", async () => {
  const { code, headings } = await render(
    "#### 李雅普诺夫 $H_\\infty$ 不等式 {#lyapunov-inequality-1}",
  );
  assert.equal(headings[0].slug, "lyapunov-inequality-1");
  assert.match(code, /不等式<\/h4>/);
  assert.doesNotMatch(code, /\{#/);
});

test("leaves plain headings to Astro", async () => {
  const { headings } = await render("## Plain heading");
  assert.deepEqual(headings, [{ depth: 2, slug: "plain-heading", text: "Plain heading" }]);
});

test("rejects a repeated id", async (t) => {
  t.mock.method(console, "error", () => {}); // Astro logs the error before rethrowing it.
  await assert.rejects(render("## 甲 {#same}\n\n## 乙 {#same}"), /same/);
});
