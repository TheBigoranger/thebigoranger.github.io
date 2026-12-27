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
    use: {
      heading: "Using the simulation",
      scenario: "The simulation starts with the scenario of the paper. UAV 1, the diamond, flies out along a diagonal and back every 10\u00a0s. UAVs 2 to 5 have fixed targets, drawn as small circles. UAV 1 has priority, so the filter may change every velocity except its own. UAV 5 moves out of the way, comes back near its target to relay between UAV 1 and UAVs 2 to 4, and moves aside again when UAV 1 returns. UAVs 2 to 4 leave their targets to stay connected. A UAV is drawn hollow while the filter changes its velocity noticeably.",
      withoutFilter: "If you turn the safety filter off, the scenario starts again without it. The network splits after 1.5\u00a0s and stays split until UAV 1 comes back, and the centers of UAVs 1 and 5 come within about 7\u00a0cm of each other. With the filter they stay at least 50\u00a0cm apart.",
      targets: "You can also move the target of any UAV. That UAV gets the priority and flies to the target. If it is not UAV 1, the target of UAV 1 stops where it is. Reset brings back the scenario of the paper.",
    },
    filter: {
      heading: "The safety filter",
      model: "Each UAV is a planar single integrator, $\\dot x_i = u_i$. UAVs $i$ and $j$ are linked while their distance is below $R = 1.3$\u00a0m, and the weight $A_{ij}(x)$ of the link falls to zero at that range. With the graph Laplacian $L = D - A$, the network is connected if and only if the second smallest eigenvalue $\\lambda_2(L)$ is positive. The barrier function is the matrix",
      equivalence: "with $\\varepsilon = 0.1$. Then $H(x) \\succeq 0$ if and only if $\\lambda_2(L(x)) \\ge \\varepsilon$.",
      program: "The nominal velocities $u_{i,\\mathrm d}$ steer the UAVs to their targets. The filter returns the closest velocities that satisfy the barrier conditions:",
      constraints: "The first constraint keeps the network connected. The second keeps the UAVs apart, with $h_{ij}(x) = \\|x_i - x_j\\|^2 - 4r^2$ and $r = 0.25$\u00a0m. The third gives UAV 1 the priority. In the simulation, the priority passes to the UAV that you move. The gains are $\\alpha_1 = 3$ and $\\alpha_2 = 2$. The matrix inequality is affine in $u$, so the problem is a semidefinite program (CBF-SDP).",
    },
    matrix: {
      heading: "Why the barrier is a matrix",
      scalar: "The scalar $\\lambda_2(L(x)) - \\varepsilon$ describes the same safe set. However, where $\\lambda_2 = \\lambda_3$ this eigenvalue is in general not differentiable. A scalar barrier condition on it is then discontinuous, and the control can chatter. The paper shows this chatter in the scenario above. In the chart, $\\lambda_2$ and $\\lambda_3$ are equal at the start and almost equal for more than a second when UAV 1 turns back.",
      matrix: "The matrix condition contains the derivative of $H$ but no derivative of an eigenvalue. The paper proves that a filter with only this constraint is continuous if, at every safe state, some velocity satisfies the condition strictly. Because $H(x)\\mathbf 1 = 0$, strictly here means on the orthogonal complement of $\\mathbf 1$.",
    },
    browser: {
      heading: "In the browser",
      solver: "The scenario and the constants are those of the paper and its Python code. A log-barrier solver, written in TypeScript for this page, solves the program at every step. On 14 test states its velocities agree with those of the solver Clarabel to $10^{-4}$ m/s. Four details of the implementation:",
      details: [
        "The link weight is $A_{ij} = \\exp\\big((1 - \\|x_i - x_j\\|^2/R^2)^2\\big) - 1$ within range, as in the Python code. It is continuously differentiable, also at the range $R$, where it reaches zero.",
        "$H(x)\\mathbf 1 = 0$ for every $x$, so along $\\mathbf 1$ the matrix condition reads $0 \\ge 0$. The page imposes it on the orthogonal complement of $\\mathbf 1$, as a $4 \\times 4$ inequality.",
        "Nominal speeds are limited to 1.5\u00a0m/s. The scenario of the paper stays below this limit, so it only affects targets that you set.",
        "Each velocity is held for 1/60\u00a0s, but the barrier conditions are for continuous time. $\\lambda_2$ can therefore fall slightly below $\\varepsilon$. A slack variable with a large penalty keeps the program solvable in that case.",
      ],
    },
    paper: {
      heading: "Experiment and paper",
      experiment: "The scenario was also flown with five Crazyflie 2.1+ UAVs. An OptiTrack system measured their positions at 240\u00a0Hz, and one computer ran the filter for all five. Clarabel solved each program in about 1 to 2\u00a0ms.",
      authors: "The paper is joint work with Pio Ong, Ryan M. Bena, Faryar Jabbari, and Aaron D. Ames. It appeared in IEEE Transactions on Automatic Control, volume 71, issue 11, 2026.",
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
    use: {
      heading: "如何使用仿真",
      scenario: "仿真从论文中的场景开始。菱形的 1 号无人机沿对角线飞出再返回，周期为 10 秒；2 至 5 号的目标点固定，用小圆圈标出。1 号有优先权，滤波器可以修改其他无人机的速度，但不改它的速度。5 号先给 1 号让路，随后回到自己的目标点附近，在 1 号与 2 至 4 号之间充当中继；1 号返回时，5 号再次让开。2 至 4 号则离开各自的目标点以保持连通。滤波器明显修改某架无人机的速度时，它显示为空心。",
      withoutFilter: "关闭安全滤波器后，同一场景会重新开始。1.5 秒后网络断开，直到 1 号飞回才重新连通；1 号与 5 号的中心距离最小只有约 7 厘米。滤波器开启时，两者至少相距 50 厘米。",
      targets: "你也可以移动任意一架无人机的目标点。这架无人机随即获得优先权并飞向目标点。如果移动的不是 1 号，1 号的目标点就停在当时的位置。点“重置”可回到论文中的场景。",
    },
    filter: {
      heading: "安全滤波器",
      model: "每架无人机都是平面上的单积分器 $\\dot x_i = u_i$。无人机 $i$ 与 $j$ 的距离小于 $R = 1.3$ 米时，两者之间有链路，其权重 $A_{ij}(x)$ 在该距离处降为零。记图拉普拉斯矩阵为 $L = D - A$，网络连通当且仅当它的第二小特征值 $\\lambda_2(L)$ 为正。障碍函数取为矩阵",
      equivalence: "其中 $\\varepsilon = 0.1$。于是 $H(x) \\succeq 0$ 当且仅当 $\\lambda_2(L(x)) \\ge \\varepsilon$。",
      program: "标称速度 $u_{i,\\mathrm d}$ 引导各无人机飞向目标点。滤波器在满足障碍条件的速度中，取离标称速度最近的一组：",
      constraints: "第一个约束对应连通性。第二个约束对应避碰，其中 $h_{ij}(x) = \\|x_i - x_j\\|^2 - 4r^2$，$r = 0.25$ 米。第三个约束给 1 号无人机优先权；在仿真中，你移动哪一架，哪一架就取代 1 号。增益为 $\\alpha_1 = 3$ 和 $\\alpha_2 = 2$。矩阵不等式关于 $u$ 是仿射的，因此这是一个半定规划（CBF-SDP）。",
    },
    matrix: {
      heading: "为什么用矩阵作障碍函数",
      scalar: "标量 $\\lambda_2(L(x)) - \\varepsilon$ 描述的是同一个安全集，但在 $\\lambda_2 = \\lambda_3$ 处，这个特征值一般不可微。对它施加的标量障碍条件因此不连续，控制量可能抖振。论文在上述场景中给出了这种抖振的例子。在曲线图中，$\\lambda_2$ 与 $\\lambda_3$ 起初相等；1 号无人机开始折返时，两者又有一秒多几乎重合。",
      matrix: "矩阵条件只含 $H$ 的导数，不含特征值的导数。论文证明：若在每个安全状态都存在严格满足该条件的速度，则只含这一约束的滤波器是连续的。由于 $H(x)\\mathbf 1 = 0$，这里的“严格”是指在 $\\mathbf 1$ 的正交补上严格成立。",
    },
    browser: {
      heading: "浏览器中的实现",
      solver: "场景和常数与论文及其 Python 代码一致。每一步都用为本页编写的对数障碍法求解器（TypeScript）求解这个半定规划。在 14 个测试状态上，它与求解器 Clarabel 给出的速度相差不超过 $10^{-4}$ 米/秒。实现中的四处细节：",
      details: [
        "通信范围内的链路权重为 $A_{ij} = \\exp\\big((1 - \\|x_i - x_j\\|^2/R^2)^2\\big) - 1$，与 Python 代码一致。它处处连续可微，在权重降为零的距离 $R$ 处也不例外。",
        "$H(x)\\mathbf 1 = 0$ 对任意 $x$ 成立，因此矩阵条件在 $\\mathbf 1$ 方向上就是 $0 \\ge 0$。本页只在 $\\mathbf 1$ 的正交补上施加该条件，得到一个 $4 \\times 4$ 的矩阵不等式。",
        "标称速度的大小不超过 1.5 米/秒。论文场景中的速度低于这一限制，所以它只影响你设定的目标点。",
        "每个速度指令保持 1/60 秒，而障碍条件是针对连续时间的，因此 $\\lambda_2$ 可能略低于 $\\varepsilon$。此时，带有大惩罚系数的松弛变量可保证半定规划仍然有解。",
      ],
    },
    paper: {
      heading: "实验与论文",
      experiment: "这一场景还用五架 Crazyflie 2.1+ 无人机做了飞行实验。OptiTrack 系统以 240 Hz 的频率测量位置，一台计算机为五架无人机统一运行滤波器。Clarabel 求解每个半定规划大约需要 1 至 2 毫秒。",
      authors: "论文与 Pio Ong、Ryan M. Bena、Faryar Jabbari 和 Aaron D. Ames 合作完成，发表于 IEEE Transactions on Automatic Control 2026 年第 71 卷第 11 期。",
    },
  },
});
