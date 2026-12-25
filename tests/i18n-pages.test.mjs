import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";

const pages = readdirSync(new URL("../src/pages/", import.meta.url), { recursive: true })
  .filter((file) => file.endsWith(".astro") || file.startsWith("rss") || file.startsWith("zh/rss"));

test("every page has a Chinese counterpart, and the other way round", () => {
  const chinese = pages.filter((file) => file.startsWith("zh/")).map((file) => file.slice(3)).sort();
  assert.deepEqual(chinese, pages.filter((file) => !file.startsWith("zh/")).sort());
});
