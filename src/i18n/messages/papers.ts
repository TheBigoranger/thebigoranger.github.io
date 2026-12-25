import { defineMessages } from "../define-messages.ts";

export const papers = defineMessages({
  en: {
    title: "Publications",
    description: (name: string) =>
      `Journal articles, conference papers, and research software publications by ${name}.`,
  },
  zh: {
    title: "论文发表",
    description: (name) => `${name}发表的期刊论文、会议论文和科研软件论文。`,
  },
});
