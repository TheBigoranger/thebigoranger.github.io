import { defineMessages } from "../define-messages.ts";

/**
 * Text of the formation simulation. `$...$` is LaTeX, and "h(x)" in a label
 * marks where the component sets that symbol.
 */
export const formation = defineMessages({
  en: {
    stage: "Simulation: six agents follow a leader around a round obstacle that none of them can enter.",
    agentHandle: (number: number, total: number) => `Agent ${number} of ${total}. Move it with the arrow keys.`,
    leaderHandle: "Leader. Move it with the arrow keys.",
    invite: "Drag the leader or any agent.",
    reset: "Reset",
    /** Text that the browser script sets while the simulation runs. */
    live: {
      pause: "Pause",
      run: "Run",
      over1000: "over 1000",
    },
    legend: {
      leader: "Leader",
      agent: "Agent",
      filtered: "Steered by the barrier",
      saturated: "At the speed limit",
    },
    speedLimit: { label: "Speed limit", unit: "units/s" },
    barrierRate: { label: "Barrier rate", unit: "per s" },
    radioRange: { label: "Radio range", unit: "units" },
    saturatedOf: (total: number) => `of ${total}`,
    saturatedAgents: "agents at the limit",
    smallestNow: "smallest h(x) now",
    laplacian: "Laplacian",
    split: ", split",
    plot: {
      title: (seconds: number) => `Barrier value h(x) of each agent, last ${seconds} s`,
      lowest: "Lowest",
      description: "The barrier value of every agent stays at or above zero.",
      unsafe: "inside the obstacle",
    },
    model: {
      title: "The model behind this picture",
      command:
        "Each agent is a planar single integrator with a bounded input. With formation offsets $d_i$, leader position $x_0$ and $z_i = x_i - d_i$, the nominal command is",
      withinRange: "within range",
      otherwise: "else",
      filter:
        "Two agents hear the leader. The leader is a reference point, so it may cross the obstacle. The applied command is the closest admissible one, solved exactly:",
      guarantee:
        "$u=0$ is always admissible when $h\\ge0$, so the speed limit and the barrier never conflict. The input is held for $\\Delta=1/60$ s, which gives",
      notes: (radius: number, rate: number) =>
        `The ratio uses the Laplacian of the weights $w_{ij}$ between the six agents, recomputed as they move. It is infinite when the network splits, because $\\lambda_2=0$. An agent you hold follows your pointer and stops at the obstacle edge. Agents are points, drawn larger than they are, and do not avoid one another here. Constants: $R=${radius}$, $k=1.5$, $g_1=g_4=3$, sampled at ${rate} Hz. This is a teaching example, not a result from the papers.`,
    },
  },
  zh: {
    stage: "仿真：六个智能体跟随一个领导者运动，途中绕开一个它们都无法进入的圆形障碍物。",
    agentHandle: (number, total) => `智能体 ${number}（共 ${total} 个）。可用方向键移动。`,
    leaderHandle: "领导者。可用方向键移动。",
    invite: "拖动领导者或任意一个智能体。",
    reset: "重置",
    live: {
      pause: "暂停",
      run: "运行",
      over1000: "超过 1000",
    },
    legend: {
      leader: "领导者",
      agent: "智能体",
      filtered: "指令受障碍函数修正",
      saturated: "达到速度上限",
    },
    speedLimit: { label: "速度上限", unit: "单位/秒" },
    barrierRate: { label: "障碍函数速率", unit: "/秒" },
    radioRange: { label: "通信半径", unit: "单位" },
    saturatedOf: (total) => `/ ${total} 个`,
    saturatedAgents: "智能体达到速度上限",
    smallestNow: "当前最小的 h(x)",
    laplacian: "拉普拉斯矩阵",
    split: "，网络已分裂",
    plot: {
      title: (seconds) => `最近 ${seconds} 秒各智能体的障碍函数值 h(x)`,
      lowest: "最低值",
      description: "每个智能体的障碍函数值始终不小于零。",
      unsafe: "障碍物内部",
    },
    model: {
      title: "仿真背后的模型",
      command:
        "每个智能体都是输入有界的平面单积分器。记编队偏移量为 $d_i$，领导者位置为 $x_0$，并令 $z_i = x_i - d_i$，则标称指令为",
      withinRange: "范围内",
      otherwise: "否则",
      filter:
        "有两个智能体能够接收领导者的信息。领导者只是一个参考点，因此可以穿过障碍物。实际施加的指令是与标称指令距离最近的容许指令，由下式精确求解：",
      guarantee:
        "当 $h\\ge0$ 时，$u=0$ 始终是容许指令，因此速度上限与障碍函数约束不会冲突。输入在 $\\Delta=1/60$ 秒内保持不变，于是",
      notes: (radius, rate) =>
        `上述比值取自六个智能体之间以 $w_{ij}$ 为权重的拉普拉斯矩阵，并随智能体的运动重新计算。网络分裂时 $\\lambda_2=0$，比值为无穷大。按住的智能体会跟随指针移动，并停在障碍物边缘。智能体均视为质点，图中的尺寸经过放大；此处不考虑智能体之间的避碰。常数取 $R=${radius}$，$k=1.5$，$g_1=g_4=3$，采样频率为 ${rate} Hz。这是一个教学示例，并非论文中的结果。`,
    },
  },
});
