import { defineMessages } from "../define-messages.ts";

/** Text of the project list; the projects themselves are in `data/projects.ts`. */
export const projectsPage = defineMessages({
  en: {
    title: "Projects | Yicheng Xu",
    description: "Open-source research software and mechanical design projects by Yicheng Xu.",
    heading: "Projects",
    lead: "Research software and mechanical designs built to make technical work easier to inspect, reproduce, and reuse.",
    technologies: (project: string) => `${project} technologies`,
    view: "View project",
    viseDrawing: "Drawing of a snowboard vise with hexagonal cut-outs",
  },
  zh: {
    title: "项目 | Yicheng Xu",
    description: "Yicheng Xu 的开源科研软件与机械设计项目。",
    heading: "项目",
    lead: "科研软件与机械设计，旨在让技术工作更易于检查、复现和重用。",
    technologies: (project) => `${project} 所用技术`,
    view: "查看项目",
    viseDrawing: "带六边形镂空的单板滑雪板台钳图",
  },
});
