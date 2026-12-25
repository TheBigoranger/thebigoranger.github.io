import assert from "node:assert/strict";
import test from "node:test";
import { chineseText } from "../src/i18n/data/chinese-text.ts";
import { getProfile, getSeo, localizeProfile, localizeSeo } from "../src/i18n/data/settings.ts";
import { profile, seo } from "../src/settings.ts";

const han = /\p{Script=Han}/u;

test("English settings are the originals", () => {
  assert.equal(getProfile("en"), profile);
  assert.equal(getSeo("en"), seo);
});

test("Chinese profile translates text and the name, and keeps the field keys", () => {
  const zh = getProfile("zh");
  assert.equal(zh.fullName, "许义程");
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

test("Chinese SEO text has the name in both scripts", () => {
  const zh = getSeo("zh");
  assert.match(zh.title, /许义程（Yicheng Xu）.*系统工程师/);
  assert.match(zh.description, /许义程（Yicheng Xu）.*多智能体系统/);
});

test("a record without Chinese text throws and names the record", () => {
  assert.equal(chineseText({ MAS: "多智能体系统" }, "MAS"), "多智能体系统");
  assert.throws(() => chineseText({}, "MAS"), /Missing Chinese text for "MAS"/);
  assert.throws(() => chineseText({}, "constructor"), /constructor/);
});

test("changed English settings throw until their Chinese text is updated", () => {
  for (const field of ["title", "institute"]) {
    assert.throws(() => localizeProfile({ ...profile, [field]: "New text" }), /Missing Chinese text for "New text"/);
  }
  for (const field of ["title", "description"]) {
    assert.throws(() => localizeSeo({ ...seo, [field]: "New text" }), /Missing Chinese text for "New text"/);
  }
});
