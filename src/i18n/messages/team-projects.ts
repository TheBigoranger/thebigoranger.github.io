import { defineMessages } from "../define-messages.ts";

/** Text of the pages about team projects, keyed by project slug. All of them share `TeamProject.astro`. */
export const teamProjects = defineMessages({
  en: {
    "hacker-fab": {
      role: "Graduate Student Lead",
      period: "Sep 2024 – Dec 2026",
      photo: "Resolution test patterns made with the team's lithography stepper, seen under a microscope.",
      about: {
        heading: "About the team",
        text: "Irvine Hacker Fab is the UC Irvine chapter of Hacker Fab, a network of student labs that started at Carnegie Mellon University. Commercial chipmaking tools are far beyond a student budget, so the team designs and builds its own from affordable parts and publishes the designs.",
        photo: "Group photo with the team's poster at UC Irvine's Winter Design Review, March 2025.",
      },
      parts: {
        heading: "The tools",
        items: [
          {
            name: "Lithography stepper",
            text: "Projects a pattern through a microscope objective onto a photoresist-coated wafer on a three-axis stage. It has patterned 5-micron features on silicon.",
            photo: "Lithography stepper with its projector, objective, and three-axis stage",
          },
          {
            name: "Spin coater",
            text: "Spreads photoresist into a thin, even film. The first version cost less than $100 in parts and reached 2,000 rpm. The second has an encoder and a touchscreen.",
            photo: "Second version of the spin coater, with a printed housing and a touchscreen",
          },
          {
            name: "Tube furnace",
            text: "Heats wafers for steps such as oxide growth, with a thermocouple and a controller to hold the temperature. It has reached about 840 °C.",
            photo: "Glowing tube inside the insulated tube furnace",
          },
        ],
      },
      gallery: {
        heading: "In the lab",
        captions: [
          "A piece of silicon wafer patterned with the \"Zot Fab\" logo.",
          "The same logo from a later run, under a microscope.",
          "Inside the second spin coater, with its touchscreen, belt drive, and wiring.",
        ],
      },
      contributions: {
        heading: "My role",
        items: [
          "Organized the team, including its meetings, parts orders, and contact with faculty.",
          "Raised and managed funding from UROP and Calit2 IRT.",
          "Mentored the students who designed and built the tools.",
        ],
      },
    },
    robosub: {
      role: "Technical Advisor",
      period: "Fall 2026",
      photo: "The team's underwater vehicle, with its electronics in the clear tube.",
      about: {
        heading: "About the team",
        text: "The Underwater Robotics Project was founded at UC Irvine in January 2026 to compete in RoboSub 2027, where vehicles complete underwater tasks without a pilot. The team starts from a BlueROV2, which is normally driven by remote control, and adds the sensors, mechanisms, and software to run it autonomously.",
        photo: "The team in fall 2026.",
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
        heading: "My role",
        items: [
          "Helped the team find a faculty advisor and prepared the first meetings with the advisor's research group.",
          "Advised the electrical team to start from the BlueROV2 circuits, and the controls team to simulate with Gazebo and ROS.",
          "Guided the student leads through their funding proposal and its deadlines.",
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
        heading: "团队简介",
        text: "Irvine Hacker Fab 是 Hacker Fab 在加州大学尔湾分校的分部。Hacker Fab 是一个学生实验室网络，发源于卡内基梅隆大学。商用芯片制造设备远超学生团队的预算，所以团队用便宜的零件自行设计和制造，并公开设计。",
        photo: "与团队海报的合影，摄于 2025 年 3 月加州大学尔湾分校的 Winter Design Review。",
      },
      parts: {
        heading: "自制设备",
        items: [
          {
            name: "步进光刻机",
            text: "通过显微物镜把图形投影到三轴位移台上的涂胶晶圆。已在硅片上制作出 5 微米的图形。",
            photo: "步进光刻机，可见投影光机、物镜和三轴位移台",
          },
          {
            name: "旋涂机",
            text: "把光刻胶甩成均匀的薄膜。第一版零件成本不到 100 美元，转速达到 2000 转/分。第二版带有编码器和触摸屏。",
            photo: "第二版旋涂机，带有 3D 打印外壳和触摸屏",
          },
          {
            name: "管式炉",
            text: "加热晶圆，用于生长氧化层等工艺，由热电偶和控制器保持温度。测试中达到过约 840 °C。",
            photo: "保温层中发光的管式炉炉管",
          },
        ],
      },
      gallery: {
        heading: "实验室照片",
        captions: [
          "带有“Zot Fab”图案的硅晶圆碎片。",
          "显微镜下的同一图案，来自后来的一次制作。",
          "第二版旋涂机内部，可见触摸屏、皮带传动和接线。",
        ],
      },
      contributions: {
        heading: "我的职责",
        items: [
          "组织团队，包括开会、采购零件和联络教授。",
          "筹集并管理 UROP 和 Calit2 IRT 经费。",
          "指导学生设计和制造设备。",
        ],
      },
    },
    robosub: {
      role: "技术顾问",
      period: "2026 年秋季",
      photo: "团队的水下航行器，电子设备位于透明舱体内。",
      about: {
        heading: "团队简介",
        text: "加州大学尔湾分校水下机器人团队（Underwater Robotics Project）成立于 2026 年 1 月，目标是参加 2027 年 RoboSub 竞赛。竞赛要求航行器在无人操控的情况下完成水下任务。团队从遥控水下机器人 BlueROV2 入手，加装传感器、机构和软件，让它自主运行。",
        photo: "团队合影，2026 年秋季。",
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
        heading: "我的职责",
        items: [
          "帮团队找到指导教授，并准备与其课题组的首次会面。",
          "建议电气小组从 BlueROV2 的电路入手，控制小组用 Gazebo 和 ROS 做仿真。",
          "指导学生负责人写经费申请、把握截止时间。",
        ],
      },
    },
  },
});
