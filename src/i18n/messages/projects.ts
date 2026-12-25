import { defineMessages } from "../define-messages.ts";

/** Text of the project list; the projects themselves are in `data/projects.ts`. */
export const projectsPage = defineMessages({
  en: {
    title: "Projects",
    description: (name: string) => `Research software, mechanical design, and student hardware projects by ${name}.`,
    eyebrow: "Selected work",
    lead: "Research software and mechanical designs built to make technical work easier to inspect, reproduce, and reuse, and hardware built with student teams.",
    technologies: (project: string) => `${project} technologies`,
    view: "View project",
  },
  zh: {
    title: "项目",
    description: (name) => `${name}的科研软件、机械设计与学生团队硬件项目。`,
    eyebrow: "精选项目",
    lead: "科研软件与机械设计，旨在让技术工作更易于检查、复现和重用；以及与学生团队共同研制的硬件。",
    technologies: (project) => `${project} 所用技术`,
    view: "查看项目",
  },
});
