import { defineMessages } from "../define-messages.ts";

export const papers = defineMessages({
  en: {
    pageTitle: "Publications | Yicheng Xu",
    pageDescription:
      "Journal articles, conference papers, and research software publications by Yicheng Xu.",
    title: "Publications",
    filterLabel: "Filter by research area",
    allAreas: "All areas",
    showing: (count: number, total: number) => `Showing ${count} of ${total}`,
  },
  zh: {
    pageTitle: "论文发表 | Yicheng Xu",
    pageDescription: "Yicheng Xu 发表的期刊论文、会议论文和科研软件论文。",
    title: "论文发表",
    filterLabel: "按研究方向筛选",
    allAreas: "全部方向",
    showing: (count, total) => `显示 ${count} 篇，共 ${total} 篇`,
  },
});
