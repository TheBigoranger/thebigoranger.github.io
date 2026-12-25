import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";
import { assertSamePosts } from "../src/lib/blog.ts";
import { checkPost } from "./helpers/post-parity.mjs";

const files = (folder) => readdirSync(new URL(`../src/content/${folder}/`, import.meta.url), { recursive: true }).sort();
const english = files("BlogPosts");

test("every post has a file in both languages", () => {
  assert.ok(english.length > 0);
  assert.deepEqual(files("BlogPostsZh"), english);
});

for (const file of english.filter((name) => name.endsWith(".md"))) {
  const id = file.slice(0, -".md".length);
  test(`the Chinese ${id} post matches the English one`, async () => {
    assert.deepEqual(await checkPost(id), []);
  });
}

test("a post in one language only throws and names it", () => {
  const [a, b] = [{ id: "a" }, { id: "b" }];
  assert.doesNotThrow(() => assertSamePosts([a, b], [b, a]));
  assert.throws(() => assertSamePosts([a, b], [a]), /Missing Chinese post for "b"/);
  assert.throws(() => assertSamePosts([a], [a, b]), /Missing English post for "b"/);
});
