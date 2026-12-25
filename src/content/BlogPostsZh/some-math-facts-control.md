---
title: "控制理论背后的一些数学事实"
date: 2025-01-22 14:54:26
tags: ["控制理论", "稳定性", "李雅普诺夫"]
excerpt: "连续时间与离散时间李雅普诺夫判据、矩阵指数和谱映射，并更正了量词与矩阵乘法次序。"
---

## 连续时间李雅普诺夫稳定性 {#continuous-time-lyapunov-stability}

若实方阵 $A$ 的每个特征值都具有负实部，则称该矩阵是 Hurwitz 稳定的。

#### 李雅普诺夫不等式 {#lyapunov-inequality}

第一个李雅普诺夫定理为

$$
A\ \text{是 Hurwitz 稳定的}
\quad\Longleftrightarrow\quad
\exists P\succ0:\ A^\top P+PA\prec0.
\label{ct-lyapunov-inequality}
$$

该条件是关于 $P$ 的线性矩阵不等式（LMI）。最初的 Hexo 笔记既给出了基于轨迹的论证，也给出了基于 Jordan 标准型的构造，下文将两者都保留下来。

**对称性为何重要**。在标准的 LMI 记号中，$P\succ0$ 本身就表示 $P$ 是对称正定矩阵。若允许 $P$ 非对称，而仅通过 $x^\top Px>0$ 来理解正定性，是不够的。例如，令

$$
A=\begin{bmatrix}1&-1\\1&1\end{bmatrix},
\qquad
P=\begin{bmatrix}1&-2\\2&1\end{bmatrix}.
$$

虽然 $P\ne P^\top$，但其对称部分为单位矩阵，因此

$$
x^\top Px
=x^\top\frac{P+P^\top}{2}x
=x^\top x>0
\qquad (x\ne0).
$$

此外，

$$
PA=\begin{bmatrix}-1&-3\\3&-1\end{bmatrix},
\qquad
\operatorname{He}(PA)
=PA+(PA)^\top
=-2I\prec0.
$$

然而 $\lambda(A)=1\pm i$，所以 $A$ 不是 Hurwitz 稳定的。$P$ 的反对称部分在 $x^\top Px$ 中消失，却仍保留在 $\operatorname{He}(PA)$ 中；因此，李雅普诺夫证书（certificate）中对 $P$ 的对称性要求不能去掉。

<details open>
<summary>连续时间李雅普诺夫不等式的证明</summary>

<details>
<summary>不等式蕴含 Hurwitz 稳定性</summary>

对于 $\dot x=Ax$ 和 $V(x)=x^\top Px$，有 $\dot V=x^\top(A^\top P+PA)x$。由于 $P$ 和 $-(A^\top P+PA)$ 均正定，存在 $\alpha>0$ 使得 $\dot V\le-\alpha V$。因此 $V(x(t))\le e^{-\alpha t}V(x(0))$，于是每条轨迹都指数衰减，$A$ 必为 Hurwitz 稳定。

等价地，如果 $A$ 不是 Hurwitz 稳定的，则至少存在一个不衰减的非零实不变方向，或一个与复特征对相关联且不衰减的实子空间。旧版中的一句话断言*每个*非零初始状态都如此，这一说法过强；此处导出矛盾所需的，只是存在一个这样的方向。

</details>

<details>
<summary>Hurwitz 稳定性蕴含不等式：Jordan 构造</summary>

设 $A=SJS^{-1}$ 为实 Jordan 分解，并令 $P=S^{-\top}\widehat P S^{-1}$。通过合同变换，问题化为选取 $\widehat P\succ0$，使得

$$
J^\top\widehat P+\widehat P J\prec0.
\label{ct-jordan-inequality}
$$

将 $\widehat P$ 取为与各实 Jordan 块相容的分块对角矩阵。对于 $\lambda<0$ 的实块 $J_\lambda=\lambda I+N$，取 $D=\operatorname{diag}(p_1,\ldots,p_r)$。此时 $-(J_\lambda^\top D+DJ_\lambda)$ 是三对角矩阵：其对角元为 $-2\lambda p_i>0$，相邻的次对角元为 $-p_i$。对于二阶块，

$$
\begin{bmatrix}-2\lambda p_1&-p_1\\-p_1&-2\lambda p_2\end{bmatrix}\succ0
\quad\Longleftrightarrow\quad
0<p_1<4\lambda^2p_2.
$$

对于更长的链，先选定正定的尾部块，再取充分小的 $p_1>0$，则其 Schur 补仍然正定。重复这一有限归纳过程，即可构造出所有 $p_i$。

对于 $a<0$ 的共轭特征对 $a\pm ib$，实 Jordan 块的对角线上为 $R=\begin{bmatrix}a&b\\-b&a\end{bmatrix}$，上次对角线上为 $I_2$。取 $D=\operatorname{diag}(p_1I_2,\ldots,p_rI_2)$。由于 $R^\top+R=2aI_2$，将 $\lambda$ 换成 $a$ 后，同样的 Schur 补归纳仍然适用。将坐标按奇、偶序号重新分组排列，便可看出原证明中所述的两条相同的标量链。将各块组合起来，即证得 $\eqref{ct-jordan-inequality}$，从而定理得证。

</details>
</details>

#### 李雅普诺夫方程 {#lyapunov-equation}

方程形式给出了更强的证书：对于每个给定的 $Q\succ0$，都存在唯一的 $P\succ0$。该定理表述为

$$
A\ \text{是 Hurwitz 稳定的}
\quad\Longleftrightarrow\quad
\forall Q\succ0,\ \exists!\ P\succ0:
A^\top P+PA=-Q.
\label{ct-lyapunov}
$$

<details open>
<summary>连续时间李雅普诺夫定理的证明</summary>

对于正向，定义

$$
P=\int_0^\infty e^{A^\top t}Qe^{At}\,dt.
\label{ct-integral}
$$

$\eqref{ct-integral}$ 中的转置和乘法次序很重要。指数衰减保证该积分有限，并且当 $x\ne0$ 时，$x^\top Px=\int_0^\infty(e^{At}x)^\top Q(e^{At}x)\,dt>0$。对 $e^{A^\top t}Qe^{At}$ 求导，再从零到无穷积分，即得 $A^\top P+PA=-Q$。

<details>
<summary>反向</summary>

反之，设 $P\succ0$ 且 $A^\top P+PA\prec0$。如果 $A$ 不是 Hurwitz 稳定的，则存在某个非零（可能为复的）初始方向，其轨迹不会指数收敛到零。但这并不意味着*每个*非零初始条件都必然不收敛。尽管如此，二次型李雅普诺夫不等式蕴含所有实初始条件下的一致指数衰减，由此得到矛盾。

</details>

如果 $P_1$ 和 $P_2$ 是同一方程的解，则它们的差 $D$ 满足 $A^\top D+DA=0$。因此对每个 $t$ 都有 $e^{A^\top t}De^{At}=D$，而由于 $A$ 是 Hurwitz 稳定的，左端趋于零。故 $D=0$，唯一性得证。
</details>

## 离散时间李雅普诺夫稳定性 {#discrete-time-lyapunov-stability}

当 $\rho(F)<1$ 时，称矩阵 $F$ 是 Schur 稳定的。

#### 李雅普诺夫不等式 {#lyapunov-inequality-1}

离散时间的不等式定理为

$$
F\ \text{是 Schur 稳定的}
\quad\Longleftrightarrow\quad
\exists P\succ0:\ P-F^\top PF\succ0.
\label{dt-lyapunov-inequality}
$$

<details open>
<summary>离散时间李雅普诺夫不等式的证明</summary>

<details>
<summary>不等式蕴含 Schur 稳定性</summary>

对于 $x_{k+1}=Fx_k$ 和 $V_k=x_k^\top Px_k$，存在某个 $0<\alpha<1$，使得

$$
V_k-V_{k+1}=x_k^\top(P-F^\top PF)x_k\ge\alpha V_k
$$

成立。因此 $V_k\le(1-\alpha)^kV_0$，每条状态轨迹都趋于零。如果 $F$ 有一个模不小于 1 的特征值，则至少有一个实不变方向或实子空间不衰减，由此得到矛盾。同样，这里需要的量词是“存在一个不衰减的初始方向”，而不是“每个非零初始条件”。

</details>

<details>
<summary>Schur 稳定性蕴含不等式：复 Jordan 构造</summary>

在 $\mathbb C$ 上设 $F=SJS^{-1}$，并寻求形如 $P=S^{-H}\widehat P S^{-1}$ 的矩阵，其中 $H$ 表示共轭转置。只需对每个满足 $|\lambda|<1$ 的 Jordan 块 $J_\lambda=\lambda I+N$，构造一个正定 Hermite 块 $D$，使得 $D-J_\lambda^HDJ_\lambda\succ0$。

对于 $D=\operatorname{diag}(p_1,\ldots,p_r)$ 和 $\delta=1-|\lambda|^2>0$，该矩阵是三对角的。其第一个对角元为 $\delta p_1$，其后的对角元为 $\delta p_i-p_{i-1}$，相邻的次对角元为 $-\overline\lambda p_i$ 和 $-\lambda p_i$。当 $r=2$ 时，即为

$$
\begin{bmatrix}
\delta p_1&-\overline\lambda p_1\\
-\lambda p_1&\delta p_2-p_1
\end{bmatrix}\succ0
\quad\Longleftrightarrow\quad
0<p_1<\delta^2p_2.
$$

当 $r>2$ 时，先选定正定的尾部块，再取充分小的 $p_1>0$，则 Schur 补保持正定。通过有限归纳即可构造出整个块。当 $\lambda=0$ 时，同样的递推也能处理幂零的上次对角线；注意当 $r>1$ 时，该块并不只是零矩阵。对于实矩阵 $F$，将共轭块配对即可得到实正定矩阵 $P$。这里保留了原有的归纳法，同时更正了原先所列的 Jordan 块元素。

</details>
</details>

#### 李雅普诺夫方程 {#lyapunov-equation-1}

与连续时间情形一样，任意给定 $Q\succ0$，可得到更强的定理

$$
F\ \text{是 Schur 稳定的}
\quad\Longleftrightarrow\quad
\forall Q\succ0,\ \exists!\ P\succ0:
F^\top PF-P=-Q.
\label{dt-lyapunov}
$$

<details open>
<summary>离散时间李雅普诺夫定理的证明</summary>

当 $F$ 为 Schur 稳定时，级数

$$
P=\sum_{k=0}^{\infty}(F^\top)^kQF^k
\label{dt-series}
$$

收敛，并且通过裂项相消可知它满足 $\eqref{dt-lyapunov}$。这是 $\eqref{ct-integral}$ 的离散对应形式。

<details>
<summary>反向</summary>

如果 $P-F^\top PF=Q\succ0$，则由前面已证的离散时间李雅普诺夫不等式定理，立即可知 $F$ 是 Schur 稳定的。这就是 Hexo 版证明中记录的直接蕴含关系。

</details>

为证唯一性，设两个解之差为 $D$。则对每个 $k$ 都有 $D=F^\top DF=(F^\top)^kDF^k$。由于 $F$ 是 Schur 稳定的，右端趋于零，故 $D=0$。在级数计算中，第二个和式为 $\sum_{k=0}^\infty(F^\top)^{k+1}QF^{k+1}$；正是因为左右两个因子的指数都相互匹配，各项才能裂项相消。

</details>

## 连续时间与离散时间稳定性的关系 {#relation-between-continuous--and-discrete-time-stability}

### 采样与矩阵指数 {#sampling-and-the-matrix-exponential}

当输入为零时，在采样间隔 $h>0$ 上有 $x((k+1)h)=e^{Ah}x(kh)$。由谱映射定理可得

$$
\sigma(e^{Ah})=\{e^{h\lambda}:\lambda\in\sigma(A)\}.
\label{spectral-mapping}
$$

因此，$A$ 是 Hurwitz 稳定的，当且仅当 $e^{Ah}$ 对每个 $h>0$ 都是 Schur 稳定的（等价地，只需对任选的某一个固定 $h>0$ 是 Schur 稳定的即可）。对于这一自治系统的稳定性结论，不存在“采样周期充分小”的限制。要求 $h$ 较小的限制出现在数值近似或采样反馈设计中，而不出现在精确的矩阵指数中。

<details>
<summary>用大圆逼近左半平面</summary>

$M$ 的特征值全部位于圆盘 $D(c,r)=\{z:|z-c|<r\}$ 内，当且仅当 $(M-cI)/r$ 是 Schur 稳定的；等价地，当且仅当存在 $P\succ0$ 满足

$$
r^2P-(M-cI)^\top P(M-cI)\succ0.
$$

当 $\varepsilon\to\infty$ 时，圆盘 $D(-\varepsilon,\varepsilon)$ 逐渐充满开左半平面。代入 $c=-\varepsilon$、$r=\varepsilon$，得到

$$
\varepsilon^2P-(B+\varepsilon I)^\top P(B+\varepsilon I)\succ0
\quad\Longleftrightarrow\quad
B^\top P+PB\prec-\varepsilon^{-1}B^\top PB.
$$

这里的符号很重要：圆盘的中心是 $-\varepsilon$，而不是 $+\varepsilon$。取极限后，上式便成为连续时间李雅普诺夫不等式。

</details>

<details>
<summary>由矩阵指数恢复无穷小形式的不等式</summary>

精确的谱映射表明，只要 $B$ 是 Hurwitz 稳定的，$e^{Bt}$ 对每个 $t>0$ 就都是 Schur 稳定的。对于固定的 $P$，展开式

$$
P-e^{B^\top t}Pe^{Bt}=-t(B^\top P+PB)+o(t)
$$

表明，如果离散不等式对某个序列 $t\downarrow0$ 均以这同一个 $P$ 成立，则 $B^\top P+PB\preceq0$；当存在一致的一阶裕度时，可进一步得到严格不等式。反之，由严格的连续时间不等式可得

$$
P-e^{B^\top t}Pe^{Bt}
=-\int_0^t e^{B^\top s}(B^\top P+PB)e^{Bs}\,ds\succ0
$$

对每个 $t>0$ 成立。这就区分了精确的稳定性结论与泰勒展开论证：前者没有 $t$ 充分小的限制，后者则确实要取 $t\to0$。

</details>

<details>
<summary>欧拉近似</summary>

用 $I+tB$ 代替 $e^{Bt}$，可得精确恒等式

$$
(I+tB)^\top P(I+tB)-P
=t(B^\top P+PB)+t^2B^\top PB.
$$

如果 $B^\top P+PB\prec0$，则对所有充分小的正数 $t$，负定的一阶项占主导，因此 $I+tB$ 满足离散李雅普诺夫不等式。与通过 $e^{Bt}$ 进行的精确采样不同，这是一种数值近似。

</details>

### Cayley 变换 {#cayley-transforms}

在 $I-A$ 可逆的条件下，双线性变换

$$
F=(I+A)(I-A)^{-1}
\label{cayley-forward}
$$

将开左半平面映到开单位圆盘。其逆变换为

$$
A=(F-I)(F+I)^{-1},
\label{cayley-inverse}
$$

条件是 $-1\notin\sigma(F)$。对特征值而言，该映射为 $\mu=(1+\lambda)/(1-\lambda)$。这些符号很容易不慎写反。

<details>
<summary>从左半平面到单位圆盘</summary>

对于满足 $\operatorname{Re}z<0$ 的 $z\in\mathbb C$，

$$
\left|\frac{1+z}{1-z}\right|^2
=\frac{1+2\operatorname{Re}z+|z|^2}
{1-2\operatorname{Re}z+|z|^2}<1.
$$

因此，该 Möbius 映射将开左半平面映到开单位圆盘。将 $F=(I+A)(I-A)^{-1}$ 代入离散不等式，并用 $I-A$ 作合同变换，得到

$$
\begin{aligned}
&(I-A)^\top P(I-A)-(I+A)^\top P(I+A)\\
&\qquad=-2(A^\top P+PA)\succ0,
\end{aligned}
$$

这正是连续时间李雅普诺夫不等式。

</details>

<details>
<summary>矩阵对数的视角及其局限</summary>

如果为可逆的 Schur 稳定矩阵 $F$ 选定了一个复对数，则 $A=T_s^{-1}\log F$ 满足 $e^{AT_s}=F$，并且由于 $|\lambda(F)|<1$，该对数的每个特征值都具有负实部。这样便将离散系统嵌入到一个稳定的连续流中。

这并不是对所有实矩阵都适用的证明。奇异的 Schur 稳定矩阵根本没有矩阵对数，而实对数的存在还要求与负实特征值相关联的 Jordan 块满足额外的奇偶性条件。这些例外情形推翻了原先“每个实 Schur 稳定矩阵总有实对数”的论断，不过只要所述假设成立，这一视角仍然有用。

</details>

<details>
<summary>从单位圆盘回到左半平面</summary>

当 $|z|<1$ 时，

$$
2\operatorname{Re}\frac{z-1}{z+1}
=\frac{2(|z|^2-1)}{|z+1|^2}<0.
$$

由于 Schur 稳定矩阵不可能有位于边界上的特征值 $-1$，$F+I$ 可逆，且 $A=(F-I)(F+I)^{-1}$ 是 Hurwitz 稳定的。此外，

$$
\begin{aligned}
A^\top P+PA
&=(F+I)^{-\top}\big[(F-I)^\top P(F+I)\\
&\qquad +(F+I)^\top P(F-I)\big](F+I)^{-1}\\
&=2(F+I)^{-\top}(F^\top PF-P)(F+I)^{-1}.
\end{aligned}
$$

因此，$F^\top PF-P\prec0$ 蕴含 $A^\top P+PA\prec0$。这是前述 Cayley 计算的逆过程；更正后的符号可以用 $z=-1$ 来检验，它在正向映射下映到零。

</details>

取 $\lambda=-1$ 检验其是否映到 $\mu=0$，即可快速核对 Cayley 变换的符号。

## 一种有用的 LMI 解释 {#a-useful-lmi-interpretation}

当 $A$ 固定时，严格不等式

$$
A^\top P+PA\prec0,\qquad P\succ0
$$

关于 $P$ 是线性的，因而构成一个 LMI 可行性问题。它为所有轨迹给出一个共同的二次型度量作为证书。如果 $A$ 依赖于参数，要求使用同一个常数矩阵 $P$ 可能是保守的；参数依赖的证书可以降低保守性，但会引入多项式或有理的参数依赖关系，而这种依赖关系本身也必须加以验证。这正是基于网格和基于伯恩斯坦（Bernstein）基的工具发挥作用的场合。

## 参考文献 {#references}

<div lang="en">

- S. Boyd, [EE363 Lyapunov stability lecture notes](https://web.stanford.edu/class/ee363/lectures/lyap.pdf).
- H. K. Khalil, *Nonlinear Systems*, 3rd ed., Prentice Hall, 2002.
- R. A. Horn and C. R. Johnson, *Matrix Analysis*, 2nd ed., Cambridge University Press, 2012.

</div>
