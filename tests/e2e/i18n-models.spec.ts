import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const zhModels = "/zh/project/3d-models/";
const details = (page: Page) => page.getByRole("region", { name: "模型详情" });

/** Answer `path` as GitHub Pages does for an unknown address. */
const answerNotFound = (page: Page, path: string) =>
  page.route(`**${path}`, (route) =>
    route.fulfill({ status: 404, contentType: "text/html", body: readFileSync("dist/404.html", "utf8") }),
  );

test("the 3D model page is Chinese before a model is selected", async ({ page }) => {
  await page.goto(zhModels);
  await expect(page).toHaveTitle("3D 模型 | 许义程");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\p{Script=Han}/u);

  const main = page.locator("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("3D 模型");
  await expect(main.getByRole("link", { name: "全部项目" })).toHaveAttribute("href", /^\/zh\/project\/?$/);
  await expect(main.locator("summary")).toHaveText(["桌游", "电子", "家居", "运动"]);
  await expect(main.getByText("选择模型以加载查看器。")).toBeVisible();
  await expect(main.getByText("请在模型列表中选择要查看的模型。")).toBeVisible();
  await expect(main.getByText("选择模型后，此处将显示其说明和下载链接。")).toBeVisible();
});

test("a selected model has a Chinese toolbar, details and measurement panel", async ({ page, isMobile }) => {
  await page.goto(zhModels);
  await page.getByRole("button", { name: "snowboard_vise.STL" }).click();
  const viewer = page.locator(".cad-viewer[data-status=ready]");
  await expect(viewer).toBeVisible();

  await expect(page.getByRole("toolbar", { name: "3D 查看器工具" }).getByRole("button")).toHaveText([
    "测量", "属性", "剖切", "透明", "等轴测", "正视", "俯视", "右视", "重置",
  ]);
  await expect(page.getByText("拖动可绕 0,0,0 旋转，滚动滚轮可缩放。", { exact: true })).toBeVisible();
  const lock = page.getByRole("checkbox", { name: "固定原点", exact: true });
  await expect(lock).toBeChecked();
  await lock.click();
  await expect(
    page.getByText("拖动可绕 0,0,0 旋转，按住右键或 Shift 键拖动，或用双指拖动可移动模型，滚动滚轮可缩放。", { exact: true }),
  ).toBeVisible();
  await lock.click();
  await expect(details(page).getByRole("heading", { level: 2 })).toHaveText("Snowboard Vise");
  await expect(details(page).getByRole("heading", { level: 3 })).toHaveText(["说明", "链接"]);
  await expect(details(page).getByRole("link", { name: "下载" })).toHaveAttribute("href", /^\/3Dmodels\/snowboard_vise\.STL$/);

  await page.getByRole("button", { name: "剖切" }).click();
  await expect(page.getByRole("slider", { name: "剖切位置（毫米）" })).toBeVisible();
  await page.getByRole("button", { name: "剖切" }).click();

  await page.getByRole("button", { name: "属性" }).click();
  await expect(page.getByText("点选面、边或角点，即可查看其尺寸。")).toBeVisible();
  await page.getByRole("button", { name: "正视" }).click();
  await viewer.evaluate((element) => element.scrollIntoView({ block: "center" }));
  // An edge or a corner has no area.
  await viewer.locator(".tcv_filter_menu").getByText("全部", { exact: true }).first().click();
  await viewer.locator(".tcv_filter_menu").getByText("面", { exact: true }).click();
  const box = (await viewer.boundingBox())!;
  const panel = page.getByText("属性(基于网格)");
  const area = viewer.getByText("面积 (mm²)", { exact: true });
  // The same solid rib as in site.spec.ts.
  await expect(async () => {
    for (const y of [0.4, 0.42, 0.44, 0.46, 0.48, 0.5]) {
      const [px, py] = [box.x + box.width * 0.3, box.y + box.height * y];
      if (isMobile) await page.touchscreen.tap(px, py);
      else await page.mouse.click(px, py);
      await page.waitForTimeout(300);
      if (await area.isVisible()) {
        await expect(viewer.locator(".tcv_status_line")).toHaveText(/^点: .* mm \(/, { timeout: 1000 });
        return;
      }
    }
    throw new Error("No face was picked");
  }).toPass({ timeout: 20_000 });
  await expect(panel).toBeVisible();
});

test("a model that fails to load shows a Chinese error and can be retried", async ({ page }) => {
  await page.route("**/TM_FrontPlate.STL", (route) => route.abort());
  await page.goto(zhModels);
  await page.getByRole("button", { name: "TM_FrontPlate.STL" }).click();
  await expect(page.getByRole("alert")).toContainText("无法加载此模型。");
  await page.unroute("**/TM_FrontPlate.STL");
  await page.getByRole("button", { name: "重试" }).click();
  await expect(page.locator(".cad-viewer[data-status=ready]")).toBeVisible();
});

test("the model browser follows the language after client-side navigation", async ({ page }) => {
  await page.goto("/project/3d-models/");
  await page.getByRole("button", { name: "snowboard_vise.STL" }).click();
  await expect(page.getByRole("region", { name: "Model details" })).toBeVisible();

  // A link of our own, so the test does not depend on the text of the navigation.
  await page.evaluate((href) => {
    Object.assign(window, { sameDocument: true });
    const link = Object.assign(document.createElement("a"), { href });
    document.querySelector("main")!.append(link);
    link.click();
  }, zhModels);
  await expect(page.locator("main h1")).toHaveText("3D 模型");
  expect(await page.evaluate(() => "sameDocument" in window)).toBe(true);

  await page.getByRole("button", { name: "TM_FrontPlate.STL" }).click();
  await expect(details(page)).toContainText("《殖民火星》");
});

test("an unknown Chinese address ends at the Chinese 404 page", async ({ page }) => {
  await answerNotFound(page, "/zh/no-such-page");
  await page.goto("/zh/no-such-page");
  await expect(page).toHaveURL(/\/zh\/404\/$/);
  await expect(page).toHaveTitle("404 - 页面不存在");
  await expect(page.locator("main h2")).toHaveText("页面不存在");
  await expect(page.getByRole("link", { name: "返回首页" })).toHaveAttribute("href", "/zh/");
  await expect(page.getByRole("button", { name: "返回上一页" })).toBeVisible();
});

test("an unknown English address keeps its URL and the English 404 page", async ({ page }) => {
  await answerNotFound(page, "/no-such-page");
  await page.goto("/no-such-page");
  await expect(page.locator("main h2")).toHaveText("Page Not Found");
  await expect(page).toHaveURL(/\/no-such-page$/);
});
