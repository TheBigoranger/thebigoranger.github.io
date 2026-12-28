import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import test from "node:test";

const directory = new URL("../src/i18n/messages/", import.meta.url);

/** Flatten a dictionary to [dotted path, text] pairs, calling message functions. */
function leaves(value, path = []) {
  if (typeof value === "function") {
    return [[path.join("."), value(...Array(value.length).fill("X"))]];
  }
  if (value === null || typeof value !== "object") return [[path.join("."), value]];
  return Object.entries(value).flatMap(([key, child]) => leaves(child, [...path, key]));
}

const placeholders = (entries) =>
  entries.map(([path, text]) => [path, (text.match(/\{\w+\}/g) ?? []).sort()]).sort();

/** Targets of `[text](url)` links. */
const linkTargets = (entries) =>
  entries.map(([path, text]) => [path, [...text.matchAll(/\]\(([^)]+)\)/g)].map(([, url]) => url).sort()]).sort();

test("every dictionary is complete in Chinese", async () => {
  const files = (await readdir(directory)).filter((file) => file.endsWith(".ts"));
  assert.ok(files.length > 0, "no message files found");

  for (const file of files) {
    const module = await import(new URL(file, directory));
    const dictionaries = Object.values(module).filter((value) => value?.en && value?.zh);
    assert.ok(dictionaries.length > 0, `${file} exports no { en, zh } dictionary`);

    const untranslated = new Set(module.untranslated);
    const known = new Set();
    for (const { en, zh } of dictionaries) {
      const chinese = leaves(zh);
      assert.deepEqual(
        chinese.map(([path]) => path).sort(),
        leaves(en).map(([path]) => path).sort(),
        `${file}: keys differ`,
      );
      assert.deepEqual(placeholders(chinese), placeholders(leaves(en)), `${file}: placeholders differ`);
      assert.deepEqual(linkTargets(chinese), linkTargets(leaves(en)), `${file}: links differ`);
      for (const [path, text] of chinese) {
        known.add(path);
        assert.ok(typeof text === "string" && text.trim(), `${file}: ${path} is empty`);
        assert.doesNotMatch(text, /许义程|Yicheng Xu/, `${file}: ${path} must take the name from getProfile`);
        if (!untranslated.has(path)) {
          assert.match(text, /\p{Script=Han}/u, `${file}: ${path} is not Chinese`);
        }
      }
    }
    for (const path of untranslated) {
      assert.ok(known.has(path), `${file}: untranslated path ${path} does not exist`);
    }
  }
});
