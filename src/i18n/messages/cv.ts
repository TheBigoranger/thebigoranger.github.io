import { defineMessages } from "../define-messages.ts";

export const cv = defineMessages({
  en: {
    title: "Curriculum Vitae",
    education: "Education",
    experiences: "Experiences",
    publications: "Publications",
    presentations: "Presentations & Conferences",
    skills: "Skills",
    // The text before a major and a company, with the space that English needs.
    major: "in ",
    company: "at ",
    link: "Link",
  },
  zh: {
    title: "个人简历",
    education: "教育经历",
    experiences: "工作与研究经历",
    publications: "论文发表",
    presentations: "学术报告与会议",
    skills: "专业技能",
    major: "专业：",
    company: "单位：",
    link: "链接",
  },
});
