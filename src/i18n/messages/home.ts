import { defineMessages } from "../define-messages.ts";

export const home = defineMessages({
  en: {
    // The name follows in its own colour, so the space that English needs is here.
    greeting: "Hi! I'm ",
    role: (title: string, institute: string) => `${title} at ${institute}`,
    researchAreas: "Research Areas",
    recentPublications: "Recent Publications",
  },
  zh: {
    greeting: "你好，我是",
    role: (title, institute) => `${institute}${title}`,
    researchAreas: "研究方向",
    recentPublications: "近期论文",
  },
});

/** The role only joins its arguments. */
export const untranslated = ["role"] as const;
