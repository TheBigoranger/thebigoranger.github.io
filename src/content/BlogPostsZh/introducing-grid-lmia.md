---
title: "GriD-LMIA 简介"
date: 2026-08-28
tags: ["GriD-LMIA", "LPV", "科研软件"]
excerpt: "介绍 GriD-LMIA：一个用于在盒形域上构造并验证参数依赖 LMI 的 MATLAB 工具箱。"
---

## 为什么还需要一个 LMI 工具？ {#why-another-lmi-tool}

线性变参数（LPV）系统和非线性系统的许多分析与综合条件都是参数依赖线性矩阵不等式（PD-LMI）：对于紧集中的每一个参数值，对称矩阵不等式都必须成立。YALMIP 非常擅长描述约束个数有限的半定规划（SDP），但针对连续域的全称量词仍然需要一个证书（certificate）。

[GriD-LMIA](https://github.com/TheBigoranger/GriD-LMIA) 是一个 MATLAB 层，用于编写这类参数依赖表达式，并把连续域上的条件替换为有限个可检查的约束。它面向已经熟悉 LMI 的研究者，便于比较基于伯恩斯坦（Bernstein）多项式的各种证书，而无需手工拼装系数数组。

采用软件论文中的记号，该工具箱处理的一般变化率依赖 PD-LMI 可以写为

$$
\mathcal F(\rho,\dot\rho;y)
=F_0(\rho)
+\sum_{k=1}^{N}F_k(\rho)y_k(\rho)
-\sum_{k=1}^{N}\sum_{s=1}^{\ell}
\dot\rho_sF_{k,s}(\rho)
\frac{\partial y_k}{\partial\rho_s}(\rho)
\preceq0,\ \forall(\rho,\dot\rho)\in\mathcal P\times\mathcal R.
\label{pd-lmi-problem}
$$

其中，$F_0$、$F_k$ 和 $F_{k,s}$ 是已知的参数依赖矩阵函数，$y_k(\rho)$ 是参数依赖决策函数。参数向量的维数为 $\ell$，$N$ 是决策函数块的个数，$\mathcal P\times\mathcal R$ 给出参数及其变化率的容许域。用有限基表示 $y_k$ 之后，其未知系数就成为 SDP 的决策变量。$\eqref{pd-lmi-problem}$ 的难点在于全称量词，这也是分析、综合、性能以及其他参数依赖矩阵不等式共有的难点。

## 建模词汇 {#the-modeling-vocabulary}

该工具箱围绕四个概念组织：

- `pdmat` 存放参数网格上已知的参数依赖矩阵数据，在每个单元上以伯恩斯坦系数表示。
- `pdvar` 在这样的网格上创建参数依赖的决策矩阵，默认在单元之间保持连续。
- `pdlmi` 存储尚未转换为有限个 YALMIP 约束的参数依赖矩阵不等式及其证书选择。用 `<=` 或 `>=` 比较表达式即可得到它。
- `rhodiff` 在每个单元上构造 `pdmat` 或 `pdvar` 按参数变化率加权的导数，变化率盒的每个顶点对应一行。当 LPV 条件涉及参数变化率的界时，需要用到它。

调度参数本身没有单独的对象：传给 `pdmat` 和 `pdvar` 的网格向量给出了它的盒形域和单元划分。

在选定证书之前，该项目始终显式保留参数依赖性。这种分离使模型更易于审查：控制条件与用于验证它的松弛不会在不知不觉中混为一谈。

对于任意参数依赖决策矩阵 $X(\rho;\theta)$，`rhodiff` 构造其沿调度轨迹的方向导数：

$$
\operatorname{D}_{\rho}X(\rho;\theta)[\dot\rho]
:=\sum_{i=1}^{n_\rho}\dot\rho_i
\frac{\partial X(\rho;\theta)}{\partial\rho_i}.
\label{rate-derivative}
$$

这就是符号化的参数依赖性与 `rhodiff` 都很重要的原因：工具必须构造 $\eqref{rate-derivative}$ 中的导数，并在整个域上验证 $\eqref{pd-lmi-problem}$ 中要求的每一个不等式。

## 最小示例 {#minimal-example}

下面的示意代码针对每个固定不变的 $\rho\in[-1,1]$ 寻找一个参数依赖的二次型证书，因此不含导数项。具体选项名称可能随版本变化，请以所安装版本的[在线文档](https://thebigoranger.github.io/GriD-LMIA/)为准。

```matlab
yalmip("clear")

grid = {[-1 0 1]};
A = pdmat(grid, @(rho) [-1, rho; -rho, -2], Degree=1);
P = pdvar(2, grid, "symmetric", Degree=2);
eps0 = 1e-6;

positive = P >= eps0*eye(2);
stable = A'*P + P*A <= -eps0*eye(2);

F = [positive, stable];
diagnostics = optimize(F, [], sdpsettings("solver", "mosek"));
assert(diagnostics.problem == 0)
```

这里特意选用了一个小规模的分析问题。在 LPV 综合问题中，决策变量代换和控制器恢复仍需像往常一样谨慎处理；该工具箱不会把双线性条件变成凸条件。

## 采样还是伯恩斯坦证书？ {#sampling-or-a-bernstein-certificate}

<div class="certificate-flow" role="img" aria-label="对参数依赖 LMI 建模，将其转换为有限证书，再由 YALMIP 和 SDP 求解器求解。">
  <div class="certificate-flow__step">
    <strong>PD-LMI 模型</strong> <span>pdmat · pdvar · rhodiff</span>
  </div>
  <div class="certificate-flow__arrow" aria-hidden="true">→</div>
  <div class="certificate-flow__step">
    <strong>有限证书</strong> <span>直接、Pólya 或 Gram 条件</span>
  </div>
  <div class="certificate-flow__arrow" aria-hidden="true">→</div>
  <div class="certificate-flow__step">
    <strong>数值 SDP</strong> <span>YALMIP + 所选求解器</span>
  </div>
</div>

采样是在选定的参数点上检验矩阵不等式。它直观且便于调试，但仅有逐点可行性并不能保证不等式在采样点之间成立，除非另外给出界或裕度方面的论证。GriD-LMIA 中的网格并不是这样的采样：它把盒形域划分为若干单元，证书覆盖每个单元中的所有点。

伯恩斯坦证书处理的是盒形域上的多项式系数。利用凸包性质，可以把系数条件转化为充分的全局证书。所得结果可能偏保守，系数个数也会随参数维数和多项式次数增长，但它保证的是整个连续域，而不只是采样点。

对于用伯恩斯坦基表示的多项式矩阵，

$$
\mathcal F(\rho)
=\sum_{\alpha}B_{\alpha}(\rho)\,\mathcal F_{\alpha},
\qquad
B_{\alpha}(\rho)\ge0,\quad
\sum_{\alpha}B_{\alpha}(\rho)=1.
\label{bernstein-expansion}
$$

由 $\eqref{bernstein-expansion}$ 所体现的凸包性质，可得如下充分性蕴含关系：

$$
\mathcal F_{\alpha}\preceq-\varepsilon I\ \ \forall\alpha
\quad\Longrightarrow\quad
\mathcal F(\rho)\preceq-\varepsilon I\ \ \forall\rho\in\mathcal P.
\label{bernstein-certificate}
$$

条件 $\eqref{bernstein-certificate}$ 同时说明了系数证书的吸引力与保守性：有限个矩阵检验就能证明连续域上的命题，但这一充分的系数条件未必是必要的。

我通常先用采样查找建模错误并估计裕度，再根据所需的保证选用合适的证书。密集采样的图可以作为佐证，但并不自动构成证明。

## 安装与可复现性 {#installation-and-reproducibility}

从 [Releases](https://github.com/TheBigoranger/GriD-LMIA/releases) 页面下载带版本标签的软件包，将工具箱添加到 MATLAB 路径，并确保 YALMIP 和合适的 SDP 求解器可用。在需要可复现的实验中，应固定 GriD-LMIA、MATLAB、YALMIP 和求解器的版本。如果构建本站时能够访问 GitHub，本站的项目页面会显示最新发布版本；否则显示一个已知版本。

## 适用范围与局限 {#scope-and-limitations}

GriD-LMIA 不能替代 YALMIP 或 SDP 求解器。它不会自动将双线性矩阵不等式（BMI）问题凸化，不会消除证书的保守性，也无法克服维数灾难。它适用于盒形域上的多项式参数依赖，或其他受支持的参数依赖形式。在采信结果之前，应检查求解器状态、严格性裕度、数值缩放，以及所选证书背后的假设。

## 链接 {#links}

- [项目概览](/zh/project/grid-lmia)
- [文档](https://thebigoranger.github.io/GriD-LMIA/)
- [源代码](https://github.com/TheBigoranger/GriD-LMIA)
- [软件论文](https://arxiv.org/abs/2608.03175)
- [带标签的发布版本](https://github.com/TheBigoranger/GriD-LMIA/releases)
