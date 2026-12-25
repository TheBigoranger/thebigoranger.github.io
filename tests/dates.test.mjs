import assert from "node:assert/strict";
import test from "node:test";
import { axisYears, monthAxis, parsePeriod, placePeriod, sortByPeriod } from "../src/lib/dates.ts";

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

test("the axis runs from January of the first year to now, or to a later period", () => {
  const items = [{ time: "Aug 2016 - Jun 2020" }, { time: "Dec 2026 - Present" }];
  const until = (now) => axisYears(monthAxis(items, Date.parse(now)));
  assert.deepEqual(until("Mar 2027")[0], { year: 2016, months: 12 });
  assert.deepEqual(until("Mar 2027").at(-1), { year: 2027, months: 3 });
  assert.deepEqual(until("Dec 2026").at(-1), { year: 2026, months: 12 });
  assert.deepEqual(monthAxis([{ time: "Jan 2020 - Mar 2030" }], Date.parse("Dec 2026")), { start: 24240, end: 24363 });
});

test("a period is placed in months, with its last month and an open end on the axis", () => {
  const axis = monthAxis([{ time: "Jan 2020 - Mar 2020" }], Date.parse("Feb 2021"));
  assert.deepEqual(placePeriod("Jan 2020 - Mar 2020", axis), { before: 0, during: 3, after: 11 });
  assert.deepEqual(placePeriod("Dec 2020 - Present", axis), { before: 11, during: 3, after: 0 });
});
