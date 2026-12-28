import { expect, test, type Page } from "@playwright/test";

const SITE = "https://www.ethanyxu.com";
/** Blog pages have one switch in the top bar and one in the sidebar; only one is shown at a time. */
const languageSwitch = (page: Page) => page.locator("[data-language-switch]").filter({ visible: true });
const sidebar = (page: Page) => page.locator(".drawer-side");

async function openNavigation(page: Page, isMobile: boolean, label: string) {
  if (isMobile) await page.getByLabel(label).click();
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
  await sidebar(page).getByRole("link", { name: "Research" }).click();
  await expect(page).toHaveURL(/\/research\/?$/);
  expect(await page.evaluate(() => "sameDocument" in window)).toBe(true);
  await expect(languageSwitch(page)).toHaveAttribute("href", /^\/zh\/research\/?$/);
  await languageSwitch(page).click();
  await expect(page).toHaveURL(/\/zh\/research\/?$/);
});

test("Chinese navigation stays in Chinese and marks the active page", async ({ page, isMobile }) => {
  await page.goto("/zh/papers/");
  await openNavigation(page, isMobile, "打开导航");
  const links = sidebar(page).locator(".menu a");
  await expect(links).toHaveText(["首页", "研究", "论文", "简历", "项目", "博客"]);
  expect(await links.evaluateAll((all) => all.map((link) => link.getAttribute("href")))).toEqual([
    "/zh/",
    "/zh/research",
    "/zh/papers",
    "/zh/cv",
    "/zh/project",
    "/zh/blog/1",
  ]);
  await expect(sidebar(page).locator("[aria-current=page]")).toHaveText("论文");

  await page.goto("/zh/");
  await expect(sidebar(page).locator("[aria-current=page]")).toHaveText("首页");
});

test("the Chinese shell has Chinese metadata, labels and footer", async ({ page }) => {
  await page.goto("/zh/");
  await expect(page).toHaveTitle("许义程（Yicheng Xu）| 控制与优化方向系统工程师");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /许义程（Yicheng Xu）.*研究方向包括/);
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "zh_CN");
  await expect(page.locator(".drawer-side h1")).toHaveText("许义程");
  await expect(page.locator(".drawer-side h1 + p")).toHaveText("系统工程师");
  await expect(page.locator(".drawer-side img")).toHaveAttribute("alt", "许义程的头像");

  const footer = page.locator("footer");
  await expect(footer).toContainText("许义程。保留所有权利。");
  await expect(footer).toContainText("基于 Matteo Barbero 的 Astro Academia");
  await expect(footer.getByRole("link", { name: "Astro Academia" })).toHaveAttribute("href", /astro_academia$/);
  await expect(footer.getByRole("link", { name: "Matteo Barbero" })).toHaveAttribute("href", /maiobarbero\.dev$/);
  await expect(page.locator("main").getByRole("link", { name: "邮箱", exact: true })).toHaveAttribute("href", /^mailto:/);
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
        for (const width of [320, 375, 448, 768, 1023, 1024, 1440]) {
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
          if (width < 1024) {
            const name = await page.locator(".navbar-center").boundingBox();
            expect(name!.height, where).toBeLessThan(36);
          }
        }
      }
    }
  });
}

test("the owner's Chinese name is in every Chinese title", async ({ page }) => {
  for (const [path, title] of [
    ["/zh/research/", "研究 | 许义程"],
    ["/zh/papers/", "论文发表 | 许义程"],
    ["/zh/project/", "项目 | 许义程"],
    ["/zh/project/3d-models/", "3D 模型 | 许义程"],
    ["/zh/project/grid-lmia/", "GriD-LMIA | 许义程"],
    ["/zh/project/mcbf/", "矩阵控制障碍函数（MCBF） | 许义程"],
    ["/zh/project/hacker-fab/", "Irvine Hacker Fab | 许义程"],
    ["/zh/project/robosub/", "RoboSub | 许义程"],
    ["/zh/blog/1/", "博客 | 许义程"],
    ["/zh/blog/on-dynamics/", "谈谈动力学 | 许义程"],
  ]) {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
  }
});
