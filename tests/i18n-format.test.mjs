import assert from "node:assert/strict";
import test from "node:test";
import { formatPeriod } from "../src/i18n/format.ts";

test("formatPeriod writes Chinese dates", () => {
  assert.equal(formatPeriod("Dec 2026 - Present", "zh"), "2026年12月 – 至今");
  assert.equal(formatPeriod("Sep 2021 - Dec 2026", "zh"), "2021年9月 – 2026年12月");
  assert.equal(formatPeriod("May 2026", "zh"), "2026年5月");
});

test("formatPeriod reads every form that src/lib/dates.ts reads", () => {
  assert.equal(formatPeriod("June 2026", "zh"), "2026年6月");
  assert.equal(formatPeriod("September 2021 - Now", "zh"), "2021年9月 – 至今");
  assert.equal(formatPeriod("Sep 2021 - current", "zh"), "2021年9月 – 至今");
});

test("formatPeriod leaves English text unchanged", () => {
  assert.equal(formatPeriod("Sep 2021 - Dec 2026", "en"), "Sep 2021 - Dec 2026");
});

test("formatPeriod rejects a format it cannot translate", () => {
  assert.throws(() => formatPeriod("Spring 2026", "zh"), /Spring 2026/);
});
