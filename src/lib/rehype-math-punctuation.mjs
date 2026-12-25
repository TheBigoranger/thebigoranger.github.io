import { visit } from "unist-util-visit";

const CLOSING = /^[，。；：、！？）》」』】]+/;

/**
 * Keep Chinese closing punctuation on the line of the inline formula before it.
 * Browsers allow a break there, because KaTeX draws a formula as inline blocks.
 */
export default function rehypeMathPunctuation() {
  return (tree) => {
    visit(tree, "element", (node, index, parent) => {
      if (!node.properties.className?.includes("math-inline")) return;
      const next = parent.children[index + 1];
      const [value] = (next?.type === "text" && CLOSING.exec(next.value)) || [];
      if (!value) return;

      next.value = next.value.slice(value.length);
      const children = [node, { type: "text", value }];
      parent.children[index] = { type: "element", tagName: "span", properties: { className: ["math-unit"] }, children };
      return index + 1;
    });
  };
}
