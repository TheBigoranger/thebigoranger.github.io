import { expect, test, type Page } from "@playwright/test";

const ENGLISH_DATE = /\b(Present|(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{1,2}, )?\d{4})\b/;

const heading = (page: Page, name: string) => page.locator("main").getByRole("heading", { name, exact: true });

/** Text of the publication list that must be the same in both languages. */
const citations = async (page: Page, path: string) => {
  await page.goto(path);
  return page.locator(".paper-title, .paper-meta").allInnerTexts();
};

test("the Chinese home page translates its sections and links to Chinese pages", async ({ page }) => {
  await page.goto("/zh/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Yicheng Xu");
  await expect(page.locator(".hero-role")).toHaveText("Applied Materials 系统工程师");
  for (const name of ["研究方向", "多智能体系统", "3D 模型", "近期论文", "经历", "博客"]) {
    await expect(heading(page, name)).toBeVisible();
  }
  await expect(page.locator(".hero-bio a")).toHaveText("Faryar Jabbari");
  await expect(page.getByText("2026年12月 – 至今")).toBeVisible();
  await expect(page.locator("main").getByRole("link", { name: "谈谈动力学" })).toHaveAttribute("href", "/zh/blog/on-dynamics");
  await expect(page.getByRole("link", { name: "下载简历（英文 PDF）" })).toHaveAttribute("href", "/CV_YichengXu.pdf");
  await expect(page.locator(".area blockquote").first()).toHaveAttribute("lang", "en");
  await expect(page.locator(".area-count").first()).toHaveText(/^\d+ 篇论文$/);
  expect(await page.locator("main").innerText()).not.toMatch(ENGLISH_DATE);
});

test("the Chinese CV keeps the order of the English one", async ({ page }) => {
  await page.goto("/cv/");
  const targets = await page.locator(".cv-body a").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  const bars = await page.locator(".timed .bar").evaluateAll((all) => all.map((bar) => bar.getAttribute("style")));

  await page.goto("/zh/cv/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("个人简历");
  await expect(page.locator(".cv-body h2")).toHaveText(["教育经历", "工作与研究经历", "论文发表", "学术报告与会议", "专业技能"]);
  await expect(page.locator("#experiences .entry-time").first()).toHaveText("2026年12月 – 至今");
  expect(await page.locator(".cv-body a").evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual(targets);
  expect(await page.locator(".timed .bar").evaluateAll((all) => all.map((bar) => bar.getAttribute("style")))).toEqual(bars);

  expect(await page.locator("main").innerText()).not.toMatch(ENGLISH_DATE);
  for (const line of await page.locator(".entries p").allInnerTexts()) expect(line).not.toMatch(/^(at|in) /);
});

test("the Chinese papers page keeps the citations in English", async ({ page }) => {
  const english = await citations(page, "/papers/");
  expect(await citations(page, "/zh/papers/")).toEqual(english);
  await expect(page).toHaveTitle("论文发表 | Yicheng Xu");
  await expect(heading(page, "论文发表")).toBeVisible();
  await expect(page.locator(".paper-abstract summary").first()).toHaveText("摘要");
});

test("the paper filter reports its count in Chinese after client-side navigation", async ({ page }) => {
  await page.goto("/zh/");
  await page.evaluate(() => Object.assign(window, { sameDocument: true }));
  await page.locator(".hero").getByRole("link", { name: "论文", exact: true }).click();
  await expect(page).toHaveURL(/\/zh\/papers\/?$/);
  expect(await page.evaluate(() => "sameDocument" in window)).toBe(true);

  const total = await page.locator(".paper").count();
  const status = page.locator("main").getByRole("status");
  await expect(status).toHaveText(`显示 ${total} 篇，共 ${total} 篇`);
  await page.getByRole("group", { name: "按研究方向筛选" }).getByRole("button", { name: "控制障碍函数" }).click();
  const shown = await page.locator(".paper:visible").count();
  expect(shown).toBeLessThan(total);
  await expect(status).toHaveText(`显示 ${shown} 篇，共 ${total} 篇`);
});
