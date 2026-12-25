import { defineMessages } from "../define-messages.ts";

/** Text of the GriD-LMIA page around the certificate figure. */
export const gridLmia = defineMessages({
  en: {
    allProjects: "All projects",
    kind: (category: string) => `${category}, release`,
    latestRelease: "Latest GitHub release",
    fallbackRelease: "Fallback release metadata",
    readDocumentation: "Read documentation",
    viewSource: "View source",
    readPaper: "Read paper",
    problem: {
      heading: "The problem it solves",
      text: "Parameter-dependent linear matrix inequalities must hold over a continuous parameter domain. When scheduling parameters vary with time, derivatives of parameter-dependent decisions also enter the conditions. Standard semidefinite programming solvers need a finite collection of constraints, so the continuum condition needs a finite certificate.",
      equationLabel: "The rate-dependent matrix inequality",
      caption: "Search for parameter-dependent decision functions that certify the matrix inequality over every admissible parameter and rate, not only at sampled points.",
    },
    certificate: {
      heading: "A certificate, cell by cell",
      lead: "This example checks one fixed matrix P, so the page can do the arithmetic itself. The toolbox searches for the decision matrices with a semidefinite programming solver.",
    },
    representation: {
      heading: "How GriD-LMIA represents the problem",
      terms: {
        pdmat: "Known parameter-dependent matrix data represented cell by cell.",
        pdvar: "Continuous parameter-dependent decision matrices with shared face values.",
        rhodiff: "Cell-wise derivatives evaluated against scheduling-rate vertices.",
        pdlmi: "Direct, Pólya, and box-specific Gram certificates exported to YALMIP.",
      },
    },
    example: "Minimal anisotropic example",
    choices: {
      heading: "Certificate choices",
      text: "Direct Bernstein coefficient inequalities are the default. Pólya elevation, Putinar, SparsePutinar, SparseFullBox, and FullBox certificates are explicit alternatives. A failed finite certificate is inconclusive for the original continuous-domain inequality; solver results should only be accepted after checking the YALMIP diagnostic.",
    },
    scope: {
      heading: "Requirements and scope",
      items: [
        "MATLAB, a complete YALMIP installation, and a supported SDP solver.",
        "Tensor-product box grids and affine decision expressions.",
        "Box-specific fixed-order certificates rather than a general SOS parser.",
      ],
    },
    links: "Continue with the project",
  },
  zh: {
    allProjects: "全部项目",
    kind: (category) => `${category}，发布版本`,
    latestRelease: "GitHub 最新发布版本",
    fallbackRelease: "备用的发布版本信息",
    readDocumentation: "阅读文档",
    viewSource: "查看源代码",
    readPaper: "阅读论文",
    problem: {
      heading: "要解决的问题",
      text: "参数依赖线性矩阵不等式必须在连续的参数域上成立。当调度参数随时间变化时，参数依赖决策量的导数也会进入条件。标准的半定规划求解器只能处理有限个约束，因此连续域上的条件需要一个有限证书。",
      equationLabel: "依赖参数变化率的矩阵不等式",
      caption: "寻找参数依赖的决策函数，使矩阵不等式对所有容许的参数及其变化率都得到证明，而不只是在采样点上成立。",
    },
    certificate: {
      heading: "逐单元构造证书",
      lead: "本例只检验一个固定的矩阵 P，因此网页自身就能完成计算。工具箱则借助半定规划求解器寻找决策矩阵。",
    },
    representation: {
      heading: "GriD-LMIA 如何表示问题",
      terms: {
        pdmat: "逐单元表示的已知参数依赖矩阵数据。",
        pdvar: "连续的参数依赖决策矩阵，相邻单元在公共面上取值相同。",
        rhodiff: "在调度参数变化率的顶点处计算的逐单元导数。",
        pdlmi: "导出到 YALMIP 的直接证书、Pólya 证书和盒形域专用 Gram 证书。",
      },
    },
    example: "最小各向异性示例",
    choices: {
      heading: "证书的选择",
      text: "默认采用直接的伯恩斯坦（Bernstein）系数不等式，也可以显式选用 Pólya 升阶、Putinar、SparsePutinar、SparseFullBox 或 FullBox 证书。有限证书不成立时，不能对原来的连续域不等式下任何结论；只有在检查 YALMIP 诊断信息之后，才应采信求解器的结果。",
    },
    scope: {
      heading: "运行要求与适用范围",
      items: [
        "MATLAB、完整安装的 YALMIP，以及受支持的 SDP 求解器。",
        "张量积盒形网格和仿射决策表达式。",
        "盒形域专用的固定阶证书，而非通用的平方和（SOS）解析器。",
      ],
    },
    links: "进一步了解该项目",
  },
});
