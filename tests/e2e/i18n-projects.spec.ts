import { expect, test, type Page } from "@playwright/test";

const han = /\p{Script=Han}/u;

/** Text that a translation must leave alone. */
const sharedContent = (page: Page) =>
  page.locator("main").evaluate((main) => ({
    formulas: [...main.querySelectorAll("annotation")].map((node) => node.textContent),
    code: [...main.querySelectorAll("code")].map((node) => node.textContent),
    external: [...main.querySelectorAll('a[target="_blank"]')].map((node) => node.getAttribute("href")).sort(),
    paragraphs: main.querySelectorAll("p").length,
    items: main.querySelectorAll("li").length,
  }));

for (const path of ["/project/", "/project/grid-lmia/", "/project/mcbf/", "/project/hacker-fab/", "/project/robosub/"]) {
  test(`the Chinese ${path} keeps the formulas, code and links`, async ({ page }) => {
    await page.goto(path);
    const english = await sharedContent(page);
    await page.goto(`/zh${path}`);
    expect(await sharedContent(page)).toEqual(english);

    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", han);
    const names = await page
      .locator("main :is([aria-label], [title], [alt])")
      .evaluateAll((nodes) =>
        nodes.flatMap((node) => ["aria-label", "title", "alt"].map((name) => node.getAttribute(name)).filter(Boolean)));
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect(name).toMatch(han);

    // Every sentence is Chinese; only names, numbers and formulas are not.
    const prose = await page
      .locator("main :is(h2, p, li)")
      .evaluateAll((nodes) => nodes.map((node) => node.textContent!.trim()));
    for (const text of prose.filter((text) => text.split(/\s+/).length > 3)) expect(text).toMatch(han);
  });
}

test("the Chinese project list links to Chinese pages", async ({ page }) => {
  await page.goto("/zh/project/");
  await expect(page).toHaveTitle("项目 | 许义程");
  await expect(page.locator("main h1")).toHaveText("项目");
  const headings = page.locator("main .card-title a");
  await expect(headings).toHaveText(["GriD-LMIA", "矩阵控制障碍函数（MCBF）", "Irvine Hacker Fab", "RoboSub", "3D 模型"]);
  await expect(headings.first()).toHaveAttribute("href", "/zh/project/grid-lmia");
  await expect(headings.last()).toHaveAttribute("href", "/zh/project/3d-models");
  for (const link of await page.getByRole("link", { name: "查看项目" }).all()) {
    await expect(link).toHaveAttribute("href", /^\/zh\/project\//);
  }
});

test("the Chinese GriD-LMIA page names its parts and leads back to the list", async ({ page }) => {
  await page.goto("/zh/project/grid-lmia/");
  await expect(page.locator("main section h3")).toHaveText(["pdmat", "pdvar", "rhodiff", "pdlmi"]);
  await expect(page.locator("main header .btn")).toHaveText(["阅读文档", "查看源代码", "阅读论文"]);
  await expect(page.getByRole("link", { name: "全部项目" })).toHaveAttribute("href", "/zh/project");
});
