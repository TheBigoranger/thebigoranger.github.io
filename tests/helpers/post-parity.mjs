import { readFile } from "node:fs/promises";
import { createMarkdownProcessor, parseFrontmatter } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import { visit } from "unist-util-visit";
import { localizePath } from "../../src/i18n/locales.ts";
import rehypeExplicitHeadingIds from "../../src/lib/rehype-explicit-heading-ids.mjs";

const HAN = /\p{Script=Han}/u;
const CJK = String.raw`[\p{Script=Han}\u3000-\u303F\uFF00-\uFFEF]`;
const BROKEN_LINE = new RegExp(`.{0,10}${CJK}[ \\t]*\\n[ \\t]*${CJK}.{0,10}`, "gu");
const STRAY_ASTERISK = /.{0,10}\*.{0,10}/gu;
/** Words inside a formula, which are translated. */
const FORMULA_WORDS = /\\text\{[^{}]*\}/g;
const INLINE_TAGS = new Set(["a", "del", "em", "strong"]);
/** Marks English text in a Chinese post, such as its references. */
const ENGLISH_BLOCK = /<div lang="en">([\s\S]*?)<\/div>/g;
const PLACEHOLDER = "\uFFFC"; // stands for math, code and nested blocks

/** The running text of one block, as a reader sees it. */
function inlineText(node) {
  return node.children
    .map((child) => {
      if (child.type === "text") return child.value;
      return INLINE_TAGS.has(child.tagName) ? inlineText(child) : PLACEHOLDER;
    })
    .join("");
}

/** Opening and closing tags of raw HTML, without the attribute text that gets translated. */
function htmlTags(html) {
  return (html.match(/<\/?[a-z][^>]*>/gi) ?? []).map((tag) =>
    tag.replace(/ (aria-label|title)="[^"]*"/g, " $1"),
  );
}

/** Collect everything a translation must preserve, using the site's own Markdown processor. */
async function analyse(source) {
  const { frontmatter, content } = parseFrontmatter(source);
  const post = { frontmatter, displayMath: [], code: [], tags: [], inlineMath: [], inlineCode: [], links: [], text: [] };

  const collect = () => (tree) => {
    visit(tree, (node, _index, parent) => {
      if (node.type === "raw") {
        post.tags.push(...htmlTags(node.value));
        post.text.push(node.value.replace(/<[^>]*>/g, ""));
      }
      if (node.tagName === "a") post.links.push(node.properties.href);
      if (node.tagName !== "code") {
        if (node.children && !INLINE_TAGS.has(node.tagName)) post.text.push(inlineText(node));
        return;
      }

      const value = node.children.map((child) => child.value).join("");
      const isMath = node.properties.className?.includes("language-math");
      const isBlock = parent.tagName === "pre";
      if (isMath) {
        (isBlock ? post.displayMath : post.inlineMath).push(value.replace(FORMULA_WORDS, "\\text{}"));
      }
      else (isBlock ? post.code : post.inlineCode).push(value);
    });
  };

  const processor = await createMarkdownProcessor({
    syntaxHighlight: false,
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeExplicitHeadingIds, collect],
  });
  const { metadata } = await processor.render(content);
  post.headings = metadata.headings.map(({ depth, slug }) => `h${depth}#${slug}`);
  return post;
}

/** Report the first difference only, because one missing item shifts all later ones. */
function compareOrdered(kind, expected, actual) {
  const length = Math.max(expected.length, actual.length);
  for (let index = 0; index < length; index += 1) {
    if (expected[index] !== actual[index]) {
      return [`${kind} ${index + 1}: expected "${expected[index]}", found "${actual[index]}"`];
    }
  }
  return [];
}

/** Ignore order, because Chinese word order differs. */
function compareUnordered(kind, expected, actual) {
  const unexpected = [...actual];
  const missing = expected.filter((item) => {
    const index = unexpected.indexOf(item);
    if (index >= 0) unexpected.splice(index, 1);
    return index < 0;
  });
  return [
    ...missing.map((item) => `${kind} missing: "${item}"`),
    ...unexpected.map((item) => `${kind} unexpected: "${item}"`),
  ];
}

function compareFrontmatter(english, chinese) {
  const problems = [];
  if (new Date(english.date).getTime() !== new Date(chinese.date).getTime()) {
    problems.push(`date: expected ${english.date}, found ${chinese.date}`);
  }
  if ((english.tags ?? []).length !== (chinese.tags ?? []).length) {
    problems.push("tags: the number of tags differs");
  }
  for (const field of ["title", "excerpt"]) {
    if (!HAN.test(chinese[field])) problems.push(`${field}: not translated`);
  }
  return problems;
}

/**
 * Compare the Markdown source of a post with its Chinese translation.
 *
 * @param {string} english
 * @param {string} chinese
 * @returns {Promise<string[]>} the problems found, empty when the posts match
 */
export async function comparePosts(english, chinese) {
  const [en, zh] = await Promise.all([analyse(english), analyse(chinese.replace(ENGLISH_BLOCK, "$1"))]);
  const findText = (pattern) => zh.text.flatMap((text) => text.match(pattern) ?? []);

  return [
    ...compareFrontmatter(en.frontmatter, zh.frontmatter),
    ...compareOrdered("heading", en.headings, zh.headings),
    ...compareOrdered("display math", en.displayMath, zh.displayMath),
    ...compareOrdered("code block", en.code, zh.code),
    ...compareOrdered("HTML tag", en.tags, zh.tags),
    ...compareUnordered("inline math", en.inlineMath, zh.inlineMath),
    ...compareUnordered("inline code", en.inlineCode, zh.inlineCode),
    ...compareUnordered("link", en.links.map((href) => localizePath(href, "zh")), zh.links),
    ...findText(BROKEN_LINE).map((text) => `line break inside Chinese text: "${text}"`),
    ...findText(STRAY_ASTERISK).map((text) => `asterisk in rendered text: "${text}"`),
  ];
}

/**
 * Compare the two files of one post.
 *
 * @param {string} id file name without extension
 */
export async function checkPost(id) {
  const [english, chinese] = await Promise.all(
    ["BlogPosts", "BlogPostsZh"].map((folder) =>
      readFile(new URL(`../../src/content/${folder}/${id}.md`, import.meta.url), "utf8"),
    ),
  );
  return comparePosts(english, chinese);
}
