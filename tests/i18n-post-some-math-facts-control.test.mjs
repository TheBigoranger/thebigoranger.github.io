import assert from "node:assert/strict";
import test from "node:test";
import { checkPost } from "./helpers/post-parity.mjs";

test("the Chinese control theory post matches the English source", async () => {
  assert.deepEqual(await checkPost("some-math-facts-control"), []);
});
