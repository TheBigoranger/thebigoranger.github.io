import { defineMessages } from "../define-messages.ts";

export const notFound = defineMessages({
  en: {
    title: "404 - Page Not Found",
    heading: "Page Not Found",
    lines: ["Looks like this page went on a coffee break. ☕", "Even our smartest algorithms couldn't find it!"],
    home: "Go Home",
    back: "Go Back",
  },
  zh: {
    title: "404 - 页面不存在",
    heading: "页面不存在",
    lines: ["这个页面大概去喝咖啡了。☕", "连我们最聪明的算法也没找到它！"],
    home: "返回首页",
    back: "返回上一页",
  },
});
