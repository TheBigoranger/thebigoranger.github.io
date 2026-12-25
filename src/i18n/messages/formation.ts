import { defineMessages } from "../define-messages.ts";

/** Text of the formation simulation. */
export const formation = defineMessages({
  en: {
    stage: "Simulation: six agents follow a leader around a round obstacle that none of them can enter.",
    agentHandle: (number: number, total: number) => `Agent ${number} of ${total}. Move it with the arrow keys.`,
    leaderHandle: "Leader. Move it with the arrow keys.",
    invite: "Drag the leader or any agent.",
    pause: "Pause",
    run: "Run",
    reset: "Reset",
  },
  zh: {
    stage: "仿真：六个智能体跟随一个领导者运动，途中绕开一个它们都无法进入的圆形障碍物。",
    agentHandle: (number, total) => `智能体 ${number}（共 ${total} 个）。可用方向键移动。`,
    leaderHandle: "领导者。可用方向键移动。",
    invite: "拖动领导者或任意一个智能体。",
    pause: "暂停",
    run: "运行",
    reset: "重置",
  },
});
