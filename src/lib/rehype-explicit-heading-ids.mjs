import { visit } from "unist-util-visit";

/**
 * Use a trailing `{#id}` marker as the heading id. Chinese posts reuse the
 * English ids this way, so one hash works in both languages.
 */
export default function rehypeExplicitHeadingIds() {
  return (tree, file) => {
    const markdown = String(file.value);
    const ids = new Set();

    visit(tree, "element", (node) => {
      if (!/^h[1-6]$/.test(node.tagName) || !node.position) return;

      // Read the source: smartypants has already turned "--" into a dash in the tree.
      const { start, end } = node.position;
      const id = /\{#([^\s{}]+)\}\s*$/.exec(markdown.slice(start.offset, end.offset))?.[1];
      if (!id) return;
      if (ids.has(id)) file.fail(`Duplicate heading id: ${id}`, node);
      ids.add(id);

      const text = node.children.at(-1);
      text.value = text.value.replace(/\s*\{#[^{}]*\}\s*$/, "");
      node.properties.id = id;
    });
  };
}
