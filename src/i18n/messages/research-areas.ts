import { defineMessages } from "../define-messages.ts";

export const researchAreas = defineMessages({
  en: {
    paperCount: (count: number) => `${count} ${count === 1 ? "paper" : "papers"}`,
  },
  zh: {
    paperCount: (count) => `${count} 篇论文`,
  },
});
