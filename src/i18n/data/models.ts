import { modelsMetaByBaseName, type ModelMeta } from "../../data/3Dmodels.ts";
import type { Locale } from "../locales.ts";
import { chineseText } from "./chinese-text.ts";

/** Keyed by `name`, the file name without its extension. Titles stay in English, like the file names. */
const modelTexts: Record<string, Pick<ModelMeta, "description" | "imageAlt">> = {
  snowboard_vise: {
    description: "夹在桌边的支架，让单板滑雪板侧立固定，方便修刃和打蜡。一套需要两个，所以要打印两份。每个支架需要一颗 M8 热熔螺母和一颗 M8 螺丝，需自行购买。尺寸为 218 x 200 x 18 mm，板槽宽 11 mm，夹口最大 70 mm。",
  },
  F401Case_Assembly: {
    description: "STM32F401CCU6“STM32 Mini F401”开发板的外壳，板子带 USB-C 接口，排针已经焊好。外壳分底座和上盖两件，不用螺丝和胶水：底座里的小夹爪夹住两端的排针，上盖靠四个卡扣臂固定。合上后尺寸为 62 x 33 x 21.6 mm。SolidWorks 模型是参数化的，要换别的双排针开发板，把图中的尺寸按实际测量值填进去。我打印并组装过这里的尺寸，其他尺寸只在 CAD 里检查过。设计过程中用了 AI 辅助。",
    imageAlt: "需要测量的尺寸和这些文件采用的数值，单位毫米：板长 BoardL 56，板宽 BoardW 22，板厚 BoardT 1.6；PinH 8.5，从板底到针尖；PartH 5，板上最高的元件；UsbH 1.6，USB 接口中心到板面的高度；两排针间距 RowGap 17.8，每排 22 针。",
  },
  F401Case_Base: {
    description: "STM32F401 外壳的底座。板子放在四个支柱上，两端的夹爪夹住最外侧的排针。尺寸为 62 x 33 x 15 mm。打印时底面朝下，文件已经按这个方向摆好，不需要支撑。",
  },
  F401Case_Lid: {
    description: "STM32F401 外壳的上盖，四个卡扣臂扣进底座。尺寸为 62 x 33 x 18.2 mm。打印时顶面朝下，文件已经按这个方向摆好，不需要支撑。",
  },
  F401Case_Board: {
    description: "简化的开发板模型，用来说明板子在 STM32F401 外壳里的位置，不需要打印。",
  },
  PuzzleFrame_Assembly: {
    description: "放在桌面上的相框，可以装照片或小幅拼图，不用螺丝和胶水。背板压在画的后面，两根滑锁横穿背板，在前框另一侧弹开卡住，两只底脚从下方推入，让相框后仰 12 度。这个尺寸适合 87 x 110 mm、厚 3 mm 的画。SolidWorks 模型是参数化的，要换别的画或相纸，把宽 W、高 H、厚 T 按毫米填进去，间隙由文件自动加上。比如 4 x 6 英寸的照片填 102、152 和大约 0.25。前面加透明片的话，T 要算上它的厚度。我只打印过这里的尺寸，另外一些尺寸只在 CAD 里检查过。设计过程中用了 AI 辅助。",
    imageAlt: "需要测量的尺寸和这些文件适合的画，单位毫米：W 87 和 H 110 是画的宽和高，从背面看；T 3 是画的厚度，包括前面的透明片或垫的卡纸，不包括背板。",
  },
  PuzzleFrame_Bezel: {
    description: "相框的前框。画面朝下放在框内，窗口为 82.4 x 105.2 mm。尺寸为 108 x 130.8 x 16.2 mm。打印时正面朝下，文件已经按这个方向摆好，不需要支撑。",
  },
  PuzzleFrame_Back: {
    description: "相框的背板，放在画的后面，由两根滑锁固定。尺寸为 87.6 x 110.4 x 2.6 mm。",
  },
  PuzzleFrame_Key: {
    description: "固定相框背板的滑锁，需要打印两根。它从前框一侧的槽口穿到另一侧，两条弹臂穿出后张开卡住。捏住弹臂就能抽出来。尺寸为 107 x 14.6 x 4.4 mm。弹臂需要弯曲，请平放打印，填充率设为 100%。",
  },
  PuzzleFrame_Foot: {
    description: "相框的底脚，需要打印两只。短的一端朝前，从下方推入前框底部的槽里，让相框后仰 12 度。尺寸为 68 x 30.4 x 14 mm。打印时侧放，文件已经按这个方向摆好。",
  },
  StripClamp_Assembly: {
    description: "一对夹具，把插线板立着固定在桌边，不用打孔和胶水，适合桌沿下方有钢管的桌子，没有钢管的桌子装不了。模型里没有画出插线板和桌子。每个夹具里，打印的螺杆在打印的螺母中转动，把压块向上顶住钢管底面，压块上的挡肩卡在钢管内侧。这个尺寸适合 133 x 44.5 x 43 mm 的插线板。SolidWorks 模型是参数化的，要适配别的插线板或桌子，把图中七个尺寸按实际测量值填进去，间隙由文件自动加上。如果只有 StripL 或 RailW 不同，这里的 STL 可以直接用。这个尺寸我已经打印出来，装在自己的桌上使用，但没有做过承重测试。设计过程中用了 AI 辅助。",
    imageAlt: "需要测量的尺寸和这些文件采用的数值，单位毫米：插线板长 StripL 133，宽 StripW 44.5，高 StripH 43；桌板厚 DeskT 13；RailH 15，从桌板底面到钢管底面；RailIn 20，从桌边到钢管内侧面；钢管宽 RailW 15.5。",
  },
  StripClamp_Left: {
    description: "插线板夹具的左侧夹体。它钩在桌边，插线板放在上面的托架里，下臂装螺母和螺杆。尺寸为 72 x 119.4 x 30 mm。打印时侧放，文件已经按这个方向摆好，需要支撑。",
  },
  StripClamp_Right: {
    description: "插线板夹具的右侧夹体，与左侧镜像对称。尺寸为 72 x 119.4 x 30 mm。打印时侧放，文件已经按这个方向摆好，需要支撑。",
  },
  StripClamp_Shoe: {
    description: "螺杆和桌下钢管之间的压块，需要打印两个。平面顶住钢管底面，挡肩卡在钢管内侧，导向舌在夹体的槽里滑动，防止压块跟着转。尺寸为 26 x 44 x 14 mm。打印时侧放，文件已经按这个方向摆好，导向舌下面需要支撑。",
  },
  StripClamp_Screw: {
    description: "打印的六角头螺杆，从下方用手拧紧，需要打印两根。打印时头部朝下立放。尺寸为 27 x 30.3 x 45 mm。螺纹里不要加支撑。",
  },
  StripClamp_Nut: {
    description: "打印的螺母，放进夹体的六角槽里，需要打印两个。尺寸为 21 x 24.2 x 12.5 mm。螺纹里不要加支撑。",
  },
  TM_Assembly: {
    description: "桌游《殖民火星》（Terraforming Mars）的玩家面板收纳架，由两块半底板和一块前面板组成，组装后尺寸为 224 x 164 x 5.5 mm。它改编自 Sean Parsons 的设计。我把底板拆成了两半，这样用 220 x 220 mm 的打印床也能打印。点击“爆炸图”可以把零件分开查看。",
  },
  TM_BasePlate_half: {
    description: "桌游《殖民火星》（Terraforming Mars）玩家面板收纳架的半块底板。需要打印两份，两块沿燕尾边拼接。单块尺寸为 224 x 85.5 x 5.5 mm，旋转约 45 度后可以放进 220 x 220 mm 的打印床。",
  },
  TM_FrontPlate: {
    description: "桌游《殖民火星》（Terraforming Mars）玩家面板收纳架的前面板，放在拼好的底板边框内。六个浅槽用来放小格片，格片文件在 Printables 页面。尺寸为 220 x 160 x 3 mm，打印机需要能打满 220 mm。",
  },
};

const tags = {
  Electronics: "电子",
  Sports: "运动",
  "Board Game": "桌游",
  Home: "家居",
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
