import {
  education,
  experiences,
  presentations,
  selfDescription,
  skills,
} from "../../data/cv_plain.ts";
import type { Presentation } from "../../types/cv.ts";
import { splitSkills } from "../../lib/cv-entries.ts";
import type { Locale } from "../locales.ts";
import { chineseText } from "./chinese-text.ts";

type Experience = (typeof experiences)[number];
type Education = (typeof education)[number];

const english = {
  selfDescription,
  experiences,
  education,
  presentations: presentations as Presentation[],
  skills,
};

/** Keyed by the full English text, so a change in `cv_plain.ts` asks for a new translation. */
const introductions = {
  "Systems Engineer at Applied Materials with a Ph.D. from UC Irvine, advised by Professor Faryar Jabbari. My background is in mechanical engineering, control theory, and optimization, with research on multi-agent systems, anti-windup and event-triggered control, linear parameter-varying systems, and control barrier functions.":
    "应用材料公司（Applied Materials）系统工程师，博士毕业于加州大学尔湾分校，导师为 Faryar Jabbari 教授。专业背景为机械工程、控制理论与优化，研究涉及多智能体系统、抗饱和控制与事件触发控制、线性变参数系统以及控制障碍函数。",
};

/** Same markup as the links in `cv_plain.ts`. */
const link = (text: string, url: string) =>
  `<a href="${url}" class="underline text-blue-600" target="_blank" rel="noopener noreferrer">${text}</a>`;

const organizations = {
  "Applied Materials": "应用材料公司（Applied Materials）",
  "Hacker Fab at UC Irvine": "加州大学尔湾分校 Hacker Fab",
  "University of California, Irvine": "加州大学尔湾分校",
  "UCI Engineering Design in Industry Program":
    "加州大学尔湾分校 Engineering Design in Industry 项目",
  PricewaterhouseCoopers: "普华永道",
  "Southeast University": "东南大学",
};

const locations = {
  "": "",
  "CA, USA": "美国加利福尼亚州",
  "Irvine, CA, USA": "美国加利福尼亚州尔湾",
  "San Diego, CA, USA": "美国加利福尼亚州圣迭戈",
  "Santa Clara, CA, USA": "美国加利福尼亚州圣克拉拉",
  "New Orleans, LA, USA": "美国路易斯安那州新奥尔良",
  "Toronto, ON, Canada": "加拿大安大略省多伦多",
  "Cancun, Mexico": "墨西哥坎昆",
  "Milano, Italy": "意大利米兰",
  "Haikou, China": "中国海口",
  "Nanjing, China": "中国南京",
  "Shanghai, China": "中国上海",
};

/** Keyed by `experienceKey`. */
const experienceTexts = {
  "Applied Materials | Dec 2026 - Present": {
    title: "系统工程师 III",
    description: "负责半导体设备子系统的设计、集成与验证，涵盖硬件、算法和软件",
  },
  "Hacker Fab at UC Irvine | Sep 2024 - Dec 2026": {
    title: "学生负责人（研究生）",
    description: `带领 ${link("Irvine Hacker Fab", "https://irvinehackerfab.github.io/hfab-website/")} 的跨学科学生团队；Irvine Hacker Fab 是 ${link("Hacker Fab", "https://docs.hackerfab.org/home")} 网络的成员`,
  },
  "University of California, Irvine | Jan 2022 - Dec 2026": {
    title: "研究生研究助理",
    description: `跟随 Faryar Jabbari 教授研究受约束多智能体系统的控制与优化，工作包括开发 MATLAB 工具箱 ${link("GriD-LMIA", "https://github.com/TheBigoranger/GriD-LMIA")}`,
  },
  "University of California, Irvine | Sep 2021 - Dec 2026": {
    title: "助教",
    description: "秋季学期担任 Faryar Jabbari 教授“MAE 80：动力学”课程助教",
  },
  "UCI Engineering Design in Industry Program | Jan 2020 - Mar 2020": {
    title: "机械工程师",
    description: `主导开发一款个人卫生设备，详见 ${link("EDI Whoopy Wipes", "https://projects.eng.uci.edu/projects/2021-2022/edi-whoopy-wipes")}，该设备后来通过 ${link("WhoopyWipes.com", "https://whoopywipes.com/")} 实现商业化`,
  },
  "UCI Engineering Design in Industry Program | Sep 2019 - Dec 2019": {
    title: "机械工程师",
    description: "开发一款用于血管可视化的免手持、无创临床设备",
  },
  "PricewaterhouseCoopers | Sep 2017 - Dec 2017": {
    title: "战略咨询实习生",
    description: "为一家电气与电子产品制造商提供战略咨询",
  },
};

/** Keyed by the full English bullet. One that repeats the description takes the text of the description. */
const experienceDetails = {
  "Led the student team that built a lithography stepper, a spin coater, and a tube furnace":
    "带领学生团队搭建步进式光刻机、匀胶机和管式炉",
  "Patterned 8-micron features on silicon; managed UROP and Calit2 IRT funding":
    "在硅片上制作出 8 微米的图形；管理 UROP 与 Calit2 IRT 经费",
  "Developed distributed output-feedback control for constrained multi-agent systems":
    "针对受约束多智能体系统，提出分布式输出反馈控制方法",
  "Built GriD-LMIA, an open-source MATLAB toolbox for parameter-dependent LMIs":
    "开发 GriD-LMIA，一个面向参数依赖线性矩阵不等式（LMI）的开源 MATLAB 工具箱",
  "Co-developed Matrix Control Barrier Functions with Caltech, tested on hardware":
    "与加州理工学院合作提出矩阵控制障碍函数，并在硬件上完成测试",
  "Supported and graded students in MAE 80: Dynamics with Professor Faryar Jabbari":
    "协助 Faryar Jabbari 教授的“MAE 80：动力学”课程，负责学生辅导与评分",
  "Led development of a hot, damp, sanitized towelette device, later commercialized (WhoopyWipes.com)":
    "主导开发一款提供温热、湿润且经过消毒的擦巾的设备，后来实现商业化（WhoopyWipes.com）",
  "Identified market opportunities for an electrical and electronics manufacturer":
    "为一家电气与电子产品制造商发掘市场机会",
};

/** Keyed by one skill of an experience. */
const experienceSkills = {
  "3D printing": "3D 打印",
  Arduino: "Arduino",
  Communication: "沟通",
  Control: "控制",
  MATLAB: "MATLAB",
  Mentoring: "学生指导",
  Optimization: "优化",
  PCB: "PCB",
  Photolithography: "光刻",
  "Signal processing": "信号处理",
  SolidWorks: "SolidWorks",
  "Strategy consulting": "战略咨询",
  Teaching: "教学",
};

/** Keyed by `degree | time`. */
const educationTexts = {
  "Doctor of Philosophy | Sep 2021 - Dec 2026": {
    degree: "哲学博士",
    major: "机械与航空航天工程",
    description:
      "导师：Faryar Jabbari。学位论文：<span lang=\"en\">Scalable Analysis, Synthesis, and Optimization of Constrained Multi-Agent Systems</span>",
  },
  "Master of Science | Sep 2020 - Jun 2021": {
    degree: "理学硕士",
    major: "机械与航空航天工程",
    description: "",
  },
  "Bachelor of Engineering | Aug 2016 - Jun 2020": {
    degree: "工学学士",
    major: "自动化",
    description: "大四赴加州大学尔湾分校交流",
  },
};

const presentationLinkTexts = {
  Program: "会议日程",
  "Presented Paper": "会议论文",
};

/** Keyed by the English title of the talk. No talk has a description yet. */
const presentationDescriptions: Record<string, string> = {};

/** Keyed by the English title. */
const skillTexts = {
  "Control Theory": {
    title: "控制理论",
    description:
      "鲁棒控制（$H_{\\infty}$、$\\ell_2$ 增益、增益调度）、多智能体系统、抗饱和、事件触发控制、控制障碍函数、非线性控制、MPC、LQR、PID、系统辨识（伯德图）",
  },
  Optimization: {
    title: "优化",
    description: "凸规划与半定规划、ADMM、增广拉格朗日法、内点法、牛顿法",
  },
  "Programming Languages": {
    title: "编程语言",
    description: "MATLAB、Python、C/C++、Shell、LaTeX、HTML",
  },
  "Mechanical Engineering": {
    title: "机械工程",
    description: "CAD（SolidWorks）、3D 打印、光刻、机理建模、拉格朗日力学",
  },
  "Electrical Engineering": {
    title: "电气工程",
    description:
      "微控制器（Arduino、STM32、Raspberry Pi）、PCB 设计（Altium Designer、EasyEDA、KiCad）、示波器、焊接、电路与信号、DSP、交直流电力系统",
  },
};

export function experienceKey({ company, time }: Pick<Experience, "company" | "time">): string {
  return `${company} | ${time}`;
}

export function localizeExperience(experience: Experience): Experience {
  const texts = chineseText(experienceTexts, experienceKey(experience));
  return {
    ...experience,
    ...texts,
    details: experience.details.map((detail) =>
      detail === experience.description ? texts.description : chineseText(experienceDetails, detail),
    ),
    skills: splitSkills(experience.skills).map((skill) => chineseText(experienceSkills, skill)).join(", "),
    company: chineseText(organizations, experience.company),
    location: chineseText(locations, experience.location),
  };
}

function localizeEducation(item: Education): Education {
  return {
    ...item,
    ...chineseText(educationTexts, `${item.degree} | ${item.time}`),
    school: chineseText(organizations, item.school),
    location: chineseText(locations, item.location),
  };
}

export function localizeSelfDescription({ text }: typeof selfDescription): typeof selfDescription {
  return { text: chineseText(introductions, text) };
}

export function localizePresentation(item: Presentation): Presentation {
  const { title, location, linkText, description } = item;
  return {
    ...item,
    ...(location && { location: chineseText(locations, location) }),
    ...(linkText && { linkText: chineseText(presentationLinkTexts, linkText) }),
    ...(description && { description: chineseText(presentationDescriptions, title) }),
  };
}

/**
 * The CV text shown on the site. `time` stays in English because pages sort by
 * it; format it with `formatPeriod`. Fields that only the CV export uses
 * (`tag` of an experience, `gpa` of a degree) stay as they are too.
 */
export function getCv(locale: Locale): typeof english {
  if (locale === "en") return english;
  return {
    selfDescription: localizeSelfDescription(selfDescription),
    experiences: experiences.map(localizeExperience),
    education: education.map(localizeEducation),
    presentations: presentations.map(localizePresentation),
    skills: skills.map((skill) => chineseText(skillTexts, skill.title)),
  };
}
