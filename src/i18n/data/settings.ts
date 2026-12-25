import { profile, seo } from "../../settings.ts";
import type { Locale } from "../locales.ts";
import { chineseText } from "./chinese-text.ts";

/** Keyed by `field` in `profile.research_areas`. */
const researchAreas = {
  MAS: {
    title: "多智能体系统",
    description:
      "研究在网络化环境中相互作用的智能体的协调、一致性与控制，重点关注可扩展性和分布式决策。",
  },
  "AW control": {
    title: "抗饱和控制",
    description: "防止反馈控制器出现积分饱和的设计方法，在执行器饱和时保证稳定性和良好性能。",
  },
  ETC: {
    title: "事件触发控制",
    description: "仅在必要时更新信号的控制策略，在保持系统稳定的同时减少通信与计算。",
  },
  "LPV system": {
    title: "线性变参数系统",
    description: "动态行为依赖于可测时变参数的模型，便于系统地设计增益调度控制或鲁棒控制。",
  },
  "Distributed optimization": {
    title: "分布式优化",
    description: "多个智能体仅凭局部信息和邻居通信协作求解全局优化问题的算法。",
  },
  CBF: {
    title: "控制障碍函数",
    description: "用于强制满足安全约束的形式化方法，通过基于约束的实时控制使系统轨迹始终位于预定的安全集内。",
  },
};

/** The owner's Chinese name. Author lists of papers keep `profile.fullName`. */
const fullName = "许义程";
const bothNames = `${fullName}（${profile.fullName}）`;

/** The keys below are the full English text, so a change in `src/settings.ts` asks for a new translation. */
const titles = { "Systems Engineer": "系统工程师" };
const institutes = { "Applied Materials": "应用材料公司" };

const seoTexts = {
  "Yicheng Xu | Systems Engineer in Control & Optimization":
    `${bothNames}| 控制与优化方向系统工程师`,
  "Research in multi-agent systems, dynamic output feedback, anti-windup control, event-trigger control, distributed optimization, linear parameter varying system and control barrier function.":
    `${bothNames}的个人网站。研究方向包括多智能体系统、动态输出反馈、抗饱和控制、事件触发控制、分布式优化、线性变参数系统和控制障碍函数。`,
};

export function localizeProfile(english: typeof profile): typeof profile {
  return {
    ...english,
    fullName,
    title: chineseText(titles, english.title),
    institute: chineseText(institutes, english.institute),
    research_areas: english.research_areas.map((area) => ({
      ...area,
      ...chineseText(researchAreas, area.field),
    })),
  };
}

export function localizeSeo(english: typeof seo): typeof seo {
  return {
    ...english,
    title: chineseText(seoTexts, english.title),
    description: chineseText(seoTexts, english.description),
  };
}

export function getProfile(locale: Locale): typeof profile {
  return locale === "en" ? profile : localizeProfile(profile);
}

export function getSeo(locale: Locale): typeof seo {
  return locale === "en" ? seo : localizeSeo(seo);
}
