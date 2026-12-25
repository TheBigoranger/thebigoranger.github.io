import { defineMessages } from "../define-messages.ts";

export const cv = defineMessages({
  en: {
    title: "Curriculum Vitae",
    sectionsLabel: "CV sections",
    education: "Education",
    experiences: "Experiences",
    publications: "Publications",
    presentations: "Presentations & Conferences",
    skills: "Skills",
    major: (major: string) => `in ${major}`,
    company: (company: string) => `at ${company}`,
    link: "Link",
  },
  zh: {
    title: "个人简历",
    sectionsLabel: "简历目录",
    education: "教育经历",
    experiences: "工作与研究经历",
    publications: "论文发表",
    presentations: "学术报告与会议",
    skills: "专业技能",
    major: (major) => `专业：${major}`,
    company: (company) => `单位：${company}`,
    link: "链接",
  },
});
