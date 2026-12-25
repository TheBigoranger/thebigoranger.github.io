import { defineMessages } from "../define-messages.ts";

export const home = defineMessages({
  en: {
    role: (title: string, institute: string) => `${title} at ${institute}`,
    formationLink: "Change the limits and see the model",
    researchAreas: "Research areas",
    researchAreasLead: "Open an area to see the papers that mention it and the sentence that does.",
    vise: {
      drawing: "Drawing of a snowboard vise: a flat plate with hexagonal cut-outs and two clamping slots",
      caption: (size: string) => `Snowboard vise, ${size}`,
    },
    frontPlate: {
      drawing: "Drawing of a plate with thirteen rectangular pockets and openings",
      caption: (size: string) => `Front plate for the board game Terraforming Mars, ${size}`,
    },
    basePlate: {
      drawing: "Drawing of a honeycomb plate with dovetail teeth along one edge",
      caption: (size: string) => `TM_BasePlate_half, ${size}`,
    },
    scale: "50 mm. Both plates are drawn at this scale, from their STL files.",
    recentPublications: "Recent publications",
    allPublications: (count: number) => `All ${count} publications`,
    experience: "Experience",
    fullCv: "Full CV",
    allPosts: "All posts",
  },
  zh: {
    role: (title, institute) => `${institute} ${title}`,
    formationLink: "调整约束并查看模型",
    researchAreas: "研究方向",
    researchAreasLead: "展开任一方向，查看提及该方向的论文及相应原句。",
    vise: {
      drawing: "单板滑雪板台钳图：带六边形镂空和两道夹持槽的平板",
      caption: (size) => `单板滑雪板台钳，${size}`,
    },
    frontPlate: {
      drawing: "带十三个矩形凹槽和开口的面板图",
      caption: (size) => `桌游《殖民火星》（Terraforming Mars）的前面板，${size}`,
    },
    basePlate: {
      drawing: "一侧边缘带燕尾齿的蜂窝板图",
      caption: (size) => `TM_BasePlate_half，${size}`,
    },
    scale: "50 mm。两块板均根据各自的 STL 文件按此比例绘制。",
    recentPublications: "近期论文",
    allPublications: (count) => `全部 ${count} 篇论文`,
    experience: "经历",
    fullCv: "完整简历",
    allPosts: "全部文章",
  },
});

/** The role only joins its arguments, and the caption starts with a file name. */
export const untranslated = ["role", "basePlate.caption"] as const;
