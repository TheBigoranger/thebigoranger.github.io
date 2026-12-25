import { expect, test, type Page } from "@playwright/test";

const formation = (page: Page) => page.locator("[data-formation]");

/** Text of `selector` that has Latin words but no Chinese, without math, code and units. */
const englishText = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((root) => {
    const clone = root.cloneNode(true) as HTMLElement;
    clone.querySelectorAll("script, style, .katex, .areas").forEach((el) => el.remove());
    const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
    const texts = [...clone.querySelectorAll("[aria-label]")].map((el) => el.getAttribute("aria-label")!);
    while (walker.nextNode()) texts.push(walker.currentNode.textContent!);
    return texts.map((text) => text.trim()).filter((text) => /[A-Za-z]{2}/.test(text) && !/\p{Script=Han}/u.test(text));
  });

async function setSlider(page: Page, name: string, value: string) {
  await page.locator(`[data-param="${name}"]`).fill(value);
}

test("the Chinese research statement is complete", async ({ page }) => {
  await page.goto("/research/");
  const paragraphs = await page.locator("main p").count();
  const formulas = await formation(page).locator("annotation").allTextContents();

  await page.goto("/zh/research/");
  await expect(page).toHaveTitle("研究 | Yicheng Xu");
  await expect(page.locator("h1")).toHaveText("研究陈述");
  await expect(page.locator(".chapter > h2")).toHaveText(["研究方向", "可以扰动的编队", "当前项目", "研究影响"]);
  await expect(page.locator(".split-list article")).toHaveCount(2);
  await expect(page.locator("main p")).toHaveCount(paragraphs);
  expect(await englishText(page, "main")).toEqual(["max", "max"]);

  // The formulas are the same apart from their words; their order in a sentence may differ.
  const symbols = (sources: string[]) => sources.map((source) => source.replace(/\\text\{[^}]*\}/g, "")).sort();
  expect(symbols(await formation(page).locator("annotation").allTextContents())).toEqual(symbols(formulas));
});

test("the formation controls stay Chinese while it runs and after client-side navigation", async ({ page }) => {
  await page.goto("/zh/research/");
  // A full page load would discard this mark.
  await page.evaluate(() => Object.assign(window, { sameDocument: true }));

  const checkControls = async (pause: string, run: string) => {
    await formation(page).scrollIntoViewIfNeeded();
    const button = page.locator("[data-run]");
    await expect(button).toHaveText(pause);
    await button.click();
    await expect(button).toHaveText(run);
    await button.click();
    await expect(button).toHaveText(pause);
  };
  await checkControls("暂停", "运行");
  await expect(page.getByRole("button", { name: "重置" })).toBeVisible();
  await expect(page.getByRole("button", { name: "智能体 1（共 6 个）。可用方向键移动。" })).toBeVisible();
  await expect(page.getByRole("button", { name: "领导者。可用方向键移动。" })).toBeVisible();

  for (const [path, pause, run] of [["/research/", "Pause", "Run"], ["/zh/research/", "暂停", "运行"]]) {
    await page.evaluate((href) => {
      const link = Object.assign(document.createElement("a"), { href });
      document.querySelector("main")!.append(link);
      link.click();
    }, path);
    await expect(page).toHaveURL((url) => url.pathname === path);
    await checkControls(pause, run);
  }
  expect(await page.evaluate(() => "sameDocument" in window)).toBe(true);
});

for (const [path, over, run, split] of [
  ["/research/", "over 1000", "Run", ", split"],
  ["/zh/research/", "超过 1000", "运行", "，网络已分裂"],
]) {
  test(`${path} words the extreme readings in its own language`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await expect(page.locator("[data-run]")).toHaveText(run);

    // An almost split network, then one that is split.
    await setSlider(page, "alpha", "1.2");
    await setSlider(page, "uMax", "3");
    await setSlider(page, "range", "2.8");
    await expect(page.locator("[data-reading=ratio]")).toHaveText(over);
    await setSlider(page, "range", "1.2");
    await expect(page.locator("[data-reading=ratio]")).toHaveText("∞");
    await expect(page.locator("[data-reading=split]")).toBeVisible();
    await expect(page.locator("[data-reading=split]")).toHaveText(split);
  });
}

test("the Chinese research page fits narrow and wide screens", async ({ page }) => {
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/zh/research/");
    await expect(page.locator("h1")).toHaveText("研究陈述");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width} px`).toBeLessThanOrEqual(0);
  }
});

test("the open model fits a phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/zh/research/");
  await page.locator(".model summary").click();
  await expect(page.locator(".model .katex-display").first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
