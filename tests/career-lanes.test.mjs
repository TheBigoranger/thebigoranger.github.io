import assert from "node:assert/strict";
import test from "node:test";
import { careerLanes } from "../src/lib/career-lanes.ts";

const graph = (...times) => careerLanes(times.map((time) => ({ time })));
const columns = ({ lanes }) => lanes.map((lane) => lane.column);
const rows = (lane) => lane.pieces.map((piece) => piece.below).sort((a, b) => a - b);

test("activities that follow each other share the trunk", () => {
  const { lanes, columns: count } = graph("Dec 2026 - Present", "Sep 2020 - Jun 2021", "Aug 2016 - Jun 2020");
  assert.equal(count, 1);
  assert.deepEqual(lanes.map(rows), [[-1], [0], [1]]);
});

test("parallel activities get their own columns, the latest start next to the trunk", () => {
  const career = graph(
    "Dec 2026 - Present",
    "Sep 2024 - Dec 2026",
    "Jan 2022 - Dec 2026",
    "Sep 2021 - Dec 2026",
    "Sep 2021 - Dec 2026",
  );
  assert.deepEqual(columns(career), [0, 1, 2, 3, 0]);
  // From the segment under its own row up to the row where it ended.
  assert.deepEqual(career.lanes.map(rows), [[-1], [0, 1], [0, 1, 2], [0, 1, 2, 3], [0, 1, 2, 3]]);
  // Began with the trunk activity below it, and ended when the first one began: node to node.
  assert.equal(career.lanes[3].pieces[0].d, "M3.5 100C3.5 50 0.5 50 0.5 0");
  assert.equal(career.lanes[3].pieces.at(-1).d, "M0.5 100C0.5 50 3.5 50 3.5 0");
});

test("a column is reused, and one lane merges below the point where the next branches", () => {
  const career = graph("Sep 2020 - Jun 2021", "Jan 2020 - Mar 2020", "Sep 2019 - Dec 2019", "Aug 2016 - Jun 2020");
  assert.deepEqual(columns(career), [0, 1, 1, 0]);
  const between = career.lanes.flatMap((lane) => lane.pieces.filter((piece) => piece.below === 1));
  assert.deepEqual(between.map((piece) => piece.d), [
    "M0.5 50C0.5 25 1.5 25 1.5 0",
    "M1.5 100C1.5 75 0.5 75 0.5 50",
    "M0.5 100V0",
  ]);
});

test("an open activity beside the trunk runs past the first row", () => {
  const { lanes } = graph("Jan 2025 - May 2025", "Jan 2024 - Present", "Jan 2023 - Jan 2025");
  assert.deepEqual(columns({ lanes }), [0, 1, 0]);
  assert.deepEqual(rows(lanes[1]), [-1, 0, 1]);
});

test("an empty list has no lanes", () => {
  assert.deepEqual(careerLanes([]).lanes, []);
});
