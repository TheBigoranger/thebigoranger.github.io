import { expect, test } from "@playwright/test";

test("the Chinese feed lists only Chinese posts", async ({ request }) => {
  const response = await request.get("/zh/rss.xml");
  expect(response.ok()).toBe(true);
  const feed = await response.text();

  expect(feed).toContain("<language>zh-cn</language>");
  expect(feed).toContain("<title>谈谈动力学</title>");
  expect(feed).not.toContain("<title>On Dynamics</title>");

  const [channel, ...items] = feed.split("<item>");
  expect(channel).toContain("<link>https://www.ethanyxu.com/zh/</link>");
  expect(items.length).toBeGreaterThan(0);
  for (const item of items) expect(item).toMatch(/<link>https:\/\/www\.ethanyxu\.com\/zh\/blog\/[^<]+<\/link>/);
});

test("every page announces the feed of its own language", async ({ page }) => {
  for (const [path, feed] of [["/", "/rss.xml"], ["/zh/", "/zh/rss.xml"], ["/zh/blog/on-dynamics/", "/zh/rss.xml"]]) {
    await page.goto(path);
    const link = page.locator('link[rel="alternate"][type="application/rss+xml"]');
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute("href", `https://www.ethanyxu.com${feed}`);
  }
});

const posts = ["introducing-grid-lmia", "on-dynamics", "some-math-facts-algebra", "some-math-facts-control"];

test("the Chinese blog index lists the Chinese posts", async ({ page }) => {
  await page.goto("/zh/blog/1/");
  await expect(page).toHaveTitle("博客 | 许义程");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /控制理论/);
  await expect(page.locator("main h1")).toHaveText("博客");

  const items = page.locator(".blog-stream-item");
  await expect(items).toHaveCount(posts.length);
  const hrefs = await items.locator("h2 a").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(hrefs).toEqual(posts.map((id) => `/zh/blog/${id}`));

  const post = items.filter({ hasText: "谈谈动力学" });
  await expect(post.locator("time")).toHaveText("2025年5月9日");
  await expect(post.locator(".blog-tags")).toHaveAttribute("aria-label", "标签");
  await expect(post.locator(".blog-read-link")).toHaveText("阅读全文 →");
  await expect(post.locator(".blog-read-link")).toHaveAttribute("aria-label", "阅读全文：谈谈动力学");

  const pagination = page.getByRole("navigation", { name: "博客分页" });
  await expect(pagination.getByRole("button", { name: "没有上一页" })).toBeDisabled();
  await expect(pagination.getByRole("button", { name: "没有下一页" })).toBeDisabled();
});

test("the English blog index lists only English posts", async ({ page }) => {
  await page.goto("/blog/1/");
  await expect(page.locator(".blog-stream-item")).toHaveCount(posts.length);
  const titles = await page.locator(".blog-stream-item h2").allTextContents();
  expect(titles.join("")).not.toMatch(/\p{Script=Han}/u);
});

test("a Chinese article has Chinese labels and working anchors", async ({ page, isMobile }) => {
  await page.goto("/zh/blog/on-dynamics/");
  await expect(page).toHaveTitle("谈谈动力学 | 许义程");
  await expect(page.locator(".blog-article-meta time")).toHaveText("2025年5月9日");

  const dialog = page.locator("#blog-toc-dialog");
  const toc = isMobile ? dialog : page.locator(".blog-toc-desktop");
  if (isMobile) {
    await page.getByRole("button", { name: "打开目录" }).click();
    await expect(dialog.getByRole("button", { name: "关闭目录" })).toBeVisible();
  }
  await expect(toc.getByRole("heading", { name: "本页目录" })).toBeVisible();
  await expect(toc.getByRole("progressbar", { name: "阅读进度" })).toHaveCount(1);
  await toc.getByRole("link", { name: "哈密顿形式" }).click();
  await expect(page).toHaveURL(/#hamiltonian-form$/);
  await expect(page.locator("#hamiltonian-form")).toBeInViewport();

  await page.locator('.blog-prose a[href="#eq-manipulator"]').click();
  await expect(page).toHaveURL(/#eq-manipulator$/);
  await expect(page.locator("#eq-manipulator")).toBeInViewport();
});

for (const id of posts) {
  // The language switch keeps the hash, so a section must have the same id in both languages.
  test(`${id} has the same sections and equations in both languages`, async ({ page }) => {
    const anchors = async (path: string) => {
      await page.goto(path);
      return page
        .locator(".blog-prose :is(h1, h2, h3, h4, h5, h6, .equation-anchor)")
        .evaluateAll((elements) => elements.map((element) => `${element.tagName}#${element.id}`));
    };
    const english = await anchors(`/blog/${id}/`);
    expect(english.length).toBeGreaterThan(0);
    expect(await anchors(`/zh/blog/${id}/`)).toEqual(english);
  });

  test(`${id} renders in Chinese without Markdown or KaTeX leftovers`, async ({ page }) => {
    await page.goto(`/zh/blog/${id}/`);
    await expect(page.locator(".katex-error")).toHaveCount(0);
    const text = await page.locator("main").innerText();
    expect(text).toMatch(/\p{Script=Han}/u);
    expect(text).not.toContain("{#");
    expect(text).not.toContain("**");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("Chinese punctuation stays with the formula before it on a phone", async ({ page }) => {
  for (const width of [360, 375]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/zh/blog/some-math-facts-control/");
    const problems = await page.locator(".blog-prose .math-unit").evaluateAll((units) => {
      document.querySelectorAll("details").forEach((details) => { details.open = true; });
      return units
        .filter((unit) => {
          const range = document.createRange();
          range.selectNodeContents(unit.lastChild!);
          const parts = unit.querySelectorAll(".base");
          const formula = (parts[parts.length - 1] ?? unit.firstElementChild!).getBoundingClientRect();
          const punctuation = range.getBoundingClientRect();
          return punctuation.left < formula.left || punctuation.right > innerWidth;
        })
        .map((unit) => unit.querySelector("annotation")!.textContent);
    });
    expect(problems, `at ${width}`).toEqual([]);
  }
});

test("emphasis in a Chinese post is upright, and a reference in English keeps its italics", async ({ page }) => {
  await page.goto("/zh/blog/some-math-facts-control/");
  await expect(page.locator(".blog-prose p em").first()).toHaveCSS("font-style", "normal");
  await expect(page.locator(".blog-prose [lang=en] em").first()).toHaveCSS("font-style", "italic");
});

test("Chinese posts have a Chinese serif typeface and no gaps inside a summary", async ({ page }) => {
  await page.goto("/zh/blog/some-math-facts-control/");
  for (const selector of [".blog-article-header h1", ".blog-prose p", ".blog-prose h2"]) {
    await expect(page.locator(selector).first()).toHaveCSS("font-family", /Songti SC/);
  }
  await expect(page.locator(".blog-prose summary").first()).toHaveCSS("display", "block");
  await page.goto("/blog/some-math-facts-control/");
  await expect(page.locator(".blog-prose summary").first()).toHaveCSS("display", "flex");
});
