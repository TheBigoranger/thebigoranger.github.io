import { expect, test, type Page } from "@playwright/test";

const SITE = "https://www.ethanyxu.com";
const languageSwitch = (page: Page) => page.locator("[data-language-switch]");

async function openNavigation(page: Page, isMobile: boolean, label: string) {
  if (isMobile) await page.getByRole("button", { name: label }).click();
}

test("one click switches the language and one click returns", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await languageSwitch(page).click();
  await expect(page).toHaveURL(/\/zh\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await languageSwitch(page).click();
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("the language switch keeps the hash", async ({ page }) => {
  await page.goto("/#x");
  await languageSwitch(page).click();
  await expect(page).toHaveURL(/\/zh\/#x$/);
});

test("the dark theme survives a language switch", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Dark mode").check();
  await languageSwitch(page).click();
  await expect(page).toHaveURL(/\/zh\/$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByLabel("深色模式")).toBeChecked();
});

test("the switch follows client-side navigation", async ({ page, isMobile }) => {
  await page.goto("/");
  await page.evaluate(() => Object.assign(window, { sameDocument: true }));
  await openNavigation(page, isMobile, "Open navigation");
  await page.locator(".site-nav").getByRole("link", { name: "Research" }).click();
  await expect(page).toHaveURL(/\/research\/?$/);
  expect(await page.evaluate(() => "sameDocument" in window)).toBe(true);
  await expect(languageSwitch(page)).toHaveAttribute("href", /^\/zh\/research\/?$/);
  await languageSwitch(page).click();
  await expect(page).toHaveURL(/\/zh\/research\/?$/);
});

test("Chinese navigation stays in Chinese and marks the active page", async ({ page, isMobile }) => {
  await page.goto("/zh/papers/");
  await openNavigation(page, isMobile, "打开导航");
  const links = page.getByRole("navigation", { name: "主导航" }).getByRole("link");
  await expect(links).toHaveText(["首页", "研究", "论文", "简历", "项目", "博客"]);
  expect(await links.evaluateAll((all) => all.map((link) => link.getAttribute("href")))).toEqual([
    "/zh/",
    "/zh/research",
    "/zh/papers",
    "/zh/cv",
    "/zh/project",
    "/zh/blog/1",
  ]);
  await expect(page.locator(".site-nav [aria-current=page]")).toHaveText("论文");

  await page.goto("/zh/");
  await expect(page.locator(".site-nav [aria-current=page]")).toHaveText("首页");
});

test("the Chinese shell has Chinese metadata, labels and footer", async ({ page }) => {
  await page.goto("/zh/");
  await expect(page).toHaveTitle("Yicheng Xu | 控制与优化方向系统工程师");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /^研究方向包括/);
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "zh_CN");
  await expect(page.locator(".skip-link")).toHaveText("跳到正文");

  const footer = page.locator(".site-footer");
  await expect(footer).toContainText("Yicheng Xu。保留所有权利。");
  await expect(footer).toContainText("基于 Matteo Barbero 的 Astro Academia 构建");
  await expect(footer.getByRole("link", { name: "Astro Academia" })).toHaveAttribute("href", /astro_academia$/);
  await expect(footer.getByRole("link", { name: "Matteo Barbero" })).toHaveAttribute("href", /maiobarbero\.dev$/);
  await expect(footer.getByRole("link", { name: "邮箱", exact: true })).toHaveAttribute("href", /^mailto:/);
});

test("both languages link to each other for search engines", async ({ page }) => {
  for (const [path, en] of [["/", "/"], ["/zh/", "/"], ["/zh/research/", "/research/"]]) {
    await page.goto(path);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE + path);
    const alternates = await page
      .locator("link[hreflang]")
      .evaluateAll((all) => all.map((link) => [link.getAttribute("hreflang"), link.getAttribute("href")]));
    expect(alternates).toEqual([
      ["en", SITE + en],
      ["zh-CN", `${SITE}/zh${en}`],
      ["x-default", SITE + en],
    ]);
  }
});

for (const theme of ["light", "dark"]) {
  test(`the switch fits every width in the ${theme} theme`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
    for (const path of ["/", "/blog/1/", "/blog/on-dynamics/"]) {
      for (const url of [path, `/zh${path}`]) {
        await page.goto(url);
        for (const width of [320, 375, 768, 1024, 1440]) {
          const where = `${url} at ${width}`;
          await page.setViewportSize({ width, height: 800 });
          await expect(languageSwitch(page), where).toHaveCount(1);
          await expect(languageSwitch(page), where).toBeVisible();
          await expect(languageSwitch(page), where).toBeInViewport({ ratio: 1 });
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, where).toBeLessThanOrEqual(0);
          // The name stays on one line when the switch takes its room.
          const name = await page.locator(".site-name").boundingBox();
          expect(name!.height, where).toBeLessThan(36);
        }
      }
    }
  });
}
