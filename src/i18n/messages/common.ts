import { defineMessages } from "../define-messages.ts";

/** Text of the shell around every page: navigation, footer and shared labels. */
export const common = defineMessages({
  en: {
    nav: {
      home: "Home",
      research: "Research",
      papers: "Papers",
      cv: "CV",
      projects: "Projects",
      blog: "Blog",
    },
    skipToContent: "Skip to content",
    navigationLabel: "Main",
    openNavigation: "Open navigation",
    darkMode: "Dark mode",
    email: "Email",
    downloadCv: "Download CV (PDF)",
    languageSwitch: { text: "中文", label: "切换到中文" },
    footer: {
      copyright: (year: number, name: string) => `© ${year} ${name}. All rights reserved.`,
      // Footer.astro puts a link in place of {template} and {author}. Their order differs by language.
      credit: "Built with {template} by {author}",
    },
  },
  zh: {
    nav: {
      home: "首页",
      research: "研究",
      papers: "论文",
      cv: "简历",
      projects: "项目",
      blog: "博客",
    },
    skipToContent: "跳到正文",
    navigationLabel: "主导航",
    openNavigation: "打开导航",
    darkMode: "深色模式",
    email: "邮箱",
    downloadCv: "下载简历（英文 PDF）",
    languageSwitch: { text: "English", label: "Switch to English" },
    footer: {
      copyright: (year, name) => `© ${year} ${name}。保留所有权利。`,
      credit: "基于 {author} 的 {template} 构建",
    },
  },
});

/** The switch names the other language in that language. */
export const untranslated = ["languageSwitch.text", "languageSwitch.label"] as const;
