import { defineMessages } from "../define-messages.ts";

/** Text of the pages about team projects, keyed by project slug. All of them share `TeamProject.astro`. */
export const teamProjects = defineMessages({
  en: {
    "hacker-fab": {
      role: "Graduate Student Lead",
      period: "Sep 2024 – Dec 2026",
      photo: "Resolution test patterns made with the team's lithography stepper, seen under a microscope.",
      about: {
        heading: "What the team does",
        text: "Irvine Hacker Fab is the UC Irvine chapter of Hacker Fab, a network of student labs that started at Carnegie Mellon University. Commercial chipmaking tools cost far more than a student group can pay, so the team designs its own, builds them from affordable parts, and publishes the designs for others to copy.",
      },
      parts: {
        heading: "The tools",
        items: [
          {
            name: "Lithography stepper",
            text: "Projects a pattern through a microscope objective onto a coated wafer. A three-axis stage positions the wafer. It has patterned 5-micron features on silicon.",
            photo: "Lithography stepper with its projector, objective, and three-axis stage",
          },
          {
            name: "Spin coater",
            text: "Spreads photoresist into a thin, even film. The first version reached 2,000 rpm for less than $100 in parts. The second adds an encoder and a touchscreen.",
            photo: "Second version of the spin coater, with a printed housing and a touchscreen",
          },
          {
            name: "Tube furnace",
            text: "Heats wafers for steps such as oxide growth. A thermocouple and a controller hold the temperature. It reached about 840 °C in tests.",
            photo: "Glowing tube inside the insulated tube furnace",
          },
        ],
      },
      contributions: {
        heading: "What I did",
        items: [
          "Organized the team, from its meetings to the purchasing of parts and the contact with faculty.",
          "Raised and managed funding from the UROP and Calit2 IRT programs.",
          "Mentored the student teams that designed and built the three tools.",
        ],
      },
    },
    robosub: {
      role: "Technical Advisor",
      period: "Fall 2026",
      photo: "The team's underwater vehicle, with its electronics in the clear tube.",
      about: {
        heading: "What the team does",
        text: "The Underwater Robotics Project at UC Irvine was founded in January 2026 to compete in RoboSub 2027, where vehicles complete underwater tasks without a pilot. The team starts from a BlueROV2, a remotely operated vehicle, and adds the sensors, mechanisms, and software it needs to act on its own.",
      },
      parts: {
        heading: "The vehicle",
        items: [
          {
            name: "Mechanical",
            text: "Pressure hull, frame, thruster mounts, and payload housings, all sealed against water.",
          },
          {
            name: "Electrical",
            text: "Modified BlueROV2 power distribution, with interfaces for a torpedo launcher and a grabber.",
          },
          {
            name: "Controls",
            text: "Navigation with ArduSub, MAVROS, and ROS 2 Humble, tested in the Gazebo Harmonic simulator.",
          },
          {
            name: "Perception",
            text: "Camera and sonar processing, with vision models that detect and locate the competition objects.",
          },
        ],
      },
      contributions: {
        heading: "What I did",
        items: [
          "Helped the team find its faculty advisor and prepared the first meetings with their research group.",
          "Advised the electrical team to plan its work from the BlueROV2 circuits, and the controls team on simulation with Gazebo and ROS.",
          "Guided the student leads on their funding proposal and its schedule.",
        ],
      },
    },
  },
  zh: {
    "hacker-fab": {
      role: "学生负责人（研究生）",
      period: "2024 年 9 月 – 2026 年 12 月",
      photo: "显微镜下的分辨率测试图形，由团队自制的步进光刻机制作。",
      about: {
        heading: "团队在做什么",
        text: "Irvine Hacker Fab 是 Hacker Fab 在加州大学尔湾分校的分部。Hacker Fab 是一个学生实验室网络，发源于卡内基梅隆大学。商用芯片制造设备的价格远超学生团队的承受能力，因此团队自行设计设备，用便宜的零件制造，并公开设计供他人复制。",
      },
      parts: {
        heading: "自制设备",
        items: [
          {
            name: "步进光刻机",
            text: "通过显微物镜将图形投影到涂胶的晶圆上，晶圆由三轴位移台定位。已在硅片上制作出 5 微米的图形。",
            photo: "步进光刻机，可见投影光机、物镜和三轴位移台",
          },
          {
            name: "旋涂机",
            text: "将光刻胶甩成均匀的薄膜。第一版零件成本不到 100 美元，转速达到 2000 转/分；第二版增加了编码器和触摸屏。",
            photo: "第二版旋涂机，带有 3D 打印外壳和触摸屏",
          },
          {
            name: "管式炉",
            text: "加热晶圆，用于氧化层生长等工艺，由热电偶和控制器保持温度。测试中达到约 840 °C。",
            photo: "保温层中发光的管式炉炉管",
          },
        ],
      },
      contributions: {
        heading: "我的工作",
        items: [
          "组织团队运作，包括会议、零件采购以及与教授的联络。",
          "从 UROP 和 Calit2 IRT 项目筹集并管理经费。",
          "指导学生小组设计和制造三种设备。",
        ],
      },
    },
    robosub: {
      role: "技术顾问",
      period: "2026 年秋季",
      photo: "团队的水下航行器，电子设备位于透明舱体内。",
      about: {
        heading: "团队在做什么",
        text: "加州大学尔湾分校水下机器人团队（Underwater Robotics Project）成立于 2026 年 1 月，目标是参加 2027 年 RoboSub 竞赛。参赛航行器须在无人操控的情况下完成水下任务。团队以遥控水下机器人 BlueROV2 为基础，加装自主运行所需的传感器、机构和软件。",
      },
      parts: {
        heading: "航行器的组成",
        items: [
          {
            name: "机械",
            text: "耐压舱、框架、推进器支架和载荷舱，全部做防水处理。",
          },
          {
            name: "电气",
            text: "改造 BlueROV2 的配电系统，并为鱼雷发射器和机械爪提供接口。",
          },
          {
            name: "控制",
            text: "使用 ArduSub、MAVROS 和 ROS 2 Humble 实现导航，并在 Gazebo Harmonic 仿真器中测试。",
          },
          {
            name: "感知",
            text: "处理摄像头和声呐数据，用视觉模型检测并定位竞赛目标。",
          },
        ],
      },
      contributions: {
        heading: "我的工作",
        items: [
          "协助团队找到指导教授，并筹备与该课题组的首次会面。",
          "建议电气小组从 BlueROV2 的电路入手制定计划，并就 Gazebo 与 ROS 仿真向控制小组提供建议。",
          "指导学生负责人撰写经费申请并安排进度。",
        ],
      },
    },
  },
});
