---
title: "谈谈动力学"
date: 2025-05-09 14:35:46
tags: ["动力学", "力学", "控制"]
excerpt: "简要推导广义力、欧拉-拉格朗日方程、哈密顿形式，以及控制中使用的机械臂方程。"
---

## 拉格朗日力学 {#lagrangian-mechanics}

### 欧拉-拉格朗日方程与广义力 {#eulerlagrange-equation-and-generalized-force}

设力学系统的位形由广义坐标 $q\in\mathbb{R}^m$ 描述，各质点的位置为 $r_i(q,t)$。对于与约束相容的虚位移，有

$$
\delta r_i=\sum_{j=1}^{m}\frac{\partial r_i}{\partial q_j}\delta q_j.
$$

因此，主动力 $F_i$ 所做的虚功为 $\delta W=\sum_j Q_j\delta q_j$，其中

$$
Q_j=\sum_i F_i^\top\frac{\partial r_i}{\partial q_j}.
\label{generalized-force}
$$

式 $\eqref{generalized-force}$ 就是广义力的定义。Hexo 文章中的速度形式可由坐标映射求导得到：

$$
\dot r_i
=\sum_{j=1}^{m}\frac{\partial r_i}{\partial q_j}\dot q_j
+\frac{\partial r_i}{\partial t}
\quad\Longrightarrow\quad
\frac{\partial\dot r_i}{\partial\dot q_j}
=\frac{\partial r_i}{\partial q_j}.
$$

于是 $Q_j=\sum_i F_i^\top(\partial\dot r_i/\partial\dot q_j)$。显含时间的那一项与 $\dot q$ 无关，因此在求偏导时消失。

欧拉-拉格朗日方程本身则由达朗贝尔原理得出。

记动能为 $T$，势能为 $V$，并定义 $L(q,\dot q,t)=T-V$。由达朗贝尔原理可得

$$
\frac{d}{dt}\left(\frac{\partial L}{\partial\dot q_j}\right)
-\frac{\partial L}{\partial q_j}=Q_j^{\mathrm{nc}},
\qquad j=1,\ldots,m,
\label{euler-lagrange}
$$

其中 $Q^{\mathrm{nc}}$ 包含所选势能未能表示的力。保守力不得在右端重复计入。当坐标映射显含时间时，式 $\eqref{euler-lagrange}$ 同样成立。

对于刚性连杆机构，合并同类项即可得到面向控制的机械臂方程

$$
M(q)\ddot q+C(q,\dot q)\dot q+g(q)=\tau+d.
\label{manipulator}
$$

其中，$M(q)$ 在远离坐标奇异点处对称正定，$g(q)=\nabla_qV(q)$，$\tau$ 是指令广义力，$d$ 汇集了未建模的力或外力。矩阵 $C$ 并不唯一；一种实用的约定是使 $\dot M-2C$ 反对称。此时 $\dot q^\top(\dot M-2C)\dot q=0$，动能平衡关系也就一目了然。

## 哈密顿形式 {#hamiltonian-form}

定义正则动量 $p=\partial L/\partial\dot q$。当勒让德映射非奇异时，哈密顿量为

$$
H(q,p,t)=p^\top\dot q-L(q,\dot q,t),
$$

其中 $\dot q$ 用 $(q,p,t)$ 表示。运动方程变为

$$
\dot q=\frac{\partial H}{\partial p},\qquad
\dot p=-\frac{\partial H}{\partial q}+Q^{\mathrm{nc}}.
\label{hamilton}
$$

对于时不变保守系统，$H=T+V$ 且 $\dot H=0$。存在非保守广义力时，功率平衡关系为 $\dot H=\dot q^\top Q^{\mathrm{nc}}$。在设计基于无源性的控制时，从这一恒等式出发往往比展开 $\eqref{manipulator}$ 中的每一项更合适。

## 单连杆验证 {#a-one-link-check}

考虑一个单摆，其角度为 $q$，质量为 $m$，长度为 $\ell$，粘性阻尼为 $b$，输入力矩为 $\tau$，则

$$
T=\frac12m\ell^2\dot q^2,\qquad
V=mg\ell(1-\cos q),\qquad
Q^{\mathrm{nc}}=\tau-b\dot q.
$$

代入 $\eqref{euler-lagrange}$ 得

$$
m\ell^2\ddot q+b\dot q+mg\ell\sin q=\tau.
$$

各项的符号可以用能量来检验：无输入时，$\dot H=-b\dot q^2\le 0$。这个小小的一致性检验能够发现许多坐标约定和力的符号约定方面的错误。

## 参考文献 {#references}

<div lang="en">

- H. Goldstein, C. Poole, and J. Safko, *Classical Mechanics*, 3rd ed., Addison-Wesley, 2002.
- R. M. Murray, Z. Li, and S. S. Sastry, [*A Mathematical Introduction to Robotic Manipulation*](https://www.cds.caltech.edu/~murray/mlswiki/), CRC Press, 1994.
- [MIT OpenCourseWare 8.01SC: Classical Mechanics](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/).

</div>
