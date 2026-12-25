import { defineMessages } from "../define-messages.ts";

export const research = defineMessages({
  en: {
    title: "Research",
    heading: "Research Statement",
    statement: [
      "Sensors, processors, and actuators are now cheap enough to deploy large networks of simple agents, which motivates my research on scalable and safety-aware control for multi-agent systems (MAS). Cheap agents make large-scale deployment practical, but they come with real constraints: actuator saturation, limited communication, nonlinear dynamics, and heterogeneous mission objectives. I use anti-windup control to handle saturation, event-triggered mechanisms to save communication, and linear parameter-varying (LPV) models to capture nonlinear behavior while keeping optimization-based design tractable.",
      "A central part of my research is distributed optimization, in which agents solve global tasks together using only local interactions. I found that the finite condition number of the Laplacian matrix plays a key role in convergence and coordination performance, which motivates algorithms that explicitly account for or regulate the connectivity of the network. When agents pursue their own objectives but must also satisfy collective safety requirements, such as maintaining connectivity or avoiding collisions, I use Control Barrier Functions (CBFs) to guarantee forward invariance of the safety constraints. My aim is to combine distributed optimization, LPV modeling, anti-windup design, event-triggered communication, and CBF-based safety in one control framework that is robust, scalable, efficient, and suitable for deployment in large-scale MAS.",
    ],
    areas: "Research Areas",
    currentProjects: {
      title: "Current Projects",
      list: [
        {
          title: "System performance of Leader-following Heterogeneous Linear Parameter Varying Multi-Agent-System",
          description:
            "This project coordinates agents whose dynamics differ from one another and vary with time and operating conditions. Modeling each agent as a linear parameter-varying (LPV) system captures the nonlinear behavior and the heterogeneity in a tractable way. The goal is to design distributed controllers with which every agent tracks the trajectory of a designated leader using only local communication. The approach supports robust coordination under uncertainty and in changing environments, and scalable formation control for large, diverse networks.",
        },
        {
          title: "Regularity of the matrix control barrier function",
          description:
            "Matrix Control Barrier Functions (MCBFs) generalize scalar CBFs by enforcing matrix-valued safety constraints, e.g., connectivity preservation or positive definiteness. They can also realize a Boolean-OR framework, in which a single matrix inequality combines multiple safety conditions disjunctively. This structure enlarges the feasible region for safe control and gives systems more flexibility in complex environments or under coupled constraints. The larger feasible set also makes regularity harder: smoothness, continuity, and Lipschitz continuity are more difficult to ensure when a matrix inequality represents several logical alternatives. This project studies how to guarantee the regularity of MCBFs, on which well-posedness and robust, optimization-based safety enforcement depend in high-dimensional or heterogeneous multi-agent systems.",
        },
      ],
    },
    impact: {
      title: "Research Impact",
      paragraphs: [
        "My research connects rigorous control theory with the practical limits of low-cost autonomous platforms. I combine anti-windup design, event-triggered control, LPV modeling, distributed optimization, and safety-critical barrier functions into scalable frameworks that let large groups of inexpensive agents operate reliably despite limited actuation, communication constraints, nonlinear behavior, and heterogeneous objectives. These frameworks make multi-agent networks more efficient and robust in applications such as autonomous robotics, environmental monitoring, distributed sensing, and intelligent infrastructure.",
        "The work also gives practitioners tools for deploying real networked systems safely. For example, the role of the Laplacian condition number in distributed optimization, and barrier-function constraints that maintain connectivity and avoid collisions, give them principled ways to design cooperative algorithms that perform well and are provably safe. I hope this research helps people deploy large-scale autonomous systems with confidence, knowing that the systems run efficiently, adapt to uncertainty, and stay safe even when each agent is simple.",
      ],
    },
  },
  zh: {
    title: "研究",
    heading: "研究陈述",
    statement: [
      "传感器、处理器和执行器已经足够便宜，可以部署由大量简单智能体组成的网络。这促使我研究兼顾可扩展性与安全性的多智能体系统（MAS）控制。低成本智能体让大规模部署变得可行，也带来了实际约束：执行器饱和、通信受限、非线性动力学和异构的任务目标。我用抗饱和控制处理执行器饱和，用事件触发机制节省通信，用线性变参数（LPV）模型刻画非线性行为，同时让基于优化的设计仍易于求解。",
      "分布式优化是我研究的核心之一：智能体只靠局部交互，共同完成全局任务。我发现，拉普拉斯矩阵的有限条件数对收敛性能与协调性能起着关键作用，由此可以设计显式考虑或调节网络连通特性的算法。当各智能体追求各自的目标，又必须满足整体安全要求（例如保持连通或避免碰撞）时，我用控制障碍函数（CBF）保证安全约束的前向不变性。我希望把分布式优化、LPV 建模、抗饱和设计、事件触发通信与基于 CBF 的安全控制结合成一个统一的控制框架，使其鲁棒、可扩展、高效，适合在大规模 MAS 中实际部署。",
    ],
    areas: "研究方向",
    currentProjects: {
      title: "当前项目",
      list: [
        {
          title: "异构线性变参数多智能体系统的领导者-跟随者控制性能",
          description:
            "本项目研究如何协调动力学彼此不同、又随时间和工况变化的智能体。将每个智能体建模为线性变参数（LPV）系统，就能以易于处理的方式刻画非线性行为与异构性。目标是设计分布式控制器，使每个智能体只用局部通信就能跟踪指定领导者的轨迹。这一方法支持不确定性下和变化环境中的鲁棒协调，也支持大规模、多样化网络的可扩展编队控制。",
        },
        {
          title: "矩阵控制障碍函数的正则性",
          description:
            "矩阵控制障碍函数（MCBF）施加矩阵值安全约束（例如保持连通性或正定性），推广了标量 CBF。它还可以实现布尔“或”框架，在单个矩阵不等式中以析取方式组合多个安全条件。这种结构扩大了安全控制的可行域，使系统在复杂环境或耦合约束下更加灵活。可行集变大也让正则性更难处理：当一个矩阵不等式表示多个逻辑选项时，光滑性、连续性和 Lipschitz 连续性更难保证。本项目研究如何保证 MCBF 的正则性。在高维或异构多智能体系统中，问题的适定性和基于优化的鲁棒安全控制都依赖于它。",
        },
      ],
    },
    impact: {
      title: "研究影响",
      paragraphs: [
        "我的研究把严格的控制理论与低成本自主平台的实际限制联系起来。我将抗饱和设计、事件触发控制、LPV 建模、分布式优化与面向安全关键问题的障碍函数结合成可扩展的框架，使大量低成本智能体在执行能力有限、通信受限、行为非线性且目标异构的条件下仍能可靠运行。这些框架使多智能体网络在自主机器人、环境监测、分布式感知和智能基础设施等应用中更加高效、鲁棒。",
        "这些工作也为安全部署实际的网络化系统提供了工具。例如，拉普拉斯矩阵条件数在分布式优化中的作用，以及用于保持连通、避免碰撞的障碍函数约束，都让工程人员能够有理论依据地设计性能良好、可证明安全的协作算法。我希望这些研究能帮助人们放心地部署大规模自主系统：即使每个智能体都很简单，系统也能高效运行、适应不确定性并保证安全。",
      ],
    },
  },
});
