import { expect, test, type Page } from "@playwright/test";

/** Text of `selector` that has Latin words but no Chinese. */
const englishText = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((root) => {
    const clone = root.cloneNode(true) as HTMLElement;
    clone.querySelectorAll("script, style, footer").forEach((el) => el.remove());
    const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
    const texts = [...clone.querySelectorAll("[aria-label]")].map((el) => el.getAttribute("aria-label")!);
    while (walker.nextNode()) texts.push(walker.currentNode.textContent!);
    return texts.map((text) => text.trim()).filter((text) => /[A-Za-z]{2}/.test(text) && !/\p{Script=Han}/u.test(text));
  });

test("the Chinese research statement is complete", async ({ page }) => {
  await page.goto("/research/");
  const paragraphs = await page.locator("main p").count();
  const headings = await page.locator("main h3").count();

  await page.goto("/zh/research/");
  await expect(page).toHaveTitle("研究 | 许义程");
  await expect(page.locator("main h1")).toHaveText("研究陈述");
  await expect(page.locator("main h2")).toHaveText(["研究方向", "当前项目", "研究影响"]);
  await expect(page.locator("main h3")).toHaveCount(headings);
  await expect(page.locator("main p")).toHaveCount(paragraphs);
  expect(await englishText(page, "main")).toEqual([]);
});
