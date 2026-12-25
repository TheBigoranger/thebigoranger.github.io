import { expect, test } from "@playwright/test";

test("the Chinese feed lists only Chinese posts", async ({ request }) => {
  const response = await request.get("/zh/rss.xml");
  expect(response.ok()).toBe(true);
  const feed = await response.text();

  expect(feed).toContain("<language>zh-cn</language>");
  expect(feed).toContain("<title>谈谈动力学</title>");
  expect(feed).not.toContain("<title>On Dynamics</title>");

  const [, ...items] = feed.split("<item>");
  expect(items.length).toBeGreaterThan(0);
  for (const item of items) expect(item).toMatch(/<link>https:\/\/www\.ethanyxu\.com\/zh\/blog\/[^<]+<\/link>/);
});
