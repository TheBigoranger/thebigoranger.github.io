import assert from "node:assert/strict";
import test from "node:test";
import { checkPost } from "./helpers/post-parity.mjs";

test("the Chinese on-dynamics post matches the English one", async () => {
  assert.deepEqual(await checkPost("on-dynamics"), []);
});
