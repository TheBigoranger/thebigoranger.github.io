import assert from "node:assert/strict";
import test from "node:test";
import { extraDetails, splitSkills } from "../src/lib/cv-entries.ts";
import * as english from "../src/data/cv_plain.ts";
import { experienceKey, getCv, localizeExperience, localizePresentation, localizeSelfDescription } from "../src/i18n/data/cv.ts";

const han = /\p{Script=Han}/u;
const zh = getCv("zh");
const anchorTags = (html) => html.match(/<a [^>]*>/g) ?? [];
const math = (text) => text.match(/\$[^$]+\$/g) ?? [];
const pairs = (list) => {
  assert.equal(zh[list].length, english[list].length);
  return english[list].map((en, index) => [en, zh[list][index]]);
};

/** Translated where the English has text, and empty where the English is empty. */
function assertTranslated(en, chinese, fields) {
  for (const field of fields) {
    if (en[field]) assert.match(chinese[field], han, `${field} of "${en.title ?? en.degree}"`);
    else assert.equal(chinese[field], en[field]);
  }
}

function assertUnchanged(en, chinese, fields) {
  for (const field of fields) assert.equal(chinese[field], en[field]);
}

test("English CV is the original data", () => {
  const { selfDescription, experiences, education, presentations, skills } = english;
  assert.deepEqual(getCv("en"), { selfDescription, experiences, education, presentations, skills });
});

test("the introduction is Chinese and keeps the names that the page links", () => {
  const linked = (cv) => english.links.map(({ text }) => text).filter((text) => cv.selfDescription.text.includes(text));
  assert.match(zh.selfDescription.text, han);
  assert.ok(linked(english).length > 0);
  assert.deepEqual(linked(zh), linked(english));
});

test("experiences are translated with the same links and dates", () => {
  for (const [en, chinese] of pairs("experiences")) {
    assertTranslated(en, chinese, ["company", "title", "location", "description"]);
    assertUnchanged(en, chinese, ["time", "tag"]);
    assert.deepEqual(anchorTags(chinese.description), anchorTags(en.description));
    assert.equal(chinese.details.length, en.details.length);
    for (const detail of chinese.details) assert.match(detail, han);
    assert.equal(extraDetails(chinese).length, extraDetails(en).length, `repeated details of "${en.title}"`);
    assert.equal(splitSkills(chinese.skills).length, splitSkills(en.skills).length);
  }
});

test("education is translated with the same dates and grades", () => {
  for (const [en, chinese] of pairs("education")) {
    assertTranslated(en, chinese, ["school", "degree", "major", "location", "description"]);
    assertUnchanged(en, chinese, ["time", "gpa"]);
  }
});

test("presentations keep the English title and event", () => {
  for (const [en, chinese] of pairs("presentations")) {
    assertTranslated(en, chinese, ["location", "linkText"]);
    assertUnchanged(en, chinese, ["title", "event", "time", "link"]);
  }
});

test("skills are translated and keep their math", () => {
  for (const [en, chinese] of pairs("skills")) {
    assertTranslated(en, chinese, ["title"]);
    assert.ok(chinese.description);
    assert.deepEqual(math(chinese.description), math(en.description));
  }
});

test("record keys are unique, so no record takes the text of another", () => {
  const keys = english.experiences.map(experienceKey);
  assert.equal(new Set(keys).size, keys.length);
});

test("an experience without Chinese text throws and names it", () => {
  const acme = { ...english.experiences[0], company: "Acme" };
  assert.equal(experienceKey(acme), "Acme | Dec 2026 - Present");
  assert.throws(() => localizeExperience(acme), /Missing Chinese text for .*Acme/);
});

test("a new bullet or skill of an experience throws until it has Chinese text", () => {
  const [experience] = english.experiences;
  assert.throws(() => localizeExperience({ ...experience, details: ["New bullet"] }), /Missing Chinese text for "New bullet"/);
  assert.throws(() => localizeExperience({ ...experience, skills: "MATLAB, Welding" }), /Missing Chinese text for "Welding"/);
});

test("a changed English introduction throws until its Chinese text is updated", () => {
  assert.throws(() => localizeSelfDescription({ text: "New introduction" }), /Missing Chinese text for "New introduction"/);
});

test("a talk needs only a title and a time", () => {
  const talk = { title: "A talk", time: "May 2026" };
  assert.deepEqual(localizePresentation(talk), talk);
});

test("a talk description without Chinese text throws and names the talk", () => {
  const talk = { ...english.presentations[0], title: "A talk", description: "Contributed talk." };
  assert.throws(() => localizePresentation(talk), /Missing Chinese text for .*A talk/);
});
