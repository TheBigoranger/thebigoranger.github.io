import { modelsMetaByBaseName, type ModelMeta } from "../../data/3Dmodels.ts";
import type { Locale } from "../locales.ts";
import { chineseText } from "./chinese-text.ts";

/** Keyed by `name`, the file name without its extension. */
const modelTexts: Record<string, Pick<ModelMeta, "title" | "description">> = {
  snowboard_vise: {
    title: "单板滑雪板台钳",
    description: "一款紧凑型台钳，专为单板滑雪板的修整和打蜡而设计，可牢固夹持在标准工作台上。",
  },
  TM_FrontPlate: {
    title: "桌游《殖民火星》（Terraforming Mars）的前面板",
    description: "桌游《殖民火星》（Terraforming Mars）玩家面板收纳架的前面板。",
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
