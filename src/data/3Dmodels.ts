export type ModelLink = {
  label: string
  url: string
}

/** Quaternion x, y, z, w. */
export type Turn = [number, number, number, number]

export type AssemblyPart = {
  /** File in `public/3Dmodels/`. */
  file: string
  /** Millimetres, applied after `rotation`. */
  position: [number, number, number]
  rotation: Turn
  /** How far the part moves in the exploded view, in millimetres. */
  explode: [number, number, number]
  /** When the part goes in, from 0. Parts with the same step move together. */
  step: number
}

export type ModelMeta = {
  /** Base name only, no extension */
  name: string
  title?: string
  description?: string
  modelLinks?: ModelLink[]
  /** Sidebar group. Models without one go under "Others". */
  tag?: string
  /** Set for an assembly of other model files, which has no mesh of its own. */
  parts?: AssemblyPart[]
  /** Makes the whole model stand in the viewer as it does in use, with Y up. */
  turn?: Turn
}

const terraformingMarsLinks: ModelLink[] = [
  { label: "Printables", url: "https://www.printables.com/model/1521160-terraforming-mars-player-mat-organizer-for-smaller" },
  { label: "Printables (Sean Parsons)", url: "https://www.printables.com/model/529082-terraforming-mars-player-mat-organizer" },
]

const puzzleFrameLinks: ModelLink[] = [
  { label: "Printables", url: "https://www.printables.com/model/1982151-snap-together-photo-or-puzzle-frame-parametric" },
]

export const modelsMeta: ModelMeta[] = [
  {
    name: "PuzzleFrame_Assembly",
    title: "Photo or puzzle frame, assembled",
    tag: "Home",
    description:
      "A desk frame for a photo or a small jigsaw puzzle, held together without screws or glue. The back panel goes in behind the picture, two keys slide across it and snap open on the far side of the bezel, and two feet push on from below and lean the frame back 12 degrees. This size takes a picture of 87 x 109.8 mm, up to 2.9 mm thick. The SolidWorks model is parametric: W, H and T (width, height and thickness of the picture) set the size of the frame. I designed it with the help of AI.",
    modelLinks: puzzleFrameLinks,
    // 12 degrees back, which puts the feet flat on the table.
    turn: [-0.10452846, 0, 0, 0.9945219],
    parts: [
      { file: "PuzzleFrame_Bezel.STL", position: [54, -65.4, 0], rotation: [0, 1, 0, 0], explode: [0, 0, 0], step: 0 },
      { file: "PuzzleFrame_Back.STL", position: [43.82, -55.22, -5.5], rotation: [0, 1, 0, 0], explode: [0, 0, -60], step: 0 },
      { file: "PuzzleFrame_Key.STL", position: [53.1, 20.15, -8.4], rotation: [0, 1, 0, 0], explode: [110, 0, 0], step: 1 },
      { file: "PuzzleFrame_Key.STL", position: [53.1, -34.75, -8.4], rotation: [0, 1, 0, 0], explode: [110, 0, 0], step: 1 },
      { file: "PuzzleFrame_Foot.STL", position: [31.36, -44.4, 14], rotation: [0.70710678, 0, -0.70710678, 0], explode: [0, -38, 0], step: 2 },
      { file: "PuzzleFrame_Foot.STL", position: [-17.36, -44.4, 14], rotation: [0.70710678, 0, -0.70710678, 0], explode: [0, -38, 0], step: 2 },
    ],
  },
  {
    name: "PuzzleFrame_Bezel",
    title: "Bezel of the photo or puzzle frame",
    tag: "Home",
    description:
      "Front of the photo frame. The picture lies inside it, face down, behind a window of 82.4 x 105.2 mm. It measures 108 x 130.8 x 16.2 mm. Print it face down, as the file is turned. It needs no supports.",
    modelLinks: puzzleFrameLinks,
  },
  {
    name: "PuzzleFrame_Back",
    title: "Back panel of the photo or puzzle frame",
    tag: "Home",
    description:
      "Back panel of the photo frame. It goes behind the picture, and the two keys hold it there. It measures 87.6 x 110.4 x 2.6 mm.",
    modelLinks: puzzleFrameLinks,
  },
  {
    name: "PuzzleFrame_Key",
    title: "Sliding key of the photo or puzzle frame",
    tag: "Home",
    description:
      "Key that locks the back panel of the photo frame. Print two. It slides through the slots in both sides of the bezel, and its two arms snap open on the far side. Pinch the arms to pull it out again. It measures 107 x 14.6 x 4.4 mm. Print it flat with 100% infill, because the arms bend.",
    modelLinks: puzzleFrameLinks,
  },
  {
    name: "PuzzleFrame_Foot",
    title: "Foot of the photo or puzzle frame",
    tag: "Home",
    description:
      "Foot of the photo frame. Print two. Each one pushes into a slot under the bezel, with the short end to the front, and they lean the frame back 12 degrees. It measures 68 x 30.4 x 14 mm. Print it on its side, as the file is turned.",
    modelLinks: puzzleFrameLinks,
    // The long flat face down.
    turn: [0, 0, -0.9945219, 0.10452846],
  },
  {
    name: "snowboard_vise",
    title: "Snowboard Vise",
    tag: "Sports",
    description:
      "A stand that clamps to the edge of a table and holds a snowboard on its side edge for tuning and waxing. You need two, so print it twice. Each stand takes one M8 heat-set insert and one M8 screw, which are not included. It measures 218 x 200 x 18 mm, the board slot is 11 mm wide, and the clamp opens to 70 mm.",
    modelLinks: [
      { label: "Printables", url: "https://www.printables.com/model/1149018-snowboard-vise" },
    ],
  },
  {
    name: "TM_Assembly",
    title: "Terraforming Mars player mat organizer, assembled",
    tag: "Board Game",
    description:
      "The player mat organizer for the board game Terraforming Mars, put together from two base plate halves and one front plate. Assembled, it measures 224 x 164 x 5.5 mm. It is a remix of Sean Parsons' organizer. I split the base plate in two so that it prints on a 220 x 220 mm bed. Press Explode to pull the parts apart.",
    modelLinks: terraformingMarsLinks,
    parts: [
      { file: "TM_BasePlate_half.STL", position: [0, 0, 5.5], rotation: [1, 0, 0, 0], explode: [0, -30, 0], step: 0 },
      { file: "TM_BasePlate_half.STL", position: [224, -7, 5.5], rotation: [0, 1, 0, 0], explode: [0, 30, 0], step: 0 },
      { file: "TM_FrontPlate.STL", position: [2, -83.5, 1.5], rotation: [0, 0, 0, 1], explode: [0, 0, 50], step: 1 },
    ],
  },
  {
    name: "TM_BasePlate_half",
    title: "Base plate half for Terraforming Mars",
    tag: "Board Game",
    description:
      "Half of the base plate of the Terraforming Mars player mat organizer. Print two copies, which join along a dovetail edge. Each half measures 224 x 85.5 x 5.5 mm, so turn it about 45 degrees to fit it on a 220 x 220 mm bed.",
    modelLinks: terraformingMarsLinks,
  },
  {
    name: "TM_FrontPlate",
    title: "Front plate for Terraforming Mars",
    tag: "Board Game",
    description:
      "Front plate of the Terraforming Mars player mat organizer. It sits inside the rim of the joined base plate. Its six shallow recesses hold the small grids from the Printables page. It measures 220 x 160 x 3 mm, so the printer has to reach the full 220 mm.",
    modelLinks: terraformingMarsLinks,
  },
]

/** Lookup by base filename */
export const modelsMetaByBaseName: Record<string, ModelMeta> =
  Object.fromEntries(modelsMeta.map((m) => [m.name, m]))

