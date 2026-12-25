import { defineMessages } from "../define-messages.ts";

/** Text of the blog index, the articles and their table of contents. */
export const blog = defineMessages({
  en: {
    title: "Blog",
    description: "Notes on control theory, optimization, dynamics, and research software.",
    intro: "Technical notes on systems, optimization, and tools for control researchers.",
    tags: "Tags",
    readArticle: "Read article",
    readPost: (title: string) => `Read ${title}`,
    pagination: {
      label: "Blog pagination",
      previous: "Previous page",
      noPrevious: "No previous page",
      next: "Next page",
      noNext: "No next page",
    },
    toc: {
      heading: "On this page",
      label: "Table of contents",
      open: "Open table of contents",
      close: "Close table of contents",
      progress: "Article reading progress",
    },
  },
  zh: {
    title: "博客",
    description: "关于控制理论、优化、动力学和科研软件的笔记。",
    intro: "面向控制研究者的技术笔记，内容涉及系统、优化与工具。",
    tags: "标签",
    readArticle: "阅读全文",
    readPost: (title) => `阅读全文：${title}`,
    pagination: {
      label: "博客分页",
      previous: "上一页",
      noPrevious: "没有上一页",
      next: "下一页",
      noNext: "没有下一页",
    },
    toc: {
      heading: "本页目录",
      label: "文章目录",
      open: "打开目录",
      close: "关闭目录",
      progress: "阅读进度",
    },
  },
});
