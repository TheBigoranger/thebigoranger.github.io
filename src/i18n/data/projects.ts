import { getProject, projects, type ProjectRecord } from "../../data/projects.ts";
import { localizePath, type Locale } from "../locales.ts";
import { chineseText } from "./chinese-text.ts";

/** Keyed by `slug`. */
const projectTexts = {
  "grid-lmia": {
    title: "GriD-LMIA",
    category: "开源科研软件",
    summary:
      "基于 MATLAB/YALMIP 的组装工具，用于在张量积盒形网格上为可微的参数依赖线性矩阵不等式（PD-LMI）构造有限证书（certificate）。",
    description:
      "GriD-LMIA 用单元局部的伯恩斯坦（Bernstein）基表示已知数据和连续的决策矩阵，构造变化率顶点处的导数，并将有限个充分条件导出到 YALMIP。",
    tags: ["MATLAB", "YALMIP", "PD-LMI", "伯恩斯坦多项式"],
  },
  "3d-models": {
    title: "3D 模型",
    category: "机械设计",
    summary: "实用 3D 打印项目的交互式预览与可下载源文件。",
    description:
      "在浏览器中查看受支持格式的网格模型、测量几何尺寸，并下载可打印的网格文件和现有的 SolidWorks 源文件。",
    tags: ["Three.js", "3D 打印", "SolidWorks"],
  },
};

const linkLabels = {
  Documentation: "文档",
  GitHub: "GitHub",
  Paper: "论文",
  Releases: "发布版本",
  "Open model browser": "打开模型浏览器",
};

export function localizeProject(project: ProjectRecord): ProjectRecord {
  return {
    ...project,
    ...chineseText(projectTexts, project.slug),
    href: localizePath(project.href, "zh"),
    links: project.links.map((link) => ({
      ...link,
      label: chineseText(linkLabels, link.label),
      href: localizePath(link.href, "zh"),
    })),
  };
}

export function getProjects(locale: Locale): ProjectRecord[] {
  return locale === "en" ? projects : projects.map(localizeProject);
}

export function getLocalizedProject(slug: ProjectRecord["slug"], locale: Locale): ProjectRecord {
  const project = getProject(slug);
  return locale === "en" ? project : localizeProject(project);
}
