export type ModelLink = {
  label: string
  url: string
}

export type AssemblyPart = {
  /** File in `public/3Dmodels/`. */
  file: string
  /** Millimetres, applied after `rotation`. */
  position: [number, number, number]
  /** Quaternion x, y, z, w. */
  rotation: [number, number, number, number]
  /** How far the part moves in the exploded view, in millimetres. */
  explode: [number, number, number]
}

export type ModelMeta = {
  /** Base name only, no extension */
  name: string
  title?: string
  description?: string
  modelLinks?: ModelLink[]
  /** Sidebar group. Models without one go under "Others". */
  tag?: string
  /** Set for an assembly of other model files, which has no file of its own. The part on top comes last. */
  parts?: AssemblyPart[]
}

const terraformingMarsLinks: ModelLink[] = [
  { label: "Printables", url: "https://www.printables.com/model/1521160-terraforming-mars-player-mat-organizer-for-smaller" },
  { label: "Printables (Sean Parsons)", url: "https://www.printables.com/model/529082-terraforming-mars-player-mat-organizer" },
]

export const modelsMeta: ModelMeta[] = [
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
      { file: "TM_BasePlate_half.STL", position: [0, 0, 5.5], rotation: [1, 0, 0, 0], explode: [0, -30, 0] },
      { file: "TM_BasePlate_half.STL", position: [224, -7, 5.5], rotation: [0, 1, 0, 0], explode: [0, 30, 0] },
      { file: "TM_FrontPlate.STL", position: [2, -83.5, 1.5], rotation: [0, 0, 0, 1], explode: [0, 0, 50] },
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

