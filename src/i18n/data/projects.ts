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
  mcbf: {
    title: "矩阵控制障碍函数（MCBF）",
    category: "安全控制",
    summary: "面向矩阵不等式约束的安全滤波器。页面上的实时仿真重现了论文中的算例：五架无人机在飞行中保持通信网络连通。",
    description: "滤波器在浏览器中每秒求解 60 次小型半定规划。论文还用五架 Crazyflie 无人机对同一场景做了飞行实验。",
    tags: ["控制障碍函数", "半定规划", "多智能体系统", "TypeScript"],
  },
  "hacker-fab": {
    title: "Irvine Hacker Fab",
    category: "半导体制造",
    summary: "加州大学尔湾分校的学生实验室，自制低成本、开源的芯片制造设备：步进光刻机、旋涂机和管式炉。",
    description: "Irvine Hacker Fab 是 Hacker Fab 网络在加州大学尔湾分校的分部，其步进光刻机已在硅片上制作出 5 微米的图形。",
    tags: ["光刻", "开源硬件", "筹款", "指导学生"],
  },
  robosub: {
    title: "RoboSub",
    category: "水下机器人",
    summary: "加州大学尔湾分校水下机器人团队（Underwater Robotics Project）为 2027 年 RoboSub 竞赛研制的自主水下航行器。",
    description: "机械、电气、控制和感知四个学生小组正在改造一台 BlueROV2，让它无需人工操控就能完成 RoboSub 任务。",
    tags: ["BlueROV2", "ROS 2", "ArduSub", "Gazebo"],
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
  Preprint: "预印本",
  "Python code": "Python 代码",
  "Experiment video": "实验视频",
  "Team website": "团队网站",
  "Hacker Fab documentation": "Hacker Fab 文档",
  "RoboSub competition": "RoboSub 竞赛",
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
