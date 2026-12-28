import { defineMessages } from "../define-messages.ts";

/** Text of the home page. Links in `intro` are written `[text](url)`; paths of this site are the English ones. */
export const home = defineMessages({
  en: {
    // The name follows in its own colour, so the space that English needs is here.
    greeting: "Hi! I'm ",
    role: (title: string, institute: string) => `${title} at ${institute}`,
    intro:
      "I work on semiconductor equipment, getting the hardware, algorithms, and software of a subsystem to work together. Before that I led [Irvine Hacker Fab](/project/hacker-fab), a student team at UC Irvine that builds its own chipmaking tools, and did a Ph.D. there on control of multi-agent systems with Professor [Faryar Jabbari](https://engineering.uci.edu/users/faryar-jabbari). I also design things for 3D printing, such as [a snowboard vise and a photo frame without screws](/project/3d-models).",
    researchAreas: "Research Areas",
    recentPublications: "Recent Publications",
  },
  zh: {
    greeting: "你好，我是",
    role: (title, institute) => `${institute}${title}`,
    intro:
      "我现在做半导体设备，工作是让一个子系统的硬件、算法和软件配合起来。之前在加州大学尔湾分校，我带过学生团队 [Irvine Hacker Fab](/project/hacker-fab)，团队自己造芯片制造设备。我的博士也是在那里读的，跟 [Faryar Jabbari](https://engineering.uci.edu/users/faryar-jabbari) 教授做多智能体系统的控制。我还设计一些 3D 打印的东西，比如[单板滑雪板夹具和不用螺丝的相框](/project/3d-models)。",
    researchAreas: "研究方向",
    recentPublications: "近期论文",
  },
});

/** The role only joins its arguments. */
export const untranslated = ["role"] as const;
