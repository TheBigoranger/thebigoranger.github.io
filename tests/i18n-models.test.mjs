import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import { parse } from "node:path";
import test from "node:test";
import { getModelFormat } from "../src/components/three/model-format.ts";
import { modelsMeta } from "../src/data/3Dmodels.ts";
import { getModelMeta, localizeModel, localizeTag } from "../src/i18n/data/models.ts";

const han = /\p{Script=Han}/u;
const files = await readdir(new URL("../public/3Dmodels/", import.meta.url));

test("English model details are the originals", () => {
  for (const meta of modelsMeta) assert.equal(getModelMeta(meta.name, "en"), meta);
});

test("every model has a Chinese description and keeps its name, title, tag and links", () => {
  for (const meta of modelsMeta) {
    const zh = getModelMeta(meta.name, "zh");
    assert.equal(zh.title, meta.title);
    if (meta.description) assert.match(zh.description, han, meta.name);
    else assert.equal(zh.description, undefined);
    assert.equal(zh.name, meta.name);
    assert.equal(zh.tag, meta.tag);
    assert.equal(zh.modelLinks, meta.modelLinks);
  }
});

test("every model file has a title, a description and a tag", () => {
  for (const file of files.filter(getModelFormat)) {
    const meta = getModelMeta(parse(file).name, "en");
    assert.ok(meta?.title && meta.description && meta.tag, file);
  }
});

test("every part of an assembly is a published file", () => {
  for (const { parts = [] } of modelsMeta) for (const { file } of parts) assert.ok(files.includes(file), file);
});

test("every model picture is a published file with a text in both languages", () => {
  for (const { name, image, imageAlt } of modelsMeta.filter(({ image }) => image)) {
    assert.ok(files.includes(image), image);
    assert.ok(imageAlt, name);
    assert.match(getModelMeta(name, "zh").imageAlt, han, name);
  }
});

test("the Terraforming Mars models share one sidebar group", () => {
  const models = modelsMeta.filter(({ name }) => name.startsWith("TM_"));
  assert.deepEqual(models.map(({ tag }) => tag), Array(3).fill("Board Game"));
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
