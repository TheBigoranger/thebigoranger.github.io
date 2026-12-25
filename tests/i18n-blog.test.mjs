import assert from "node:assert/strict";
import test from "node:test";
import { formatBlogDate } from "../src/lib/blog.ts";

const date = new Date("2025-05-09T14:35:46Z");

test("blog dates follow the locale", () => {
  assert.equal(formatBlogDate(date, "zh"), "2025年5月9日");
  assert.equal(formatBlogDate(date, "en"), "May 9, 2025");
});

test("blog dates default to English", () => {
  assert.equal(formatBlogDate(date), "May 9, 2025");
});
