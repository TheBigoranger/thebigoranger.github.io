import { visit } from "unist-util-visit";
import { numberHeadings } from "./heading-numbers.mjs";

const headingPattern = /^h([1-6])$/;

/** Give every heading a relative number and level, shown by the .heading-number style. */
export default function rehypeHeadingNumbers() {
  return (tree) => {
    const headings = [];
    visit(tree, "element", (node) => {
      const match = headingPattern.exec(node.tagName);
      if (match) headings.push({ depth: Number(match[1]), node });
    });

    for (const { node, number, relativeLevel } of numberHeadings(headings)) {
      node.properties ??= {};
      node.properties.dataHeadingNumber = number;
      node.properties.dataHeadingLevel = String(relativeLevel);
      node.children.unshift({
        type: "element",
        tagName: "span",
        properties: {
          ariaHidden: "true",
          className: ["heading-number"],
          dataNumber: number,
        },
        children: [],
      });
    }
  };
}
