import { defineMessages } from "../define-messages.ts";

export const research = defineMessages({
  en: {
    title: "Research | Yicheng Xu",
    heading: "Research Statement",
    statement: [
      "The increasing availability of inexpensive sensors, processors, and actuators makes it possible to deploy large networks of simple agents, motivating my research on scalable and safety-aware control for multi-agent systems (MAS). Cheap agents enable practical large-scale deployment but also introduce real-world constraints such as actuator saturation, limited communication, nonlinear dynamics, and heterogeneous mission objectives. My work addresses these challenges by integrating anti-windup control for saturation handling, event-triggered mechanisms for communication efficiency, and linear parameter-varying (LPV) modeling to capture nonlinear behavior while preserving tractable optimization-based design.",
      "A central focus of my research is distributed optimization, which allows agents to cooperatively solve global tasks using only local interactions. In this context, I found that the finite condition number of the Laplacian matrix plays a critical role in determining convergence and coordination performance, motivating algorithms that explicitly account for or regulate network connectivity properties. When individual agents pursue their own objectives but must satisfy collective safety requirements—such as maintaining connectivity or avoiding collisions—I employ Control Barrier Functions (CBFs) to guarantee forward-invariant safety constraints. By combining distributed optimization, LPV modeling, anti-windup design, event-triggered communication, and CBF-based safety, my research aims to build a unified control framework that is robust, scalable, efficient, and suitable for real-world deployment in large-scale MAS.",
    ],
    areas: "Research Areas",
    formation: { title: "A formation you can disturb", lead: "Six agents with a speed limit follow a leader, and a barrier function keeps each of them out of the obstacle." },
    currentProjects: {
      title: "Current Projects",
      list: [
        {
          title: "System performance of Leader-following Heterogeneous Linear Parameter Varying Multi-Agent-System",
          description:
            "Leader-following control of LPV heterogeneous multi-agent systems focuses on coordinating agents whose dynamics vary across both time and operating conditions, while also differing from one another. By modeling each agent as a linear parameter-varying (LPV) system, this framework captures nonlinear behaviors and heterogeneity in a tractable way. The goal is to design distributed controllers that allow all agents—despite having distinct and parameter-varying dynamics—to track a designated leader’s trajectory using only local communication. This approach enables robust coordination under uncertainty, accommodates dynamically changing environments, and supports scalable formation control for large, diverse multi-agent networks.",
        },
        {
          title: "Regularity of the matrix control barrier function",
          description:
            "Matrix Control Barrier Functions (MCBFs) generalize traditional scalar CBFs by enforcing matrix-valued safety constraints, e.g., connectivity preservation or positive definiteness. It also include the application to realize the Boolean-OR framework, allowing multiple safety conditions to be satisfied in a disjunctive manner within a single matrix inequality. This structure dramatically enlarges the feasible region for safe control, giving systems greater flexibility when navigating complex environments or handling coupled constraints. However, this expanded feasible set also introduces significant regularity challenges: ensuring smoothness, continuity and Lipschitz continuity becomes more difficult when safety is encoded through matrix inequalities that represent multiple logical alternatives. Therefore, understanding and guaranteeing the regularity of MCBFs is crucial for maintaining well-posedness and enabling robust, optimization-based safety enforcement in high-dimensional or heterogeneous multi-agent systems.",
        },
      ],
    },
    impact: {
      title: "Research Impact",
      paragraphs: [
        "My research advances the foundations of multi-agent systems by bridging rigorous control theory with the practical realities of modern, low-cost autonomous platforms. By integrating anti-windup design, event-triggered control, LPV modeling, distributed optimization, and safety-critical barrier functions, I develop scalable frameworks that allow large groups of inexpensive agents to operate reliably despite limited actuation, communication constraints, nonlinear behaviors, and heterogeneous objectives. These contributions enable multi-agent networks to function more efficiently and robustly in applications such as autonomous robotics, environmental monitoring, distributed sensing, and intelligent infrastructure.",
        "Beyond theoretical development, my work provides actionable tools that improve the deployability and safety of real-world networked systems. Insights such as the importance of the Laplacian condition number in distributed optimization, or the use of barrier-function-based constraints for maintaining connectivity and collision avoidance, give practitioners principled methods for designing cooperative algorithms that are both high-performance and provably safe. Ultimately, my research contributes to a future where large-scale autonomous systems can be deployed with confidence—operating efficiently, adapting to uncertainty, and guaranteeing safety even when composed of simple individual agents.",
      ],
    },
  },
  zh: {
    title: "研究 | Yicheng Xu",
    heading: "研究陈述",
    statement: [
      "随着传感器、处理器和执行器的成本不断降低，部署由大量简单智能体组成的大规模网络已成为可能，这促使我研究兼顾可扩展性与安全性的多智能体系统（MAS）控制。低成本智能体使大规模部署切实可行，但也带来了实际约束，例如执行器饱和、通信受限、非线性动力学以及异构的任务目标。针对这些挑战，我的工作将三类方法结合起来：用抗饱和控制处理执行器饱和，用事件触发机制提高通信效率，并用线性变参数（LPV）建模刻画非线性行为，同时使基于优化的设计仍易于求解。",
      "分布式优化是我研究的一个核心方向，它使智能体仅凭局部交互即可协作完成全局任务。在这一问题中，我发现拉普拉斯矩阵的有限条件数对收敛性能与协调性能起着关键作用，由此可以设计显式考虑或调节网络连通特性的算法。当各智能体追求各自的目标，同时又必须满足整体安全要求（例如保持连通或避免碰撞）时，我采用控制障碍函数（CBF）保证安全约束的前向不变性。通过结合分布式优化、LPV 建模、抗饱和设计、事件触发通信与基于 CBF 的安全控制，我的研究旨在建立一个统一的控制框架，使其鲁棒、可扩展、高效，并适合大规模 MAS 的实际部署。",
    ],
    areas: "研究方向",
    formation: { title: "可以扰动的编队", lead: "六个速度受限的智能体跟随一个领导者，障碍函数使每个智能体都不会进入障碍物。" },
    currentProjects: {
      title: "当前项目",
      list: [
        {
          title: "异构线性变参数多智能体系统的领导者-跟随者控制性能",
          description:
            "异构 LPV 多智能体系统的领导者-跟随者控制，研究如何协调动力学随时间和工况变化且彼此各异的智能体。该框架将每个智能体建模为线性变参数（LPV）系统，以易于处理的方式刻画非线性行为与异构性。其目标是设计分布式控制器，使所有智能体在动力学互不相同且依赖于参数的情况下，仅利用局部通信即可跟踪指定领导者的轨迹。这一方法能够在不确定性下实现鲁棒协调，适应动态变化的环境，并支持大规模、多样化多智能体网络的可扩展编队控制。",
        },
        {
          title: "矩阵控制障碍函数的正则性",
          description:
            "矩阵控制障碍函数（MCBF）通过施加矩阵值安全约束（例如保持连通性或正定性），推广了传统的标量 CBF。它还可用于实现布尔“或”框架，在单个矩阵不等式中以析取方式满足多个安全条件。这种结构显著扩大了安全控制的可行域，使系统在穿越复杂环境或处理耦合约束时更加灵活。然而，可行集的扩大也带来了显著的正则性难题：当安全性由表示多个逻辑选项的矩阵不等式来描述时，光滑性、连续性和 Lipschitz 连续性更难保证。因此，理解并保证 MCBF 的正则性，对于在高维或异构多智能体系统中保持问题的适定性、实现鲁棒且基于优化的安全控制至关重要。",
        },
      ],
    },
    impact: {
      title: "研究影响",
      paragraphs: [
        "我的研究将严格的控制理论与现代低成本自主平台的实际条件联系起来，推进多智能体系统的基础研究。通过结合抗饱和设计、事件触发控制、LPV 建模、分布式优化与面向安全关键问题的障碍函数，我提出了可扩展的框架，使大量低成本智能体在执行能力有限、通信受限、行为非线性且目标异构的条件下仍能可靠运行。这些成果使多智能体网络在自主机器人、环境监测、分布式感知和智能基础设施等应用中更加高效、鲁棒。",
        "除理论研究外，我的工作还提供了切实可用的工具，以提高实际网络化系统的可部署性与安全性。例如，认识到拉普拉斯矩阵条件数在分布式优化中的重要性，或利用基于障碍函数的约束保持连通并避免碰撞，都为工程实践者设计兼具高性能与可证明安全性的协作算法提供了有理论依据的方法。最终，我希望自己的研究有助于实现这样的未来：人们可以放心地部署大规模自主系统，这些系统即使仅由简单的个体智能体组成，也能高效运行、适应不确定性并保证安全。",
      ],
    },
  },
});
