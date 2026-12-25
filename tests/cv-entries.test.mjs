import assert from "node:assert/strict";
import test from "node:test";
import { extraDetails, groupByOrganization, isBrief, splitSkills } from "../src/lib/cv-entries.ts";

const entry = (company, title, location = "Irvine") => ({ company, title, location, time: "Jan 2020 - Mar 2020" });

test("neighbours at one organization and place share a group, and the order stays", () => {
  const entries = [entry("A", 1), entry("B", 2), entry("B", 3), entry("B", 4, "Paris"), entry("A", 5)];
  const groups = groupByOrganization(entries, ({ company }) => company);
  assert.deepEqual(
    groups.map(({ organization, location, entries }) => [organization, location, entries.map(({ title }) => title)]),
    [["A", "Irvine", [1]], ["B", "Irvine", [2, 3]], ["B", "Paris", [4]], ["A", "Irvine", [5]]],
  );
});

test("entries are brief when together they span less than a year", () => {
  const brief = (...times) => isBrief(times.map((time) => ({ time })));
  assert.equal(brief("Jan 2020 - Mar 2020", "Sep 2019 - Dec 2019"), true);
  assert.equal(brief("Jan 2020 - Mar 2020", "Sep 2018 - Dec 2018"), false);
  assert.equal(brief("Aug 2016 - Jun 2020"), false);
  assert.equal(brief("Dec 2026 - Present"), false);
});

test("a bullet that repeats the description is not a detail", () => {
  assert.deepEqual(extraDetails({ description: "Same", details: ["Same", "More"] }), ["More"]);
  assert.deepEqual(extraDetails({ description: "Same" }), []);
});

test("skills are split, and an empty text has none", () => {
  assert.deepEqual(splitSkills("Control, 3D printing"), ["Control", "3D printing"]);
  assert.deepEqual(splitSkills(""), []);
  assert.deepEqual(splitSkills(), []);
});
