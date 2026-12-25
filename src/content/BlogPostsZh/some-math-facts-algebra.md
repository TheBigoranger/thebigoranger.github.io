---
title: "线性代数与优化中的一些数学事实"
date: 2025-01-22 14:54:26
tags: ["线性代数", "凸优化", "LMI"]
excerpt: "一份经过订正的参考笔记，内容包括范数、锥、半正定矩阵、Schur 补以及半定规划的对偶性。"
---

## 范数的比较 {#norm-comparisons}

对 $x\in\mathbb{R}^n$ 和 $p\in(0,\infty]$，定义

$$
\lVert x\rVert_p=
\begin{cases}
\left(\sum_{i=1}^n|x_i|^p\right)^{1/p},&0<p<\infty,\\
\max_i|x_i|,&p=\infty.
\end{cases}
$$

当 $p\ge1$ 时，它是范数；当 $0<p<1$ 时，它是一种有用的拟范数，但不满足三角不等式。对 $0<q\le p\le\infty$，有

$$
\lVert x\rVert_p\le \lVert x\rVert_q
\quad\text{and, more precisely,}\quad
\lVert x\rVert_q\le n^{1/q-1/p}\lVert x\rVert_p.
\label{norm-comparison}
$$

<details open>
<summary>范数比较的证明</summary>

零向量的情形显然成立，故设 $x\ne0$，并作归一化 $y_i=|x_i|/\lVert x\rVert_q$。于是 $0\le y_i\le1$ 且 $\sum_i y_i^q=1$。由 $p\ge q$ 知 $y_i^p\le y_i^q$，因此

$$
\frac{\lVert x\rVert_p^p}{\lVert x\rVert_q^p}
=\sum_i y_i^p\le\sum_i y_i^q=1.
$$

对于反方向的比较，取共轭指数 $p/q$ 与 $p/(p-q)$，对 $\sum_i(|x_i|^q)\cdot1$ 应用 Hölder 不等式，再开 $q$ 次方，即得第二个不等式。如果估计式必须体现随 $n$ 的变化，其中的维数因子就不可忽略。

</details>


## Gershgorin 圆盘 {#gershgorin-discs}

设 $A=(a_{ij})\in\mathbb{C}^{n\times n}$。$A$ 的每个特征值 $\lambda$ 都满足行圆盘包含关系

$$
\lambda\in
\bigcup_{i=1}^n
\left\{z:|z-a_{ii}|\le\sum_{j\ne i}|a_{ij}|\right\},
$$

以及列圆盘包含关系

$$
\lambda\in
\bigcup_{j=1}^n
\left\{z:|z-a_{jj}|\le\sum_{i\ne j}|a_{ij}|\right\}.
\label{gershgorin-discs}
$$

<details open>
<summary>由 <var>Ax</var> = &lambda;<var>x</var> 证明</summary>

设 $x\ne0$ 是对应于 $\lambda$ 的特征向量。由方程 $Ax=\lambda x$ 可知，对每个 $i$ 有

$$
(\lambda-a_{ii})x_i=\sum_{j\ne i}a_{ij}x_j,
$$

再由三角不等式得

$$
|\lambda-a_{ii}|\,|x_i|
\le\sum_{j\ne i}|a_{ij}|\,|x_j|.
\label{gershgorin-coordinate}
$$

对于行圆盘的界，选取 $k$ 使得 $|x_k|=\lVert x\rVert_\infty>0$。$\eqref{gershgorin-coordinate}$ 的第 $k$ 个分量满足

$$
|\lambda-a_{kk}|\lVert x\rVert_\infty
\le\sum_{j\ne k}|a_{kj}|\,|x_j|
\le\left(\sum_{j\ne k}|a_{kj}|\right)\lVert x\rVert_\infty.
$$

约去 $\lVert x\rVert_\infty$，可知 $\lambda$ 位于第 $k$ 个行圆盘内。

对于列圆盘的界，将 $\eqref{gershgorin-coordinate}$ 对 $i$ 求和：

$$
\sum_i|\lambda-a_{ii}|\,|x_i|
\le\sum_i\sum_{j\ne i}|a_{ij}|\,|x_j|
=
\sum_j\left(\sum_{i\ne j}|a_{ij}|\right)|x_j|.
$$

假设 $\lambda$ 位于所有列圆盘之外，则对每个 $j$ 都有 $|\lambda-a_{jj}|>\sum_{i\ne j}|a_{ij}|$。由于 $x\ne0$，上式左端将严格大于右端，矛盾。因此，每个特征值既属于各行圆盘的并集，也属于各列圆盘的并集。

</details>

## 锥 {#cone}

对于集合 $K\subseteq\mathbb{R}^n$，如果由 $x\in K$ 和 $\theta\ge0$ 可推出 $\theta x\in K$，则称其为锥。凸性是一项附加性质；除非另有说明，锥不必是凸的。

对于锥 $K\subseteq\mathbb{R}^n$，采用如下约定：

$$
K^*=\{y:\langle y,x\rangle\ge0\ \forall x\in K\},\qquad
K^\circ=\{y:\langle y,x\rangle\le0\ \forall x\in K\}.
$$

因此 $K^\circ=-K^*$。

### 双极定理 {#bipolar-theorem}

若 $K$ 是闭凸锥，则

$$
K^{**}=K.
$$

<details open>
<summary>双极定理的证明</summary>

每个 $x\in K$ 都对所有 $y\in K^*$ 满足 $\langle y,x\rangle\ge0$，故 $K\subseteq K^{**}$。反之，若 $z\notin K$，则由强分离定理，存在 $y$，使得对所有 $x\in K$ 都有 $\langle y,z\rangle<0\le\langle y,x\rangle$。于是 $y\in K^*$，而 $z\notin K^{**}$，这就证明了反向包含关系。

</details>

### 法锥 {#normal-cone}

对于闭凸集 $C$，凸分析意义下在 $x\in C$ 处的法锥为

$$
N_C(x)=\{y:\langle y,z-x\rangle\le0\ \forall z\in C\}.
\label{normal-cone}
$$

若 $C=K$ 是凸锥，则通过对 $z$ 进行缩放并取 $z=0$ 可得

$$
N_K(x)=K^\circ\cap x^\perp=-K^*\cap x^\perp.
\label{cone-normal}
$$

仅有正交条件并不充分：$\eqref{cone-normal}$ 中的极锥条件确定了符号，在 KKT 系统中必不可少。
<details open>
<summary>法锥恒等式的证明</summary>

设 $y\in N_K(x)$。取 $z=0$ 得 $\langle y,x\rangle\ge0$，而取 $z=tx$（其中 $t>1$）得 $(t-1)\langle y,x\rangle\le0$。因此 $\langle y,x\rangle=0$。此时，定义中的不等式化为对所有 $z\in K$ 都有 $\langle y,z\rangle\le0$，故 $y\in K^\circ\cap x^\perp$。

反之，若 $y\in K^\circ\cap x^\perp$，则对所有 $z\in K$ 都有 $\langle y,z-x\rangle=\langle y,z\rangle\le0$。因此 $y\in N_K(x)$。旧版的简略表述所缺少的正是极锥条件。

</details>


## 半正定矩阵 {#positive-semidefinite-matrices}

对称矩阵 $A$ 是半正定的（记作 $A\succeq0$），当且仅当对所有 $x$ 都有 $x^\top Ax\ge0$。等价的刻画包括：存在 $P$ 使得 $A=PP^\top$；所有特征值非负；所有主子式非负。

<details open>
<summary>迹判据的证明</summary>

对 $A,B\succeq0$，有

$$
AB=0\quad\Longleftrightarrow\quad\operatorname{tr}(AB)=0.
$$

取迹即得正向蕴含关系。对于反向，作分解 $A=PP^\top$ 和 $B=QQ^\top$，则

$$
\operatorname{tr}(AB)
=\operatorname{tr}(P^\top QQ^\top P)
=\lVert Q^\top P\rVert_F^2\ge0.
\label{psd-trace}
$$

注意，$\eqref{psd-trace}$ 是 Frobenius 范数的平方，而不是 $\operatorname{tr}(P^\top Q)$ 的平方。此外，由 $\operatorname{tr}(AB)=0$ 可推出 $Q^\top P=0$，从而 $AB=0$。

</details>

## Schur 补 {#schur-complements}

设

$$
M=\begin{bmatrix}A&B\\B^\top&C\end{bmatrix}
$$

是对称矩阵。若 $C\succ0$，则由合同变换消元可得

$$
M\succeq0
\quad\Longleftrightarrow\quad
C\succ0\ \text{and}\ A-BC^{-1}B^\top\succeq0.
\label{schur-complement}
$$

严格不等式的情形与此类似。当主元块仅为半正定时，使用普通逆的公式不再有效，需要改用广义逆并附加值域条件。因此，在推导 LMI 时应明确说明主元块是正定还是半正定。

## 线性矩阵不等式与半定规划 {#linear-matrix-inequalities-and-semidefinite-programming}

仿射 LMI 的形式为 $\mathcal A(x)=A_0+\sum_{i=1}^m x_iA_i\succeq0$，其中对称矩阵 $A_i$ 是已知数据，$x$ 是决策向量。SDP

$$
\min_x\ c^\top x\quad\text{s.t.}\quad\mathcal A(x)\succeq0
$$

的拉格朗日对偶问题为

$$
\max_{Z\succeq0}\ -\langle A_0,Z\rangle
\quad\text{s.t.}\quad
\langle A_i,Z\rangle=c_i,\ i=1,\ldots,m.
$$

这里恢复了 Hexo 旧文中的仿射算子表述。下面等价的锥规划标准形式便于清晰地陈述对偶性。

### 一组标准的 SDP 原问题与对偶问题 {#a-standard-sdp-primaldual-pair}

给定对称数据矩阵 $C,A_1,\ldots,A_m$，考虑

$$
\begin{aligned}
\text{(P)}\quad
\min_X\;&\langle C,X\rangle\\
\text{s.t. }&\langle A_i,X\rangle=b_i,\quad i=1,\ldots,m,\\
&X\succeq0.
\end{aligned}
\label{sdp-primal}
$$

引入乘子 $y\in\mathbb{R}^m$，其对偶问题为

$$
\begin{aligned}
\text{(D)}\quad
\max_y\;&b^\top y\\
\text{s.t. }&C-\sum_{i=1}^m y_iA_i\succeq0.
\end{aligned}
\label{sdp-dual}
$$

弱对偶性表明，任一对偶可行值都是任一原问题可行值的下界：$b^\top y\le\langle C,X\rangle$。在 Slater 条件下，$\eqref{sdp-primal}$ 与 $\eqref{sdp-dual}$ 的最优值相等，并且相应问题的最优值可以达到。如果把原问题的最小化改为最大化，却不相应改变拉格朗日函数中的符号，上述关系就会反向；因此，将两个问题成对写出是检查符号约定最稳妥的方法。

## 参考文献 {#references}

<div lang="en">

- S. Boyd and L. Vandenberghe, [*Convex Optimization*](https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf), Cambridge University Press, 2004.
- S. Boyd et al., [*Linear Matrix Inequalities in System and Control Theory*](https://web.stanford.edu/~boyd/lmibook/lmibook.pdf), SIAM, 1994.
- R. T. Rockafellar and R. J.-B. Wets, *Variational Analysis*, Springer, 1998.

</div>
