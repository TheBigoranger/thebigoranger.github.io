export type ModelLink = {
  label: string
  url: string
}

/** Quaternion x, y, z, w. */
export type Turn = [number, number, number, number]

export type AssemblyPart = {
  /** File in `public/3Dmodels/`. */
  file: string
  /** Mesh to show instead of `file`, in the same folder: a piece of it that moves on its own, such as a snap arm. */
  mesh?: string
  /** Millimetres, applied after `rotation`. */
  position: [number, number, number]
  rotation: Turn
  /** How far the part moves in the exploded view, in millimetres. */
  explode: [number, number, number]
  /** When the part goes in, from 0. Parts with the same step move together. */
  step: number
  /** Stops on the way in, one more step for each. The same stop twice is a wait. */
  via?: [number, number, number][]
  /** Makes the part a right-hand screw along `explode`: the millimetres it moves in one turn. */
  pitch?: number
}

export type ModelMeta = {
  /** Base name only, no extension */
  name: string
  title?: string
  description?: string
  /** Picture shown under the description, a file in `public/3Dmodels/`. */
  image?: string
  imageAlt?: string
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

const stripClampLinks: ModelLink[] = [
  { label: "Printables", url: "https://www.printables.com/model/1986230-desk-edge-clamp-for-power-strips-parametric-fully" },
]

const f401CaseLinks: ModelLink[] = [
  { label: "Printables", url: "https://www.printables.com/model/1980029-snap-fit-case-for-stm32f401-mini-board-usb-c" },
]

// The lid comes down until its hooks touch the rim. The arms bend in, slide down the wall and spring out at the end.
// `lean` is the sideways way of a hook, in millimetres; the roof of the lid has none.
const lidWay = (lean: number): AssemblyPart["via"] => [[0, 0, 10.8], [0, lean, 9.7], [0, lean, 0]]

// The shoe is lifted over the arm of the clamp, moved in, and lowered into its slot. Then the screw turns
// into the nut until it meets the shoe, and lifts it.
const shoeWay: AssemblyPart["via"] = [[50, 0, 16], [0, 0, 16], [0, 0, -13], [0, 0, -13]]
const screwWay: AssemblyPart["via"] = [[0, 0, -26], [0, 0, -13]]

export const modelsMeta: ModelMeta[] = [
  {
    name: "F401Case_Assembly",
    title: "Snap-fit case for an STM32F401 board, assembled",
    tag: "Electronics",
    description:
      "A two-part case for an STM32F401CCU6 \"STM32 Mini F401\" board with USB-C and its headers soldered on. Small jaws in the base grip the outer pins, and four snap arms hold the lid, without screws or glue. Closed, it measures 62 x 33 x 21.6 mm. The SolidWorks model is parametric. For another board with two rows of pins, enter the sizes in the picture as you measured them. I printed and assembled the size shown here, and I only checked other sizes in CAD. I designed it with the help of AI.",
    image: "F401Case_measure.webp",
    imageAlt: "Sizes to measure, with the values of these files in millimetres: BoardL 56, BoardW 22, BoardT 1.6, PinH 8.5, PartH 5, UsbH 1.6, RowGap 17.8 and 22 pins in each row. PinH goes from the underside of the board to the tips of the pins, PartH is the tallest part on top, and UsbH is the middle of the USB port above the board.",
    modelLinks: f401CaseLinks,
    // The CAD model has Z up.
    turn: [-0.70710678, 0, 0, 0.70710678],
    parts: [
      { file: "F401Case_Base.STL", position: [0, 0, 7.5], rotation: [0, 0, 0, 1], explode: [0, 0, 0], step: 0 },
      { file: "F401Case_Board.STL", position: [-0.75, 0, 9.975], rotation: [0, 0, 0, 1], explode: [0, 0, 22], step: 0 },
      { file: "F401Case_Lid.STL", mesh: "motion/F401Case_Lid_shell.STL", position: [0, 0, 17.65], rotation: [0, 0, 0, 1], explode: [0, 0, 45], step: 1, via: lidWay(0) },
      { file: "F401Case_Lid.STL", mesh: "motion/F401Case_Lid_arms_left.STL", position: [0, 12.855, 11.5], rotation: [0, 0, 0, 1], explode: [0, 0, 45], step: 1, via: lidWay(-0.46) },
      { file: "F401Case_Lid.STL", mesh: "motion/F401Case_Lid_arms_right.STL", position: [0, -12.855, 11.5], rotation: [0, 0, 0, 1], explode: [0, 0, 45], step: 1, via: lidWay(0.46) },
    ],
  },
  {
    name: "F401Case_Base",
    title: "Base of the STM32F401 case",
    tag: "Electronics",
    description:
      "Base of the STM32F401 case. The board sits on four posts, and jaws at both ends grip the outer pins. It measures 62 x 33 x 15 mm. Print it floor down, as the file is turned. It needs no supports.",
    modelLinks: f401CaseLinks,
    turn: [-0.70710678, 0, 0, 0.70710678],
  },
  {
    name: "F401Case_Lid",
    title: "Lid of the STM32F401 case",
    tag: "Electronics",
    description:
      "Lid of the STM32F401 case, with four snap arms that click into the base. It measures 62 x 33 x 18.2 mm. Print it roof down, as the file is turned. It needs no supports.",
    modelLinks: f401CaseLinks,
    turn: [-0.70710678, 0, 0, 0.70710678],
  },
  {
    name: "F401Case_Board",
    title: "Simplified STM32F401 board, not for printing",
    tag: "Electronics",
    description:
      "A simplified board that shows how the real one sits in the STM32F401 case. Do not print it.",
    modelLinks: f401CaseLinks,
    turn: [-0.70710678, 0, 0, 0.70710678],
  },
  {
    name: "PuzzleFrame_Assembly",
    title: "Photo or puzzle frame, assembled",
    tag: "Home",
    description:
      "A desk frame for a photo or a small jigsaw puzzle, held together without screws or glue. The back panel goes in behind the picture, two keys slide across it and snap open on the far side of the bezel, and two feet push on from below and lean the frame back 12 degrees. This size fits a picture of 87 x 110 mm that is 3 mm thick. The SolidWorks model is parametric. For another picture or photo paper, enter its width W, height H and thickness T in mm, and the file adds the clearance. For a 4 x 6 inch photo that is 102, 152 and about 0.25. Any clear sheet counts in T. I have only printed the size shown here, and I checked a range of other sizes in CAD. I designed it with the help of AI.",
    image: "PuzzleFrame_measure.webp",
    imageAlt: "Sizes to measure, with the picture size these files fit, in millimetres: W 87 and H 110 are the width and height of the picture, seen from behind. T 3 is the thickness of the picture with any clear sheet or card, in front of the back panel.",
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
    name: "StripClamp_Assembly",
    title: "Desk edge clamps for a power strip, assembled",
    tag: "Home",
    description:
      "Two clamps that hold a power strip upright on the edge of a desk with a steel rail under it, without drilling or glue. They do not work on a desk without a rail. The viewer leaves out the strip and the desk. In each clamp a printed screw turns in a printed nut and pushes a shoe up against the bottom of the rail, and a shoulder on the shoe sits behind the rail. This size fits a strip of 133 x 44.5 x 43 mm. The SolidWorks model is parametric. To fit another strip or desk, enter the seven sizes in the picture as you measured them, and the file adds the clearance. If only StripL or RailW is different, these STL files still fit. I printed this size and use it on my own desk, but I have not load-tested it. I designed it with the help of AI.",
    image: "StripClamp_measure.webp",
    imageAlt: "Sizes to measure, with the values of these files in millimetres: StripL 133, StripW 44.5, StripH 43, DeskT 13, RailH 15, RailIn 20 and RailW 15.5. RailH goes from the underside of the board to the bottom of the rail, and RailIn from the desk edge to the inner face of the rail.",
    modelLinks: stripClampLinks,
    // The CAD model has Z up.
    turn: [-0.70710678, 0, 0, 0.70710678],
    // The two sets are 130.9 mm apart, the length of the strip less 2 mm.
    parts: [
      { file: "StripClamp_Left.STL", position: [10.5, 15, 55.7], rotation: [0.70710678, 0, 0, 0.70710678], explode: [0, 0, 0], step: 0 },
      { file: "StripClamp_Right.STL", position: [10.5, 115.9, 55.7], rotation: [0, 0.70710678, 0.70710678, 0], explode: [0, 0, 0], step: 0 },
      { file: "StripClamp_Nut.STL", position: [0, 0, 1], rotation: [0, 0, 0, 1], explode: [0, 0, 18], step: 0 },
      { file: "StripClamp_Nut.STL", position: [0, 130.9, 1], rotation: [0, 0, 0, 1], explode: [0, 0, 18], step: 0 },
      { file: "StripClamp_Shoe.STL", position: [7, 7, 21], rotation: [0.70710678, 0, 0, 0.70710678], explode: [50, 0, 0], step: 0, via: shoeWay },
      { file: "StripClamp_Shoe.STL", position: [7, 137.9, 21], rotation: [0.70710678, 0, 0, 0.70710678], explode: [50, 0, 0], step: 0, via: shoeWay },
      { file: "StripClamp_Screw.STL", position: [0, 0, -18], rotation: [0, 0, 0, 1], explode: [0, 0, -39], step: 2, via: screwWay, pitch: 4 },
      { file: "StripClamp_Screw.STL", position: [0, 130.9, -18], rotation: [0, 0, 0, 1], explode: [0, 0, -39], step: 2, via: screwWay, pitch: 4 },
    ],
  },
  {
    name: "StripClamp_Left",
    title: "Left clamp for a power strip",
    tag: "Home",
    description:
      "Left clamp of the pair that holds a power strip on the edge of a desk. It hooks over the desk, the strip sits in the cradle on top, and the lower arm takes the nut and the screw. It measures 72 x 119.4 x 30 mm. Print it on its side, as the file is turned, with supports.",
    modelLinks: stripClampLinks,
  },
  {
    name: "StripClamp_Right",
    title: "Right clamp for a power strip",
    tag: "Home",
    description:
      "Right clamp of the pair, a mirror image of the left one. It measures 72 x 119.4 x 30 mm. Print it on its side, as the file is turned, with supports.",
    modelLinks: stripClampLinks,
  },
  {
    name: "StripClamp_Shoe",
    title: "Shoe of the power strip clamp",
    tag: "Home",
    description:
      "Shoe between the screw and the rail under the desk. Print two. The flat part presses on the bottom of the rail, the shoulder sits behind the rail, and the tongue slides in a slot in the clamp so that the shoe does not turn. It measures 26 x 44 x 14 mm. Print it on its side, as the file is turned, with support under the tongue.",
    modelLinks: stripClampLinks,
  },
  {
    name: "StripClamp_Screw",
    title: "Screw of the power strip clamp",
    tag: "Home",
    description:
      "Printed screw with a hex head, turned by hand from below. Print two, standing on the head. It measures 27 x 30.3 x 45 mm. Keep supports out of the thread.",
    modelLinks: stripClampLinks,
  },
  {
    name: "StripClamp_Nut",
    title: "Nut of the power strip clamp",
    tag: "Home",
    description:
      "Printed nut that drops into the hex pocket of the clamp. Print two. It measures 21 x 24.2 x 12.5 mm. Keep supports out of the thread.",
    modelLinks: stripClampLinks,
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
    // The mat lies flat on the table, and the CAD model has Z up.
    turn: [-0.70710678, 0, 0, 0.70710678],
    // The dovetail teeth lock the halves in every direction but Z, so the second one comes down onto the first.
    parts: [
      { file: "TM_BasePlate_half.STL", position: [0, 0, 5.5], rotation: [1, 0, 0, 0], explode: [0, 0, 0], step: 0 },
      { file: "TM_BasePlate_half.STL", position: [224, -7, 5.5], rotation: [0, 1, 0, 0], explode: [0, 0, 30], step: 0 },
      { file: "TM_FrontPlate.STL", position: [2, -83.5, 1.5], rotation: [0, 0, 0, 1], explode: [0, 0, 60], step: 1 },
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

