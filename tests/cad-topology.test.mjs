import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { BoxGeometry, CylinderGeometry } from "three";
import {
  EDGE,
  FACE,
  buildCadModel,
  placeTriangles,
} from "../src/components/three/cad-topology.ts";
import { countSteps, offsetAt, screwTurn } from "../src/components/three/motion.ts";
import { turnPart } from "../src/components/three/turn-part.ts";
import { modelsMetaByBaseName } from "../src/data/3Dmodels.ts";

const soup = (geometry) => geometry.toNonIndexed().getAttribute("position").array;
async function readStl(name) {
  const file = await readFile(new URL(`../public/3Dmodels/${name}`, import.meta.url));
  const buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
  return new STLLoader().parse(buffer).getAttribute("position").array;
}
const count = (list, type) => [...list].filter((value) => value === type).length;

function volume({ vertices, triangles }) {
  const p = (i) => vertices.subarray(triangles[i] * 3, triangles[i] * 3 + 3);
  let sum = 0;
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = [p(i), p(i + 1), p(i + 2)];
    sum +=
      a[0] * (b[1] * c[2] - b[2] * c[1]) +
      a[1] * (b[2] * c[0] - b[0] * c[2]) +
      a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  return sum / 6;
}

test("a box becomes six planes, twelve lines, and eight corners", () => {
  const { shape, closed } = buildCadModel(soup(new BoxGeometry(10, 20, 30)));
  assert.equal(closed, true);
  assert.deepEqual([...shape.face_types], Array(6).fill(FACE.plane));
  assert.deepEqual([...shape.triangles_per_face], Array(6).fill(2));
  assert.deepEqual([...shape.edge_types], Array(12).fill(EDGE.line));
  assert.equal(shape.obj_vertices.length / 3, 8);
});

test("a tessellated cylinder becomes one curved face, two caps, and two circles", () => {
  const { shape } = buildCadModel(soup(new CylinderGeometry(5, 5, 12, 48)));
  assert.equal(count(shape.face_types, FACE.cylinder), 1);
  assert.equal(count(shape.face_types, FACE.plane), 2);
  assert.deepEqual([...shape.edge_types], [EDGE.circle, EDGE.circle]);
});

test("a hexagonal prism keeps its flat sides", () => {
  const { shape } = buildCadModel(soup(new CylinderGeometry(5, 5, 12, 6)));
  assert.deepEqual([...shape.face_types], Array(8).fill(FACE.plane));
  assert.deepEqual([...shape.edge_types], Array(18).fill(EDGE.line));
});

test("an open mesh is reported, and an empty one is rejected", () => {
  assert.equal(buildCadModel([0, 0, 0, 1, 0, 0, 0, 1, 0]).closed, false);
  assert.throws(() => buildCadModel([]), /no triangles/);
});

for (const [name, size] of [
  ["snowboard_vise", [218.0487, 200, 18]],
  ["TM_FrontPlate", [220, 160, 3]],
  ["TM_BasePlate_half", [224, 85.5, 5.5]],
  ["PuzzleFrame_Bezel", [108, 130.8, 16.2]],
  ["PuzzleFrame_Back", [87.64, 110.44, 2.6]],
  ["PuzzleFrame_Key", [107, 14.6, 4.4]],
  ["PuzzleFrame_Foot", [68, 30.4193, 14]],
  ["F401Case_Base", [62, 33, 15]],
  ["F401Case_Lid", [62, 33, 18.2]],
  ["F401Case_Board", [57.5, 22, 13.35]],
  ["StripClamp_Left", [72, 119.4, 30]],
  ["StripClamp_Right", [72, 119.4, 30]],
  ["StripClamp_Shoe", [26, 44, 14]],
  ["StripClamp_Screw", [27.0215, 30.3105, 45]],
  ["StripClamp_Nut", [21.0211, 24.2487, 12.5]],
]) {
  test(`${name}.STL keeps its size and volume and is centred on 0,0,0`, async () => {
    const [positions] = placeTriangles([{ triangles: await readStl(`${name}.STL`) }]);
    const { shape, bounds, closed } = buildCadModel(positions);
    size.forEach((expected, axis) => {
      assert.ok(Math.abs(bounds.max[axis] - bounds.min[axis] - expected) < 1e-3);
      assert.ok(Math.abs(bounds.max[axis] + bounds.min[axis]) < 1e-3);
    });
    const raw = volume({ vertices: positions, triangles: positions.map((_, i) => i).slice(0, positions.length / 3) });
    assert.ok(Math.abs(volume(shape) / raw - 1) < 1e-5);
    assert.equal(closed, true);
    assert.equal([...shape.triangles_per_face].reduce((a, b) => a + b, 0), shape.triangles.length / 3);
  });
}

test("the assembled organizer has its real size, with each part in its place", async () => {
  const { parts } = modelsMetaByBaseName.TM_Assembly;
  const placed = placeTriangles(
    await Promise.all(parts.map(async (part) => ({ ...part, triangles: await readStl(part.file) }))),
  );
  [224, 164, 5.5].forEach((expected, axis) => {
    const values = placed.flatMap((part) => [...part.filter((_, i) => i % 3 === axis)]);
    const min = values.reduce((a, b) => Math.min(a, b));
    const max = values.reduce((a, b) => Math.max(a, b));
    assert.ok(Math.abs(max - min - expected) < 0.01);
    assert.ok(Math.abs(max + min) < 0.01);
  });
  // The same file, so the corners come in the same order: x, y, z becomes -x, -y, z.
  const [half1, half2, front] = placed;
  assert.ok(half1.every((value, i) => Math.abs((i % 3 === 2 ? value : -value) - half2[i]) < 0.01));
  // The front plate keeps its own orientation, in the middle of the base and 0.25 mm above centre.
  const [alone] = placeTriangles([{ triangles: await readStl("TM_FrontPlate.STL") }]);
  assert.ok(front.every((value, i) => Math.abs(value - alone[i] - (i % 3 === 2 ? 0.25 : 0)) < 0.01));
});

test("the base plate halves join straight down along the dovetail, under the front plate", () => {
  const { parts } = modelsMetaByBaseName.TM_Assembly;
  const steps = countSteps(parts);
  for (let i = 0; i <= 100; i++) {
    const [first, second, front] = parts.map((part) => offsetAt(part, steps, 1 - i / 100));
    assert.deepEqual(first, [0, 0, 0]);
    assert.deepEqual(second.slice(0, 2), [0, 0]); // sideways, the teeth would pass through each other
    assert.ok(front[2] >= second[2], `the front plate is in the base plate at ${i}%`);
  }
});

/** Smallest and largest coordinate of a part on each axis. */
const box = (part) => [0, 1, 2].map((axis) => {
  const values = [...part.filter((_, i) => i % 3 === axis)];
  return [values.reduce((a, b) => Math.min(a, b)), values.reduce((a, b) => Math.max(a, b))];
});

test("the assembled photo frame has each part in its place", async () => {
  const { parts } = modelsMetaByBaseName.PuzzleFrame_Assembly;
  const placed = placeTriangles(
    await Promise.all(parts.map(async (part) => ({ ...part, triangles: await readStl(part.file) }))),
  );
  const [bezel, back, upperKey, lowerKey, ...feet] = placed.map(box);
  const near = (value, expected) => assert.ok(Math.abs(value - expected) < 0.01, `${value}, not ${expected}`);
  const [front, rear] = [bezel[2][1], bezel[2][0]];
  near(front - rear, 16.2);

  // From the front: 2.6 mm of bezel and 2.9 mm of picture, the back panel, 0.3 mm of play, the keys.
  near(front - back[2][1], 5.5);
  for (const key of [upperKey, lowerKey]) {
    near(back[2][0] - key[2][1], 0.3);
    assert.ok(key[2][0] > rear);
  }
  // The back panel and the keys are centred, and the keys are a quarter of the picture from the middle.
  const middle = (part, axis) => (part[axis][0] + part[axis][1]) / 2;
  near(middle(back, 0), middle(bezel, 0));
  near(middle(back, 1), middle(bezel, 1));
  near(middle(upperKey, 1) - middle(bezel, 1), 109.8 / 4);
  near(middle(bezel, 1) - middle(lowerKey, 1), 109.8 / 4);
  // Exploded, the keys are out of the bezel, or the back panel would pass through them.
  assert.ok(upperKey[0][0] + parts[2].explode[0] > bezel[0][1]);
  // The feet reach past the bezel in front and behind.
  for (const [i, foot] of feet.entries()) {
    near(middle(foot, 0) - middle(bezel, 0), (i ? -1 : 1) * 0.28 * 87);
    near(foot[2][1] - front, 14);
    near(rear - foot[2][0], 37.8);
  }
});

/** Area of the faces of a part that lie on the lowest plane of the model. */
function areaOnTable(part, table) {
  let area = 0;
  for (let i = 0; i < part.length; i += 9) {
    const [a, b, c] = [part.subarray(i, i + 3), part.subarray(i + 3, i + 6), part.subarray(i + 6, i + 9)];
    if ([a, b, c].some((point) => Math.abs(point[1] - table) > 0.01)) continue;
    area += Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])) / 2;
  }
  return area;
}

test("the foot stands on its long flat face, alone and under the leaning photo frame", async () => {
  const { turn } = modelsMetaByBaseName.PuzzleFrame_Foot;
  const [foot] = placeTriangles([turnPart({ triangles: await readStl("PuzzleFrame_Foot.STL") }, turn)]);
  assert.ok(areaOnTable(foot, box(foot)[1][0]) > 970);

  const frame = modelsMetaByBaseName.PuzzleFrame_Assembly;
  const [bezel, , , , ...feet] = placeTriangles(await Promise.all(frame.parts.map(
    async (part) => turnPart({ ...part, triangles: await readStl(part.file) }, frame.turn),
  )));
  const table = box(feet[0])[1][0];
  for (const placed of feet) assert.ok(areaOnTable(placed, table) > 970);
  assert.ok(box(bezel)[1][0] > table + 1);
  // It leans back: its front, which looks along Z, looks up by 12 degrees.
  const [, y, z] = turnPart({ explode: [0, 0, 1] }, frame.turn).explode;
  assert.ok(Math.abs(Math.atan2(y, z) * 180 / Math.PI - 12) < 0.01);
});

test("the assembled power strip clamps have each part in its place", async () => {
  const { parts } = modelsMetaByBaseName.StripClamp_Assembly;
  const [left, right, nutL, nutR, shoeL, shoeR, screwL, screwR] = placeTriangles(
    await Promise.all(parts.map(async (part) => ({ ...part, triangles: await readStl(part.file) }))),
  ).map(box);
  const near = (value, expected) => assert.ok(Math.abs(value - expected) < 0.02, `${value}, not ${expected}`);
  // In the CAD model Y runs along the strip and Z is up. The two sets are 130.9 mm apart.
  for (const [a, b] of [[left, right], [nutL, nutR], [shoeL, shoeR], [screwL, screwR]]) {
    [0, 130.9, 0].forEach((shift, axis) => near(b[axis][0] - a[axis][0], shift));
  }
  // Up from the bottom of the clamp: the screw head starts 14 mm below, the nut 5 mm above, and the shoe ends 47 mm above.
  near(left[2][0] - screwL[2][0], 14);
  near(nutL[2][0] - left[2][0], 5);
  near(shoeL[2][1] - left[2][0], 47);
});

test("the snap arms of the STM32F401 case stay inside the wall until their hooks reach the pockets", async () => {
  const { parts } = modelsMetaByBaseName.F401Case_Assembly;
  const steps = countSteps(parts);
  const placed = placeTriangles(
    await Promise.all(parts.map(async (part) => ({ ...part, triangles: await readStl(part.mesh ?? part.file) }))),
  );
  const [base, board, shell] = placed.map(box);
  const near = (value, expected) => assert.ok(Math.abs(value - expected) < 0.01, `${value}, not ${expected}`);
  near(shell[2][1] - base[2][0], 21.6);
  near(board[2][0] - base[2][0], 3.3);
  // Inner face of the wall and height of its rim, in the CAD model.
  const [wall, rim, middle] = [14.3, base[2][1], (base[1][0] + base[1][1]) / 2];
  for (const i of [3, 4]) {
    for (let time = 1; time > 1 / (2 * steps); time -= 0.002) {
      const [, y, z] = offsetAt(parts[i], steps, time);
      const [, , roof] = offsetAt(parts[2], steps, time);
      near(z, roof);
      if (time < 1 / steps) continue; // the hooks spring into the pockets
      for (let k = 0; k < placed[i].length; k += 3) {
        if (placed[i][k + 2] + z < rim) assert.ok(Math.abs(placed[i][k + 1] + y - middle) < wall, `an arm is in the wall at ${time}`);
      }
    }
    assert.ok(Math.max(...box(placed[i])[1].map((y) => Math.abs(y - middle))) > wall + 0.4);
  }
});

test("a part without stops goes straight in during its own step", () => {
  const part = { explode: [0, 0, 50], step: 1 };
  assert.equal(countSteps([{ step: 0 }, part]), 2);
  assert.deepEqual([1, 0.5, 0.25, 0].map((time) => offsetAt(part, 2, time)[2]), [50, 50, 25, 0]);
});

test("the shoe of the power strip clamp goes over the arm and the nut, and the screw follows its thread", async () => {
  const { parts, turn } = modelsMetaByBaseName.StripClamp_Assembly;
  const steps = countSteps(parts);
  const [clamp, , nut, , shoe, , screw] = placeTriangles(
    await Promise.all(parts.map(async (part) => ({ ...part, triangles: await readStl(part.file) }))),
  ).map(box);
  // The lower arm, in the CAD model: its top and its free end.
  const [arm, end] = [clamp[2][0] + 18, clamp[0][0] + 49.5];
  const times = Array.from({ length: 101 }, (_, i) => 1 - i / 100);
  for (const time of times) {
    const [x, , z] = offsetAt(parts[4], steps, time);
    const beside = shoe[0][0] + x >= end;
    if (x > 0 && !beside) assert.ok(shoe[2][0] + z > Math.max(arm, nut[2][1]), `the shoe hits the clamp at ${time}`);
    // The end of the screw stays below the pad of the shoe, which is 5 mm thick.
    const top = screw[2][1] + offsetAt(parts[6], steps, time)[2];
    if (!beside) assert.ok(top < shoe[2][0] + 28.01 + z, `the screw hits the shoe at ${time}`);
  }
  // One turn for each 4 mm, clockwise from below, also after the model is turned to stand up.
  const quarter = screwTurn(parts[6], [0, 0, -1]);
  [0, 0, -Math.SQRT1_2, Math.SQRT1_2].forEach((value, i) => assert.ok(Math.abs(quarter[i] - value) < 1e-9));
  const standing = turnPart(parts[6], turn);
  assert.ok(Math.abs(screwTurn(standing, offsetAt(standing, steps, 0.2))[1]) > 0.1);
  assert.deepEqual(offsetAt(standing, steps, 0).map(Math.abs), [0, 0, 0]);
});
