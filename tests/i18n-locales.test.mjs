import assert from "node:assert/strict";
import test from "node:test";
import { getLocale, localizePath, otherLocale } from "../src/i18n/locales.ts";

test("localizePath converts site paths in both directions", () => {
  for (const [path, zh] of [
    ["/", "/zh/"],
    ["/research", "/zh/research"],
    ["/research/", "/zh/research/"],
    ["/blog/1/", "/zh/blog/1/"],
    ["/blog/on-dynamics/#hamiltonian-form", "/zh/blog/on-dynamics/#hamiltonian-form"],
    ["/zhejiang", "/zh/zhejiang"],
  ]) {
    assert.equal(localizePath(path, "zh"), zh);
    assert.equal(localizePath(zh, "en"), path);
    assert.equal(localizePath(zh, "zh"), zh);
    assert.equal(localizePath(path, "en"), path);
  }
  assert.equal(localizePath("/zh", "en"), "/");
  assert.equal(localizePath("/zh#top", "en"), "/#top");
});

test("localizePath leaves external URLs and bare hashes alone", () => {
  for (const url of ["https://github.com/x", "//cdn.x/y", "mailto:a@b.c", "#top"]) {
    assert.equal(localizePath(url, "zh"), url);
  }
});

test("getLocale falls back to English", () => {
  assert.equal(getLocale(undefined), "en");
  assert.equal(getLocale("fr"), "en");
  assert.equal(getLocale("zh"), "zh");
});

test("otherLocale swaps the two locales", () => {
  assert.equal(otherLocale("en"), "zh");
  assert.equal(otherLocale("zh"), "en");
});
