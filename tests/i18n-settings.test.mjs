import assert from "node:assert/strict";
import test from "node:test";
import { chineseText } from "../src/i18n/data/chinese-text.ts";
import { getProfile, getSeo } from "../src/i18n/data/settings.ts";
import { profile, seo } from "../src/settings.ts";

const han = /\p{Script=Han}/u;

test("English settings are the originals", () => {
  assert.equal(getProfile("en"), profile);
  assert.equal(getSeo("en"), seo);
});

test("Chinese profile translates text and keeps the name and field keys", () => {
  const zh = getProfile("zh");
  assert.equal(zh.fullName, "Yicheng Xu");
  assert.match(zh.title, han);
  assert.match(zh.institute, han);
  assert.deepEqual(
    zh.research_areas.map((area) => area.field),
    profile.research_areas.map((area) => area.field),
  );
  for (const area of zh.research_areas) {
    assert.match(area.title, han);
    assert.match(area.description, han);
  }
});

test("Chinese SEO text keeps the image", () => {
  const zh = getSeo("zh");
  assert.equal(zh.image, seo.image);
  assert.match(zh.title, han);
  assert.match(zh.description, han);
});

test("a record without Chinese text throws and names the record", () => {
  assert.equal(chineseText({ MAS: "多智能体系统" }, "MAS"), "多智能体系统");
  assert.throws(() => chineseText({}, "MAS"), /Missing Chinese text for "MAS"/);
  assert.throws(() => chineseText({}, "constructor"), /constructor/);
});
