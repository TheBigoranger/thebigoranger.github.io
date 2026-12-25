import { defineMessages } from "../define-messages.ts";

/** Text of the certificate figure, used by its static HTML and by its script. */
export const certificate = defineMessages({
  en: {
    levels: "Grid resolution",
    levelCount: (certified: number, total: number) => `${certified} of ${total}`,
    box: "Parameter box, one button per cell. Arrow keys move between cells.",
    range: (from: number, to: number) => `${from} to ${to}`,
    cell: (r1: string, r2: string, state: string) => `ρ1 ${r1}, ρ2 ${r2}: ${state}`,
    certified: "certified",
    inconclusive: "inconclusive",
    key: { certified: "Certified", inconclusive: "Inconclusive", contours: "Level curves of" },
    verdict: (certified: number, total: number) => `${certified} of ${total} cells certified`,
    caption: "Smallest eigenvalue of each coefficient on the cell",
    comma: ",",
    positive: "All nine are positive, so M(ρ) is positive definite on the whole cell.",
    undecided: (floor: string) =>
      `The smallest is not positive, so the test decides nothing about this cell. At sampled points the smallest eigenvalue of M(ρ) stays above ${floor}, so a finer grid is worth trying.`,
    example: {
      beforeBox: "Example: a second-order system whose stiffness and damping depend on two parameters, and one fixed matrix P. If the last line holds on the whole box",
      afterBox: ", the system is exponentially stable for every parameter trajectory in the box, however fast it moves.",
    },
  },
  zh: {
    levels: "网格分辨率",
    levelCount: (certified, total) => `${certified}/${total}`,
    box: "参数盒形域，每个单元对应一个按钮。用方向键在单元之间移动。",
    range: (from, to) => `${from} 至 ${to}`,
    cell: (r1, r2, state) => `ρ1 ${r1}，ρ2 ${r2}：${state}`,
    certified: "获得证书",
    inconclusive: "无法判定",
    key: { certified: "获得证书", inconclusive: "无法判定", contours: "等值线：" },
    verdict: (certified, total) => `${total} 个单元中有 ${certified} 个获得证书`,
    caption: "各系数矩阵的最小特征值，所选单元：",
    comma: "，",
    positive: "九个值均为正，因此 M(ρ) 在整个单元上正定。",
    undecided: (floor) =>
      `最小的值不为正，因此该检验对这个单元不作任何判定。在采样点上，M(ρ) 的最小特征值始终高于 ${floor}，因此值得尝试更细的网格。`,
    example: {
      beforeBox: "示例：考虑一个刚度和阻尼依赖于两个参数的二阶系统，以及一个固定的矩阵 P。如果最后一行的条件在整个盒形域",
      afterBox: " 上成立，那么对盒形域内的任意参数轨迹，无论参数变化多快，系统都是指数稳定的。",
    },
  },
});

/** Numbers and punctuation only. */
export const untranslated = ["levelCount", "cell", "comma"] as const;
