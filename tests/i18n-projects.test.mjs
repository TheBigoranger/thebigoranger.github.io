import assert from "node:assert/strict";
import test from "node:test";
import { getProject, projects } from "../src/data/projects.ts";
import { getLocalizedProject, getProjects, localizeProject } from "../src/i18n/data/projects.ts";

const han = /\p{Script=Han}/u;

test("English projects are the originals", () => {
  assert.equal(getProjects("en"), projects);
  assert.equal(getLocalizedProject("grid-lmia", "en"), getProject("grid-lmia"));
});

test("Chinese projects translate the text and keep the facts", () => {
  const chinese = getProjects("zh");
  assert.deepEqual(chinese.map(({ slug }) => slug), projects.map(({ slug }) => slug));
  for (const [index, en] of projects.entries()) {
    const zh = chinese[index];
    for (const field of ["category", "summary", "description"]) assert.match(zh[field], han);
    assert.equal(zh.tags.length, en.tags.length);
    assert.equal(zh.repository, en.repository);
    assert.equal(zh.fallbackRelease, en.fallbackRelease);
    assert.equal(zh.href, `/zh/project/${en.slug}`);
  }
});

test("GriD-LMIA keeps its name and external links under Chinese labels", () => {
  const zh = getLocalizedProject("grid-lmia", "zh");
  assert.equal(zh.title, "GriD-LMIA");
  assert.deepEqual(zh.links.map(({ label }) => label), ["文档", "GitHub", "论文", "发布版本"]);
  assert.deepEqual(
    zh.links.map(({ href, external }) => [href, external]),
    getProject("grid-lmia").links.map(({ href, external }) => [href, external]),
  );
});

test("the internal link of 3D models stays in Chinese", () => {
  const zh = getLocalizedProject("3d-models", "zh");
  assert.match(zh.title, han);
  assert.deepEqual(zh.links, [{ label: "打开模型浏览器", href: "/zh/project/3d-models" }]);
});

test("missing Chinese text throws and names the project or link", () => {
  const project = getProject("grid-lmia");
  assert.throws(
    () => localizeProject({ ...project, slug: "new-tool" }),
    /Missing Chinese text for "new-tool"/,
  );
  assert.throws(
    () => localizeProject({ ...project, links: [{ label: "Demo", href: "/demo" }] }),
    /Missing Chinese text for "Demo"/,
  );
});
