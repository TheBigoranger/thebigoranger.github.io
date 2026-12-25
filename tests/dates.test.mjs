import assert from "node:assert/strict";
import test from "node:test";
import { parsePeriod, sortByPeriod } from "../src/lib/dates.ts";

const titles = (items) => items.map((item) => item.title);

test("a period has a start and an end, and a single date is both", () => {
  assert.deepEqual(parsePeriod("Sep 2021 - Dec 2026"), {
    start: Date.parse("Sep 2021"),
    end: Date.parse("Dec 2026"),
  });
  assert.deepEqual(parsePeriod("May 2026"), { start: Date.parse("May 2026"), end: Date.parse("May 2026") });
  assert.equal(parsePeriod("Dec 2026 - Present").end, Number.POSITIVE_INFINITY);
});

test("sorting puts the latest first, keeps ties in order and leaves the input alone", () => {
  const items = [
    { title: "old", time: "Jan 2020 - Mar 2020" },
    { title: "tie A", time: "Sep 2024 - Dec 2026" },
    { title: "tie B", time: "Jan 2022 - Dec 2026" },
    { title: "current", time: "Dec 2026 - Present" },
  ];
  assert.deepEqual(titles(sortByPeriod(items, "end")), ["current", "tie A", "tie B", "old"]);
  assert.deepEqual(titles(sortByPeriod(items, "start")), ["current", "tie A", "tie B", "old"]);
  assert.equal(items[0].title, "old");
});
