import { defineMessages } from "../define-messages.ts";

/** Text of the project list; the projects themselves are in `data/projects.ts`. */
export const projectsPage = defineMessages({
  en: {
    title: "Projects",
    description: (name: string) => `Open-source research software and mechanical design projects by ${name}.`,
    eyebrow: "Selected work",
    lead: "Research software and mechanical designs built to make technical work easier to inspect, reproduce, and reuse.",
    technologies: (project: string) => `${project} technologies`,
    view: "View project",
  },
  zh: {
    title: "项目",
    description: (name) => `${name}的开源科研软件与机械设计项目。`,
    eyebrow: "精选项目",
    lead: "科研软件与机械设计，旨在让技术工作更易于检查、复现和重用。",
    technologies: (project) => `${project} 所用技术`,
    view: "查看项目",
  },
});
