/** Checks over every built page, so a page or a string that is added in one language only fails here. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const SITE = "https://www.ethanyxu.com";
const allRoutes = readdirSync("dist", { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".html"))
  .map((file) => `/${file.replace(/index\.html$/, "")}`)
  .sort();
/** English paths of the pages that both languages have. The 404 pages are not listed for search engines. */
const routes = allRoutes.filter((route) => !route.startsWith("/zh/") && !route.includes("404"));
const zhRoutes = routes.map((route) => `/zh${route}`);

/** Names, terms and units that read the same in both languages. */
const SAME_IN_BOTH = new RegExp(
  [
    "Yicheng Xu", "Faryar Jabbari", "Matteo Barbero", "yichex7@uci\\.edu",
    "Astro Academia", "GitHub", "LinkedIn", "Google Scholar", "ORCID", "DOI", "Printables", "Releases",
    "(Irvine )?Hacker Fab", "EDI Whoopy Wipes", "WhoopyWipes\\.com",
    "GriD-LMIA", "(PD-)?LMI", "LPV", "pdmat", "pdvar", "rhodiff",
    "MATLAB", "YALMIP", "Three\\.js", "SolidWorks", "SLDPRT", "Python", "Shell", "LaTeX", "HTML",
    "(TM_FrontPlate|TM_BasePlate_half|snowboard_vise)(\\.STL)?", "mm",
  ].map((name) => `\\b${name}\\b`).join("|"),
  "g",
);

const languageSwitch = (page: Page) => page.locator("[data-language-switch]");

test.beforeEach(({ isMobile }, { title }) => {
  test.skip(isMobile && !title.includes("switch"), "The markup does not depend on the device");
});

test("every page exists in both languages", () => {
  expect(allRoutes).toEqual([...routes, ...zhRoutes, "/404.html", "/zh/404/"].sort());
  const sitemap = [...readFileSync("dist/sitemap-0.xml", "utf8").matchAll(/<loc>([^<]+)/g)].map(([, url]) => url);
  expect(sitemap.sort()).toEqual([...routes, ...zhRoutes].map((route) => SITE + route).sort());
});

test("every page names itself and its counterpart for search engines", async ({ page }) => {
  for (const route of routes) {
    for (const path of [route, `/zh${route}`]) {
      await page.goto(path);
      const links = await page
        .locator("link[rel=canonical], link[hreflang]")
        .evaluateAll((all) => all.map((link) => [link.getAttribute("hreflang"), link.getAttribute("href")]));
      expect(links, path).toEqual([
        [null, SITE + path],
        ["en", SITE + route],
        ["zh-CN", `${SITE}/zh${route}`],
        ["x-default", SITE + route],
      ]);
    }
  }
});

test("links on Chinese pages resolve and stay in Chinese", async ({ page }) => {
  const broken = new Set<string>();
  const targets = new Map<string, Set<string>>();
  for (const route of [...zhRoutes, "/zh/404/"]) {
    await page.goto(route, { waitUntil: "networkidle" });
    const links = await page.locator("a[href]:not([data-language-switch])").evaluateAll((all) =>
      (all as HTMLAnchorElement[])
        .filter((link) => link.origin === location.origin)
        .map((link) => [link.pathname, decodeURIComponent(link.hash.slice(1))]));
    for (const [pathname, hash] of links) {
      const isFile = /\.\w+$/.test(pathname);
      if (!isFile && !pathname.startsWith("/zh/")) broken.add(`${route} leaves Chinese: ${pathname}`);
      if (!existsSync(`dist${pathname}${isFile ? "" : "/index.html"}`)) broken.add(`${route}: ${pathname}`);
      if (hash) targets.set(pathname, (targets.get(pathname) ?? new Set()).add(hash));
    }
  }
  expect(targets.size).toBeGreaterThan(0);
  for (const [pathname, hashes] of targets) {
    await page.goto(pathname, { waitUntil: "networkidle" });
    for (const hash of hashes) {
      // On the 3D models page the hash is the name of a file that the browser lists.
      const target = page.locator(`[id="${hash}"]`).or(page.getByRole("button", { name: hash, exact: true }));
      if ((await target.count()) === 0) broken.add(`${pathname}#${hash}`);
    }
  }
  expect([...broken]).toEqual([]);
});

test("no English is left on Chinese pages", async ({ page }) => {
  const english = new Map<string, string>();
  for (const route of [...zhRoutes, "/zh/404/", "/zh/project/3d-models/#snowboard_vise.STL"]) {
    await page.goto(route, { waitUntil: "networkidle" });
    const texts = await page.evaluate(() => {
      // The viewer library brings its own Chinese text; i18n-models.spec.ts covers it.
      const skipped = "script, style, code, var, sub, .katex, [lang=en], .cad-viewer";
      const found = [document.title, document.querySelector<HTMLMetaElement>("meta[name=description]")!.content];
      for (const element of document.querySelectorAll("body, body *")) {
        if (element.closest(skipped)) continue;
        for (const name of ["aria-label", "alt", "title", "placeholder"]) found.push(element.getAttribute(name) ?? "");
        for (const node of element.childNodes) if (node.nodeType === Node.TEXT_NODE) found.push(node.textContent!);
      }
      return found.map((text) => text.trim().replace(/\s+/g, " "));
    });
    for (const text of texts) {
      if (/\p{Script=Han}/u.test(text)) continue;
      if (/[A-Za-z]{2}/.test(text.replace(SAME_IN_BOTH, ""))) english.set(text, route);
    }
  }
  expect([...english]).toEqual([]);
});

test("the switch leads to the counterpart of every page and back", async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    await languageSwitch(page).click();
    await expect.poll(() => new URL(page.url()).pathname, route).toBe(`/zh${route}`);
    await expect(page.locator("html"), route).toHaveAttribute("lang", "zh-CN");
    await languageSwitch(page).click();
    await expect(page.locator("html"), route).toHaveAttribute("lang", "en");
    expect(new URL(page.url()).pathname).toBe(route);
  }
});

test("the switch keeps the section of a post after client-side navigation", async ({ page }) => {
  const id = "relation-between-continuous--and-discrete-time-stability";
  await page.goto("/blog/1/");
  await page.evaluate(() => Object.assign(window, { sameDocument: true }));
  await page.locator('h2 a[href="/blog/some-math-facts-control"]').click();
  await expect(page).toHaveURL(/some-math-facts-control\/?$/);
  expect(await page.evaluate(() => "sameDocument" in window)).toBe(true);
  await page.evaluate((hash) => { location.hash = hash; }, id);
  for (const path of ["/zh/blog/", "/blog/"]) {
    await languageSwitch(page).click();
    await expect.poll(() => new URL(page.url()).pathname).toMatch(new RegExp(`^${path}some-math-facts-control`));
    expect(new URL(page.url()).hash).toBe(`#${id}`);
    await expect(page.locator(`[id="${id}"]`)).toBeInViewport();
  }
});
