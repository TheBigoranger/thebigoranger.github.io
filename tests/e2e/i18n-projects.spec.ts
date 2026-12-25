import { expect, test, type Page } from "@playwright/test";

const han = /\p{Script=Han}/u;

/** Text that a translation must leave alone. */
const sharedContent = (page: Page) =>
  page.locator("main").evaluate((main) => ({
    formulas: [...main.querySelectorAll("annotation")].map((node) => node.textContent),
    code: [...main.querySelectorAll("code")].map((node) => node.textContent),
    external: [...main.querySelectorAll('a[target="_blank"]')].map((node) => node.getAttribute("href")),
    paragraphs: main.querySelectorAll("p").length,
    items: main.querySelectorAll("li").length,
  }));

for (const path of ["/project/", "/project/grid-lmia/"]) {
  test(`the Chinese ${path} keeps the formulas, code and links`, async ({ page }) => {
    await page.goto(path);
    const english = await sharedContent(page);
    await page.goto(`/zh${path}`);
    expect(await sharedContent(page)).toEqual(english);

    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", han);
    const names = await page
      .locator("main :is([aria-label], [title], [alt]):not(.cell)")
      .evaluateAll((nodes) =>
        nodes.flatMap((node) => ["aria-label", "title", "alt"].map((name) => node.getAttribute(name)).filter(Boolean)));
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect(name).toMatch(han);

    // Every sentence is Chinese; only names, numbers and formulas are not.
    const prose = await page
      .locator("main :is(h2, p, figcaption, caption, dd, li)")
      .evaluateAll((nodes) => nodes.map((node) => node.textContent!.trim()));
    for (const text of prose.filter((text) => text.split(/\s+/).length > 3)) expect(text).toMatch(han);
  });
}

test("the Chinese project list links to Chinese pages", async ({ page }) => {
  await page.goto("/zh/project/");
  await expect(page).toHaveTitle("项目 | Yicheng Xu");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("项目");
  const headings = page.locator(".project h2 a");
  await expect(headings).toHaveText(["GriD-LMIA", "3D 模型"]);
  await expect(headings.first()).toHaveAttribute("href", "/zh/project/grid-lmia");
  await expect(headings.last()).toHaveAttribute("href", "/zh/project/3d-models");
  for (const link of await page.getByRole("link", { name: "查看项目" }).all()) {
    await expect(link).toHaveAttribute("href", /^\/zh\/project\//);
  }
});

test("the Chinese GriD-LMIA page names its parts and leads back to the list", async ({ page }) => {
  await page.goto("/zh/project/grid-lmia/");
  await expect(page.locator(".terms dt")).toHaveText(["pdmat", "pdvar", "rhodiff", "pdlmi"]);
  await expect(page.locator(".actions a")).toHaveText(["阅读文档", "查看源代码", "阅读论文"]);
  await expect(page.locator(".crumb a")).toHaveAttribute("href", "/zh/project");
});

test("the certificate figure stays Chinese while it is used", async ({ page }) => {
  // Arrive by client-side navigation, which is when the script must start again.
  await page.goto("/zh/project/grid-lmia/");
  await page.getByRole("link", { name: "全部项目" }).click();
  await expect(page).toHaveURL(/\/zh\/project\/?$/);

  const figure = page.locator("[data-certificate]");
  const verdict = figure.locator("[data-verdict]");
  const explain = figure.locator("[data-explain]");
  const cells = figure.locator("[data-cells] button");
  await expect(verdict).toHaveText("16 个单元中有 12 个获得证书");
  await expect(explain).toContainText("不作任何判定");
  const before = await explain.textContent();
  const label = await cells.first().getAttribute("aria-label");

  await figure.getByRole("button", { name: /^2 × 2/ }).click();
  await expect(verdict).toHaveText("4 个单元中有 2 个获得证书");
  await expect(explain).toHaveText(/在采样点上，.*高于 0\.\d\d/);

  await figure.getByRole("button", { name: /^8 × 8/ }).click();
  await expect(verdict).toHaveText("64 个单元中有 64 个获得证书");
  await expect(explain).toHaveText("九个值均为正，因此 M(ρ) 在整个单元上正定。");
  await expect(cells.first()).toHaveAttribute("aria-label", "ρ1 −1 至 −0.75，ρ2 0.75 至 1：获得证书");

  // The script and the static HTML must say the same.
  await figure.getByRole("button", { name: /^4 × 4/ }).click();
  await expect(cells.first()).toHaveAttribute("aria-label", label!);
  await figure.getByRole("button", { name: /无法判定$/ }).first().click();
  await expect(explain).toHaveText(before!.trim());
  await expect(figure.locator("[data-r1]")).toHaveText(/ 至 /);
});

test("the English certificate figure keeps its wording while it is used", async ({ page }) => {
  await page.goto("/project/grid-lmia/");
  const figure = page.locator("[data-certificate]");
  await figure.getByRole("button", { name: "2 × 2 2 of 4" }).click();
  await expect(figure.locator("[data-verdict]")).toHaveText("2 of 4 cells certified");
  await expect(figure.locator("[data-explain]")).toHaveText(
    /^The smallest is not positive, so the test decides nothing about this cell\. At sampled points the smallest eigenvalue of M\(ρ\) stays above 0\.\d\d, so a finer grid is worth trying\.$/,
  );
  await expect(figure.locator("[data-cells] button").first()).toHaveAttribute(
    "aria-label",
    /^ρ1 −1 to 0, ρ2 0 to 1: (certified|inconclusive)$/,
  );
});

test("the Chinese pages do not scroll sideways on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ["/zh/project/", "/zh/project/grid-lmia/"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});
