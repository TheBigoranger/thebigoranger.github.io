import assert from "node:assert/strict";
import test from "node:test";
import { modelsMeta } from "../src/data/3Dmodels.ts";
import { getModelMeta, localizeModel, localizeTag } from "../src/i18n/data/models.ts";

const han = /\p{Script=Han}/u;

test("English model details are the originals", () => {
  for (const meta of modelsMeta) assert.equal(getModelMeta(meta.name, "en"), meta);
});

test("every model has Chinese text and keeps its name, tag and links", () => {
  for (const meta of modelsMeta) {
    const zh = getModelMeta(meta.name, "zh");
    assert.match(zh.title, han);
    if (meta.description) assert.match(zh.description, han, meta.name);
    else assert.equal(zh.description, undefined);
    assert.equal(zh.name, meta.name);
    assert.equal(zh.tag, meta.tag);
    assert.equal(zh.modelLinks, meta.modelLinks);
  }
});

test("a file without an English record has no details", () => {
  assert.equal(getModelMeta("no_such_model", "en"), undefined);
  assert.equal(getModelMeta("no_such_model", "zh"), undefined);
});

test("a model without Chinese text throws and names it", () => {
  assert.throws(() => localizeModel({ name: "new_bracket" }), /Missing Chinese text for "new_bracket"/);
});

test("sidebar tags are translated", () => {
  assert.deepEqual(
    ["Sports", "Board Game", "Others"].map((tag) => localizeTag(tag, "zh")),
    ["运动", "桌游", "其他"],
  );
  assert.equal(localizeTag("Sports", "en"), "Sports");
  for (const { tag } of modelsMeta) if (tag) assert.match(localizeTag(tag, "zh"), han);
  assert.throws(() => localizeTag("Tools", "zh"), /Missing Chinese text for "Tools"/);
});
