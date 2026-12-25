import { expect, test, type Page } from "@playwright/test";

const ENGLISH_DATE = /\b(Present|(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{1,2}, )?\d{4})\b/;

/** The publication list, which must be the same in both languages. */
const citations = async (page: Page, path: string) => {
  await page.goto(path);
  return page.locator("main li[lang=en]").evaluateAll((all) => all.map((item) => item.innerHTML));
};

test("the Chinese home page is translated", async ({ page }) => {
  await page.goto("/zh/");
  await expect(page.locator("main h1")).toHaveText("你好，我是许义程");
  await expect(page.locator("main h1 + p")).toHaveText("应用材料公司系统工程师");
  await expect(page.locator("main h2")).toHaveText(["研究方向", "近期论文"]);
  await expect(page.locator("main summary").first()).toContainText("多智能体系统");
  await expect(page.locator("main").getByRole("link", { name: "Faryar Jabbari" })).toBeVisible();
  await expect(page.getByRole("link", { name: "下载英文简历（PDF）" })).toHaveAttribute("href", "/CV_YichengXu.pdf");
});

test("the Chinese CV keeps the order and links of the English one", async ({ page }) => {
  const targets = () => page.locator("main a").evaluateAll((links) => links.map((link) => link.getAttribute("href")).sort());
  await page.goto("/cv/");
  const english = await targets();

  await page.goto("/zh/cv/");
  expect(await targets()).toEqual(english);
  await expect(page.locator("main h1")).toHaveText("个人简历");
  await expect(page.locator("main h2")).toHaveText(["教育经历", "工作与研究经历", "论文发表", "学术报告与会议", "专业技能"]);
  await expect(page.locator("section", { has: page.locator("h2", { hasText: "工作与研究经历" }) }).locator("time").first()).toHaveText("2026年12月 – 至今");
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(ENGLISH_DATE);
  expect(text).not.toMatch(/^(at|in) /m);
});

test("Chinese pages keep the citations in English and the owner's name in bold", async ({ page }) => {
  const english = await citations(page, "/papers/");
  expect(english.length).toBeGreaterThan(0);
  expect(await citations(page, "/zh/papers/")).toEqual(english);
  await expect(page.locator("main li[lang=en]").filter({ has: page.locator("strong", { hasText: "Yicheng Xu" }) }))
    .toHaveCount(english.length);
});

test("Chinese dates are not broken between number and unit", async ({ page }) => {
  await page.goto("/zh/cv/");
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const broken = await page.locator("time").evaluateAll((all) =>
      all.filter((time) => {
        const text = time.firstChild!;
        return [...text.textContent!.matchAll(/\d+年\d+月/g)].some(({ index, 0: date }) => {
          const range = document.createRange();
          range.setStart(text, index);
          range.setEnd(text, index + date.length);
          return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size > 1;
        });
      }).length);
    expect(broken, `at ${width}`).toBe(0);
  }
  await expect(page.locator("main time").first()).toBeVisible();
});

test("Chinese text is not slanted", async ({ page }) => {
  await page.goto("/zh/cv/");
  for (const element of await page.locator("main .italic").all()) await expect(element).toHaveCSS("font-style", "normal");
  await expect(page.locator("main li[lang=en] em").first()).toHaveCSS("font-style", "italic");
});
