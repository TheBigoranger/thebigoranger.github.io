import { modelsMetaByBaseName, type ModelMeta } from "../../data/3Dmodels.ts";
import type { Locale } from "../locales.ts";
import { chineseText } from "./chinese-text.ts";

/** Keyed by `name`, the file name without its extension. */
const modelTexts: Record<string, Pick<ModelMeta, "title" | "description">> = {
  snowboard_vise: {
    title: "单板滑雪板台钳",
    description: "夹在桌边的支架，让单板滑雪板侧立固定，方便修刃和打蜡。一套需要两个，所以要打印两份。每个支架需要一颗 M8 热熔螺母和一颗 M8 螺丝，需自行购买。尺寸为 218 x 200 x 18 mm，板槽宽 11 mm，夹口最大 70 mm。",
  },
  TM_Assembly: {
    title: "《殖民火星》玩家面板收纳架（组装图）",
    description: "桌游《殖民火星》（Terraforming Mars）的玩家面板收纳架，由两块半底板和一块前面板组成，组装后尺寸为 224 x 164 x 4.5 mm。它改编自 Sean Parsons 的设计。我把底板拆成了两半，这样用 220 x 220 mm 的打印床也能打印。点击“爆炸图”可以把零件分开查看。",
  },
  TM_BasePlate_half: {
    title: "《殖民火星》收纳架的半块底板",
    description: "桌游《殖民火星》（Terraforming Mars）玩家面板收纳架的半块底板。需要打印两份，两块沿燕尾边拼接。单块尺寸为 224 x 85.5 x 4 mm，旋转约 45 度后可以放进 220 x 220 mm 的打印床。",
  },
  TM_FrontPlate: {
    title: "《殖民火星》收纳架的前面板",
    description: "桌游《殖民火星》（Terraforming Mars）玩家面板收纳架的前面板，放在拼好的底板边框内。六个浅槽用来放小格片，格片文件在 Printables 页面。尺寸为 220 x 160 x 3 mm，打印机需要能打满 220 mm。",
  },
};

const tags = {
  Sports: "运动",
  "Board Game": "桌游",
  Others: "其他",
};

/** The tag stays in English, because the browser groups by it; see `localizeTag`. */
export function localizeModel(meta: ModelMeta): ModelMeta {
  return { ...meta, ...chineseText(modelTexts, meta.name) };
}

/** The details of a model file, or `undefined` if `src/data` has none. */
export function getModelMeta(baseName: string, locale: Locale): ModelMeta | undefined {
  const meta: ModelMeta | undefined = modelsMetaByBaseName[baseName];
  return meta && locale === "zh" ? localizeModel(meta) : meta;
}

export function localizeTag(tag: string, locale: Locale): string {
  return locale === "en" ? tag : chineseText(tags, tag);
}
