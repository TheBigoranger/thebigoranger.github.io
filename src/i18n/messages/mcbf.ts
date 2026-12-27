import { defineMessages } from "../define-messages.ts";

/** Text of the MCBF page and its simulation. `$...$` is KaTeX. */
export const mcbf = defineMessages({
  en: {
    demo: {
      stage: "Simulation: five UAVs seen from above. A line between two UAVs is a communication link, and its width is the strength of the link.",
      agentHandle: (number: number, total: number) => `UAV ${number} of ${total}. Move its target with the arrow keys.`,
      chart: "Chart: the second and third smallest eigenvalues of the graph Laplacian, λ₂ and λ₃, over the last 10 seconds, with the limit ε = 0.1.",
      chartStart: (seconds: number) => `${seconds} s ago`,
      chartEnd: "now",
      connected: "Connected",
      split: "Network split",
      filter: "Safety filter",
      invite: "Drag a UAV, or press anywhere to send the nearest one there. It then has priority.",
      pause: "Pause",
      run: "Run",
      reset: "Reset",
    },
    text: {
      intro: "Try switching the safety filter off. The network splits after 1.5\u00a0s, and the centers of UAVs 1 and 5 come within about 7\u00a0cm. With the filter on, UAV 1 still flies its own path, and the other four have to get out of its way and keep up with it. The diamond is the UAV with priority, the small circles are targets, and a UAV turns hollow while the filter is changing its velocity.",
      eigenvalue: "The work started from keeping a multi-robot network connected. Two UAVs are linked when they are less than 1.3\u00a0m apart, and the link gets weaker with distance until it vanishes at that range. The network is connected if and only if the second smallest eigenvalue of its graph Laplacian, $\\lambda_2(L)$, is positive, so $\\lambda_2 - \\varepsilon$ is the obvious barrier function to try. The trouble starts where $\\lambda_2 = \\lambda_3$. There $\\lambda_2$ is in general not differentiable, the barrier condition is discontinuous, and the control can chatter. The paper has a plot of this chatter in the same scenario. You can see the cause in the chart: when UAV 1 turns back, the two eigenvalues stay almost on top of each other for more than a second.",
      matrix: "So we use the whole matrix as the barrier function:",
      equivalence: "$H(x) \\succeq 0$ is equivalent to $\\lambda_2(L(x)) \\ge \\varepsilon$, so the safe set is the same. The simulation uses $\\varepsilon = 0.1$. What we differentiate is now $H$ instead of an eigenvalue, and the filter is a semidefinite program:",
      program: "The nominal velocity $u_{i,\\mathrm d}$ steers each UAV to its target, and $h_{ij}(x) = \\|x_i - x_j\\|^2 - 4r^2$ with $r = 0.25$\u00a0m keeps them from colliding. The last constraint stops the filter from touching UAV 1, or whichever one you drag. The paper gives conditions under which the filter is continuous when the matrix constraint is the only one. It also treats indefinite matrix inequalities and OR combinations of constraints.",
      solver: "This page solves the program 60 times per second with a small log-barrier solver in TypeScript. The velocities are held between solves, so $\\lambda_2$ can dip slightly below $\\varepsilon$. For the experiment we flew the same scenario with five Crazyflies, and Clarabel took 1 to 2\u00a0ms per solve on an offboard PC.",
      authors: "Joint work with Pio Ong, Ryan M. Bena, Faryar Jabbari, and Aaron D. Ames, published in IEEE Transactions on Automatic Control in 2026.",
    },
  },
  zh: {
    demo: {
      stage: "仿真：俯视五架无人机。两架无人机之间的连线表示通信链路，线越粗，链路越强。",
      agentHandle: (number, total) => `无人机 ${number}（共 ${total} 架）。可用方向键移动它的目标点。`,
      chart: "曲线图：最近 10 秒内图拉普拉斯矩阵的第二、第三小特征值 λ₂ 和 λ₃，以及下限 ε = 0.1。",
      chartStart: (seconds) => `${seconds} 秒前`,
      chartEnd: "现在",
      connected: "网络连通",
      split: "网络断开",
      filter: "安全滤波器",
      invite: "拖动一架无人机，或点按任意位置，让最近的一架飞过去。被移动的无人机获得优先权。",
      pause: "暂停",
      run: "运行",
      reset: "重置",
    },
    text: {
      intro: "先把安全滤波器关掉试试：1.5 秒后网络就断了，1 号和 5 号的中心最近时只隔约 7 厘米。打开滤波器，1 号照样飞自己的路线，另外四架得给它让路，还得跟上它。菱形是有优先权的那一架，小圆圈是目标点，无人机变成空心，说明滤波器正在改它的速度。",
      eigenvalue: "这项工作是从多机器人网络的连通性保持做起的。两架无人机相距不到 1.3 米时有链路，离得越远链路越弱，到 1.3 米处消失。网络连通当且仅当图拉普拉斯矩阵的第二小特征值 $\\lambda_2(L)$ 为正，所以很容易想到直接拿 $\\lambda_2 - \\varepsilon$ 作障碍函数。麻烦出在 $\\lambda_2 = \\lambda_3$ 的地方：$\\lambda_2$ 在那里一般不可微，障碍条件不连续，控制量就可能抖振。论文里有一张图，画的就是这个场景下的抖振。原因从曲线上也看得出来：1 号折返时，两个特征值有一秒多几乎贴在一起。",
      matrix: "所以我们直接拿整个矩阵作障碍函数：",
      equivalence: "$H(x) \\succeq 0$ 等价于 $\\lambda_2(L(x)) \\ge \\varepsilon$，安全集没有变。仿真里取 $\\varepsilon = 0.1$。现在要求导的是 $H$，不再是特征值，滤波器就是一个半定规划：",
      program: "标称速度 $u_{i,\\mathrm d}$ 让每架无人机飞向自己的目标点，$h_{ij}(x) = \\|x_i - x_j\\|^2 - 4r^2$（$r = 0.25$ 米）用来防撞。最后一个约束不许滤波器动 1 号；你拖的是别的无人机，就换成那一架。只有矩阵约束时，滤波器在什么条件下连续，论文里有结果。论文还讨论了不定矩阵不等式，以及约束之间的“或”。",
      solver: "这个页面每秒解 60 次上面的规划，用的是一个 TypeScript 写的小型对数障碍法求解器。两次求解之间速度保持不变，所以 $\\lambda_2$ 有时会略低于 $\\varepsilon$。做实验时，我们用五架 Crazyflie 飞了同一个场景，Clarabel 在机外的电脑上求解，每次 1 到 2 毫秒。",
      authors: "论文与 Pio Ong、Ryan M. Bena、Faryar Jabbari 和 Aaron D. Ames 合作，2026 年发表于 IEEE Transactions on Automatic Control。",
    },
  },
});
