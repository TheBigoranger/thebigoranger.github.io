import { defineMessages } from "../define-messages.ts";

export const publications = defineMessages({
  en: {
    doiOf: (title: string) => `DOI of ${title}`,
    arxivOf: (title: string) => `arXiv page of ${title}`,
    abstract: "Abstract",
  },
  zh: {
    doiOf: (title) => `“${title}”的 DOI`,
    arxivOf: (title) => `“${title}”的 arXiv 页面`,
    abstract: "摘要",
  },
});
