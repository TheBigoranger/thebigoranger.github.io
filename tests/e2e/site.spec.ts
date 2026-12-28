import { expect, test, type Locator, type Page } from "@playwright/test";

const routes = [
  "/",
  "/project/",
  "/project/grid-lmia/",
  "/project/mcbf/",
  "/project/hacker-fab/",
  "/project/robosub/",
  "/project/3d-models/",
  "/blog/1/",
  "/blog/introducing-grid-lmia/",
  "/blog/on-dynamics/",
  "/blog/some-math-facts-algebra/",
  "/blog/some-math-facts-control/",
];

test("primary routes render without browser errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  for (const route of routes) {
    const response = await page.goto(route, { waitUntil: "networkidle" });
    expect(response?.ok(), route).toBeTruthy();
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /https:\/\/www\.ethanyxu\.com\//);
  }
  expect(errors).toEqual([]);
});

test("equation references navigate to stable anchors", async ({ page }) => {
  await page.goto("/blog/some-math-facts-algebra/");
  const reference = page.locator('a[href="#eq-cone-normal"]').first();
  const targetTag = page.locator("#eq-cone-normal .katex-html > .katex-tag");
  await expect(reference).toHaveText(await targetTag.innerText());
  await reference.click();
  await expect(page).toHaveURL(/#eq-cone-normal$/);
  await expect(page.locator("#eq-cone-normal")).toBeVisible();
});

test("long GriD-LMIA equations keep their tags after the formula", async ({ page }) => {
  await page.goto("/blog/introducing-grid-lmia/");
  const equation = page.locator("#eq-pd-lmi-problem");
  const tag = equation.locator(".katex-html > .katex-tag");
  const formulaRows = equation.locator(".katex-html > .katex-base");
  await expect(tag).toHaveText("(1)");
  const tagBox = await tag.boundingBox();
  expect(tagBox).not.toBeNull();

  const rowBoxes = await formulaRows.evaluateAll((rows) =>
    rows.map((row) => {
      const rect = row.getBoundingClientRect();
      return { left: rect.left, right: rect.right };
    }),
  );
  const overlapsTag = rowBoxes.some(
    (row) => row.left < tagBox!.x + tagBox!.width && row.right > tagBox!.x,
  );
  expect(overlapsTag).toBe(false);
  expect(tagBox!.x).toBeGreaterThanOrEqual(Math.max(...rowBoxes.map((row) => row.right)));
  await expect(equation.locator(".katex-display")).toHaveCSS("overflow-x", "auto");

  await expect(page.locator(".certificate-flow")).toBeVisible();
  const code = page.locator("pre.astro-code code").first();
  await expect(code).toContainText("yalmip");
  const background = await code.evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(background).toBe("rgba(0, 0, 0, 0)");

  await page.goto("/project/grid-lmia/");
  await expect(page.locator(".project-problem-equation .katex-display")).toBeVisible();
});

test("project routes isolate Three.js and format loaders stay lazy", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));

  await page.goto("/project/", { waitUntil: "networkidle" });
  expect(requests.some((url) => /ModelBrowser|CadViewer|STLModel|FBXModel|GLBModel/.test(url))).toBeFalsy();

  requests.length = 0;
  await page.goto("/project/grid-lmia/", { waitUntil: "networkidle" });
  expect(requests.some((url) => /ModelBrowser|CadViewer|STLModel|FBXModel|GLBModel/.test(url))).toBeFalsy();

  requests.length = 0;
  await page.goto("/project/3d-models/", { waitUntil: "networkidle" });
  expect(requests.some((url) => /ModelBrowser/.test(url))).toBeTruthy();
  expect(requests.some((url) => /CadViewer|STLModel|OBJModel|PLYModel|FBXModel|GLBModel/.test(url))).toBeFalsy();

  await page.getByRole("button", { name: "snowboard_vise.STL" }).click();
  await expect(page.locator("canvas")).toBeVisible();
  await expect.poll(() => requests.some((url) => /STLModel/.test(url))).toBeTruthy();
  expect(requests.some((url) => /OBJModel|PLYModel|FBXModel|GLBModel/.test(url))).toBeFalsy();
});

test("the CAD viewer reports the size of a picked face and recovers from a failed load", async ({ page, isMobile }) => {
  await page.goto("/project/3d-models/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "snowboard_vise.STL" }).click();
  const viewer = page.locator(".cad-viewer[data-status=ready]");
  await expect(viewer).toBeVisible();

  // The library's stylesheet must not lock the page.
  await page.evaluate(() => window.scrollTo(0, 300));
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect(page.locator("body")).toHaveCSS("overflow", "visible");
  await expect(page.locator("body")).toHaveCSS("user-select", "auto");

  await page.getByRole("button", { name: "Properties", exact: true }).click();
  await page.getByRole("button", { name: "Front", exact: true }).click();
  await viewer.evaluate((element) => element.scrollIntoView({ block: "center" }));
  // An edge or a corner has no area.
  await viewer.locator(".tcv_filter_menu").getByText("All", { exact: true }).first().click();
  await viewer.locator(".tcv_filter_menu").getByText("Face", { exact: true }).click();
  const box = (await viewer.boundingBox())!;
  const panel = page.getByText("Properties (mesh based)");
  const area = viewer.getByText("area (mm²)", { exact: true });
  // The part has many cut-outs, so go down one of its solid ribs.
  await expect(async () => {
    for (const y of [0.4, 0.42, 0.44, 0.46, 0.48, 0.5]) {
      const [px, py] = [box.x + box.width * 0.3, box.y + box.height * y];
      if (isMobile) await page.touchscreen.tap(px, py);
      else await page.mouse.click(px, py);
      await page.waitForTimeout(300);
      if (await area.isVisible()) {
        await expect(viewer.locator(".tcv_status_line")).toHaveText(/^Point: .* mm \(/, { timeout: 1000 });
        return;
      }
    }
    throw new Error("No face was picked");
  }).toPass({ timeout: 20_000 });
  await expect(panel).toBeVisible();
  expect(await viewer.locator(".tcv_tick_size_value").evaluate((element) =>
    getComputedStyle(element, "::after").content)).toBe('" mm"');

  await page.route("**/TM_FrontPlate.STL", (route) => route.abort());
  await page.getByRole("button", { name: "TM_FrontPlate.STL" }).click();
  await expect(page.getByText("This model could not be loaded.")).toBeVisible();
  await page.unroute("**/TM_FrontPlate.STL");
  await page.getByRole("button", { name: "Retry model" }).click();
  await expect(viewer).toBeVisible();
});

test("navigation exposes an active page on desktop and mobile", async ({ page, isMobile }) => {
  await page.goto("/project/grid-lmia/");
  if (isMobile) await page.getByLabel("Open navigation").click();
  await expect(page.locator('a[aria-current="page"]')).toHaveText("Projects");
});

test("blog routes lock light mode and restore the saved preference after navigation", async ({ page, isMobile }) => {
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  await page.goto("/blog/1/");

  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator(".theme-controller")).toHaveCount(0);

  if (isMobile) await page.getByLabel("Open navigation").click();
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("the dark mode choice survives navigation and a reload", async ({ page, isMobile }) => {
  const html = page.locator("html");
  const toggle = page.getByLabel("Dark mode");
  await page.goto("/");
  await expect(html).toHaveAttribute("data-theme", "light");
  await toggle.click();
  await expect(html).toHaveAttribute("data-theme", "dark");

  if (isMobile) await page.getByLabel("Open navigation").click();
  await page.getByRole("link", { name: "Research", exact: true }).click();
  await expect(page).toHaveURL(/\/research\/?$/);
  await expect(html).toHaveAttribute("data-theme", "dark");

  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(toggle).toBeChecked();
  await toggle.click();
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
});

test("social links have names and working targets", async ({ page }) => {
  await page.goto("/");
  const links = page.locator("main").getByRole("link");
  await expect(links.and(page.getByLabel("Email"))).toHaveAttribute("href", /^mailto:[^\s@${}]+@[^\s@${}]+$/);
  for (const name of ["GitHub", "LinkedIn", "Google Scholar", "ORCID"]) {
    await expect(links.and(page.getByLabel(name, { exact: true }))).toHaveAttribute("href", /^https:\/\//);
  }
});

test("selecting a model shows its details and downloads", async ({ page }) => {
  await page.goto("/project/3d-models/");
  await page.getByRole("button", { name: "snowboard_vise.STL" }).click();
  const details = page.getByRole("region", { name: "Model details" });
  await expect(details.getByRole("heading", { name: "Snowboard Vise" })).toBeVisible();
  await expect(details.getByRole("link", { name: "Download" })).toHaveAttribute("href", /snowboard_vise\.STL$/);
  await expect(details.getByRole("link", { name: "SLDPRT" })).toHaveAttribute("href", /snowboard_vise\.SLDPRT$/);
  await expect(details.getByRole("link", { name: "Printables" })).toBeVisible();
});

/** Picture of the canvas, and whether the canvas still looks like an earlier one. */
const picture = async (canvas: Locator) => {
  // Always at one place in the window: on a phone the pixel rows are rounded by where the page is.
  await canvas.evaluate((element) => element.scrollIntoView({ block: "center" }));
  return (await canvas.screenshot()).toString("base64");
};
const looksLike = async (canvas: Locator, earlier: string) =>
  // Some antialiased pixels differ by a few levels between two drawings of the same view.
  canvas.page().evaluate(async (images) => {
    const [before, now] = await Promise.all(images.map(async (image) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${image}`)).blob());
      const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d")!;
      context.drawImage(bitmap, 0, 0);
      return context.getImageData(0, 0, bitmap.width, bitmap.height).data;
    }));
    return before.length === now.length && before.every((value, i) => Math.abs(value - now[i]) < 32);
  }, [earlier, await picture(canvas)]);

test("the assembly explodes, goes back together, and offers each part file", async ({ page, isMobile }) => {
  await page.goto("/project/3d-models/");
  await page.getByRole("button", { name: "TM_Assembly", exact: true }).click();
  const viewer = page.locator(".cad-viewer");
  await viewer.scrollIntoViewIfNeeded();
  await expect(viewer).toHaveAttribute("data-motion", "assembled", { timeout: 15_000 });
  const button = (name: string) => page.getByRole("toolbar").getByRole("button", { name, exact: true });
  const explode = button("Explode");
  const canvas = page.locator(".cad-viewer canvas").first();
  const assembled = await picture(canvas);
  const looksAssembled = () => looksLike(canvas, assembled);
  await expect(explode).toHaveAttribute("aria-pressed", "false");

  // Pressing it again, a tool that measures, and Reset all put the parts back.
  for (const next of ["Explode", "Measure", "Properties", "Reset"]) {
    await explode.click();
    await expect(explode).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".tcv_cad_animation")).toBeHidden();
    await expect.poll(looksAssembled).toBe(false);
    await button(next).click();
    await expect(explode).toHaveAttribute("aria-pressed", "false");
    // On a phone, the hint of a tool changes the size of the canvas.
    if (!isMobile || next === "Explode" || next === "Reset") await expect.poll(looksAssembled).toBe(true);
  }

  const details = page.getByRole("region", { name: "Model details" });
  for (const file of ["TM_BasePlate_half.STL", "TM_FrontPlate.STL"]) {
    await expect(details.getByRole("link", { name: file })).toHaveAttribute("href", `/3Dmodels/${file}`);
  }
  await expect(details.getByRole("link", { name: "Download" })).toHaveCount(0);

  await page.getByRole("button", { name: "snowboard_vise.STL" }).click();
  await expect(page.locator(".cad-viewer[data-status=ready]")).toBeVisible();
  await expect(explode).toHaveCount(0);
  await expect(button("Replay")).toHaveCount(0);
});

test("the assembly opens exploded and puts itself together, again with Replay", async ({ page, isMobile }) => {
  await page.goto("/project/3d-models/");
  await page.getByRole("button", { name: "TM_Assembly", exact: true }).click();
  const viewer = page.locator(".cad-viewer");
  const canvas = viewer.locator("canvas").first();
  const button = (name: string) => page.getByRole("toolbar").getByRole("button", { name, exact: true });
  const motion = (value: string) => expect(viewer).toHaveAttribute("data-motion", value, { timeout: 15_000 });

  await motion("playing");
  await expect(button("Explode")).toHaveAttribute("aria-pressed", "false");
  await viewer.scrollIntoViewIfNeeded();
  const apart = await picture(canvas);
  await motion("assembled");
  await expect.poll(() => looksLike(canvas, apart)).toBe(false);
  const assembled = await picture(canvas);

  await button("Replay").click();
  await motion("playing");
  await expect.poll(() => looksLike(canvas, assembled)).toBe(false);
  await motion("assembled");
  await expect.poll(() => looksLike(canvas, assembled)).toBe(true);

  // Explode takes the parts out again and leaves them there.
  await button("Replay").click();
  await motion("playing");
  await button("Explode").click();
  await motion("exploded");
  await expect(button("Explode")).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(4000); // longer than the play that it ended
  await motion("exploded");
  expect(await looksLike(canvas, assembled)).toBe(false);

  // A tool ends the play at once.
  for (const tool of ["Measure", "Properties", "Section"]) {
    await button("Replay").click();
    await motion("playing");
    await button(tool).click();
    await expect(viewer).toHaveAttribute("data-motion", "assembled", { timeout: 1000 });
    await expect(button(tool)).toHaveAttribute("aria-pressed", "true");
    // On a phone, the hint of a tool changes the size of the canvas; the slider of Section always does.
    if (!isMobile && tool !== "Section") await expect.poll(() => looksLike(canvas, assembled)).toBe(true);
    await button("Reset").click();
    await expect.poll(() => looksLike(canvas, assembled)).toBe(true);
  }
});

test("a point picked after the play is on the assembled parts", async ({ page, isMobile }) => {
  test.skip(isMobile, "A finger never hovers");
  await page.goto("/project/3d-models/");
  await page.getByRole("button", { name: "TM_Assembly", exact: true }).click();
  const viewer = page.locator(".cad-viewer");
  await expect(viewer).toHaveAttribute("data-motion", "playing", { timeout: 15_000 });
  await viewer.evaluate((element) => element.scrollIntoView({ block: "center" }));
  const box = (await viewer.locator("canvas").first().boundingBox())!;
  const at = (x: number, y: number) => [box.x + box.width * x, box.y + box.height * y] as const;
  await page.mouse.move(...at(0.5, 0.5));
  await page.mouse.move(...at(0.52, 0.5), { steps: 3 });
  await expect(viewer).toHaveAttribute("data-motion", "assembled", { timeout: 15_000 });

  let picked = 0;
  for (const x of [0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65]) for (const y of [0.3, 0.4, 0.5, 0.6]) {
    await page.mouse.click(...at(x, y));
    const point = (await viewer.innerText()).match(/Point: .*?, .*?, (-?[\d.]+)/);
    if (!point) continue;
    picked++;
    expect(Math.abs(Number(point[1])), `${x}, ${y}: ${point[0]}`).toBeLessThan(2.76); // half of 5.5 mm
  }
  expect(picked).toBeGreaterThan(5);
});

test.describe("panning", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } }); // or the assembly plays first

  type Point = [x: number, y: number];
  const open = async (page: Page) => {
    await page.goto("/project/3d-models/");
    await page.getByRole("button", { name: "TM_Assembly", exact: true }).click();
    const viewer = page.locator(".cad-viewer[data-status=ready]");
    await expect(viewer).toBeVisible();
    // Only the model counts: a click leaves text on the canvas, and on a phone a longer hint
    // makes the canvas smaller, which changes the labels of the grid.
    await page.addStyleTag({ content: `
      .tcv_status_line { visibility: hidden; }
      [aria-live="polite"] { white-space: nowrap; }
    ` });
    const canvas = viewer.locator("canvas").first();
    const button = (name: string) => page.getByRole("toolbar").getByRole("button", { name, exact: true });
    const lock = page.getByRole("checkbox", { name: "Lock origin", exact: true });
    /** A point on the page from its place on the canvas, 0 to 1. */
    const at = async ([x, y]: Point): Promise<Point> => {
      const box = (await canvas.boundingBox())!;
      return [box.x + box.width * x, box.y + box.height * y];
    };
    const center = () => viewer.evaluate((element) => element.scrollIntoView({ block: "center" }));
    /** Picture of the canvas when it no longer changes, without a part highlighted under the pointer. */
    const view = async () => {
      await page.mouse.move(...await at([0.04, 0.04])); // a finger leaves the mouse where it was
      await page.mouse.move(...await at([0.02, 0.02]));
      for (;;) {
        const now = await picture(canvas);
        await page.waitForTimeout(200);
        if (await looksLike(canvas, now)) return now;
      }
    };
    const shows = async (earlier: string) => {
      await view();
      return looksLike(canvas, earlier);
    };
    const drag = async (button: "left" | "right", key?: string) => {
      if (key) await page.keyboard.down(key);
      await page.mouse.move(...await at([0.4, 0.5]));
      await page.mouse.down({ button });
      await page.mouse.move(...await at([0.55, 0.6]), { steps: 4 });
      await page.mouse.up({ button });
      if (key) await page.keyboard.up(key);
    };
    const wheel = async (point: Point) => {
      await page.mouse.move(...await at(point));
      await page.mouse.wheel(0, -300);
    };
    /** Move two fingers from one pair of points to another. */
    const fingers = async (from: Point[], to: Point[]) => {
      const cdp = await page.context().newCDPSession(page);
      const [start, end] = await Promise.all([from, to].map((pair) => Promise.all(pair.map(at))));
      const touch = (type: "touchStart" | "touchMove" | "touchEnd", step?: number) =>
        cdp.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: step === undefined ? [] : start.map(([x, y], id) => ({
            x: x + (end[id][0] - x) * step,
            y: y + (end[id][1] - y) * step,
            id,
          })),
        });
      await touch("touchStart", 0);
      for (const step of [0.25, 0.5, 0.75, 1]) await touch("touchMove", step);
      await touch("touchEnd");
    };
    const slideFingers = () => fingers([[0.3, 0.4], [0.6, 0.4]], [[0.4, 0.55], [0.7, 0.55]]);
    await center();
    return { button, lock, at, center, view, shows, drag, wheel, fingers, slideFingers };
  };

  test("0,0,0 stays in place until Lock origin is off", async ({ page }) => {
    const { button, lock, at, view, shows, drag, wheel } = await open(page);
    await expect(lock).toBeChecked();
    const first = await view();

    await drag("right");
    expect(await shows(first), "right-drag").toBe(true);
    await drag("left", "Shift");
    expect(await shows(first), "Shift-drag").toBe(true);
    for (const keys of [["Shift"], ["Shift", "Control"], ["Shift", "Meta"]]) {
      for (const key of keys) await page.keyboard.down(key);
      await page.mouse.dblclick(...await at([0.4, 0.5]));
      for (const key of keys) await page.keyboard.up(key);
      expect(await shows(first), `${keys.join("-")} + double-click`).toBe(true);
    }

    // Zooming keeps it in place too, wherever the pointer is.
    await wheel([0.5, 0.5]);
    expect(await shows(first), "wheel").toBe(false);
    const zoomed = await view();
    await button("Reset").click();
    await wheel([0.2, 0.3]);
    expect(await shows(zoomed), "wheel away from the middle").toBe(true);

    await button("Reset").click();
    expect(await shows(first), "Reset").toBe(true);
    await drag("left");
    expect(await shows(first), "drag").toBe(false);
  });

  test("turning Lock origin off lets the model move, and turning it on, Reset or another model locks it again", async ({ page }) => {
    const { button, lock, center, view, shows, drag, wheel } = await open(page);
    const first = await view();
    await drag("left");
    await wheel([0.5, 0.5]);
    const turned = await view();

    await lock.click();
    await expect(lock).not.toBeChecked();
    await expect(page.getByText("Right-drag, Shift-drag or drag with two fingers to move the model.")).toBeVisible();
    const unlocked = await view();
    await drag("right");
    expect(await shows(unlocked), "right-drag").toBe(false);
    await lock.click();
    await expect(lock).toBeChecked();
    await expect(page.getByText("Drag to rotate around 0,0,0. Scroll to zoom.", { exact: true })).toBeVisible();
    expect(await shows(turned), "on again").toBe(true);
    await drag("right");
    expect(await shows(turned), "right-drag after on again").toBe(true);

    await lock.click();
    await drag("left", "Shift");
    await button("Reset").click();
    await expect(lock).toBeChecked();
    expect(await shows(first), "Reset").toBe(true);
    await drag("right");
    expect(await shows(first), "right-drag after Reset").toBe(true);

    await lock.click();
    await page.getByRole("button", { name: "snowboard_vise.STL" }).click();
    await expect(button("Explode")).toHaveCount(0);
    await expect(page.locator(".cad-viewer[data-status=ready]")).toBeVisible();
    await expect(lock).toBeChecked();
    await center();
    const other = await view();
    await drag("right");
    expect(await shows(other), "right-drag on another model").toBe(true);
  });

  test("a drag made while locked does not move the model after Lock origin is off", async ({ page, isMobile }) => {
    const { button, lock, view, shows, drag, wheel, slideFingers } = await open(page);
    for (const next of [() => wheel([0.5, 0.5]), () => drag("left")]) {
      await lock.click();
      await next();
      const expected = await view();
      for (const locked of isMobile ? [() => drag("right"), slideFingers] : [() => drag("right")]) {
        await button("Reset").click();
        await locked();
        await lock.click();
        await next();
        expect(await shows(expected)).toBe(true);
      }
      await button("Reset").click();
    }
  });

  test("two fingers zoom, and move the model only when Lock origin is off", async ({ page, isMobile }) => {
    test.skip(!isMobile, "Needs a touch screen");
    const { button, lock, view, shows, fingers, slideFingers } = await open(page);
    const first = await view();
    await slideFingers();
    expect(await shows(first), "slide").toBe(true);

    await fingers([[0.35, 0.5], [0.65, 0.5]], [[0.3, 0.5], [0.7, 0.5]]);
    expect(await shows(first), "pinch").toBe(false);
    const zoomed = await view();
    await button("Reset").click();
    await fingers([[0.35, 0.2], [0.65, 0.2]], [[0.3, 0.2], [0.7, 0.2]]);
    expect(await shows(zoomed), "pinch away from the middle").toBe(true);

    await button("Reset").click();
    await lock.click();
    const unlocked = await view();
    await slideFingers();
    expect(await shows(unlocked), "slide with Lock origin off").toBe(false);
  });
});

test("the assembly waits until it can be seen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 }); // the list is above the viewer
  await page.goto("/project/3d-models/");
  await page.getByRole("button", { name: "TM_Assembly", exact: true }).click();
  const viewer = page.locator(".cad-viewer");
  await expect(viewer).toHaveAttribute("data-motion", "playing", { timeout: 15_000 });
  await page.waitForTimeout(4000); // longer than the play
  await expect(viewer).toHaveAttribute("data-motion", "playing");
  await page.setViewportSize({ width: 740, height: 280 }); // too low for half of the viewer
  await viewer.evaluate((element) => element.scrollIntoView({ block: "center" }));
  await expect(viewer).toHaveAttribute("data-motion", "assembled", { timeout: 15_000 });
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the assembly opens assembled and does not play", async ({ page }) => {
    await page.goto("/project/3d-models/");
    await page.getByRole("button", { name: "TM_Assembly", exact: true }).click();
    const viewer = page.locator(".cad-viewer[data-status=ready]");
    const button = (name: string) => page.getByRole("toolbar").getByRole("button", { name, exact: true });
    await expect(viewer).toHaveAttribute("data-motion", /./);
    expect(await viewer.getAttribute("data-motion")).toBe("assembled");
    await button("Explode").click();
    await expect(viewer).toHaveAttribute("data-motion", "exploded");
    await button("Replay").click();
    expect(await viewer.getAttribute("data-motion")).toBe("assembled");
  });
});

test("the parts of the assembly are listed under it", async ({ page }) => {
  await page.goto("/project/3d-models/");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const files = ["TM_BasePlate_half.STL", "TM_FrontPlate.STL"];
  for (const file of files) await expect(button(file)).toHaveCount(1);

  await button("TM_FrontPlate.STL").click();
  await expect(button("TM_FrontPlate.STL")).toHaveAttribute("aria-pressed", "true");
  const details = page.getByRole("region", { name: "Model details" });
  await expect(details.getByRole("link", { name: "Download" })).toHaveAttribute("href", /TM_FrontPlate\.STL$/);

  await expect(button("Hide parts of TM_Assembly")).toHaveAttribute("aria-expanded", "true");
  await button("Hide parts of TM_Assembly").click();
  for (const file of files) await expect(button(file)).toHaveCount(0);
  await expect(details.getByRole("heading", { name: "Front plate for Terraforming Mars" })).toBeVisible();

  await expect(button("Show parts of TM_Assembly")).toHaveAttribute("aria-expanded", "false");
  await button("Show parts of TM_Assembly").click();
  await expect(button("TM_FrontPlate.STL")).toHaveAttribute("aria-pressed", "true");
});

test("blog index renders an open article stream with full metadata", async ({ page }) => {
  await page.goto("/blog/1/");
  const posts = page.locator(".blog-stream-item");

  await expect(posts).toHaveCount(4);
  await expect(posts.first().locator("h2")).toHaveText("Introducing GriD-LMIA");
  await expect(posts.first().locator("p")).toHaveText(
    "An introduction to GriD-LMIA, a MATLAB toolbox for constructing and certifying parameter-dependent LMIs on boxes.",
  );
  await expect(posts.first().locator(".blog-tags span")).toHaveCount(3);
  await expect(page.getByText("Linear Algebra", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Read Introducing GriD-LMIA/ })).toContainText("Read article");
  await expect(page.locator('.blog-pagination [aria-current="page"]')).toHaveText("1 / 1");
});

test("article and table of contents share numbered stable anchors", async ({ page, isMobile }) => {
  await page.goto("/blog/some-math-facts-algebra/");
  const heading = page.locator('.blog-prose [data-heading-number="1"]').first();
  const headingId = await heading.getAttribute("id");

  expect(headingId).toBe("norm-comparisons");
  await expect(heading.locator('.heading-number[aria-hidden="true"]')).toHaveAttribute("data-number", "1");
  await expect(page.locator(`[data-toc-link][data-toc-slug="${headingId}"]`).first()).toContainText("1.");
  if (isMobile) {
    await page.getByRole("button", { name: "Open table of contents" }).click();
    await page.locator("#blog-toc-dialog").locator(`a[href="#${headingId}"]`).click();
  } else {
    await page.locator(".blog-toc-desktop").locator(`a[href="#${headingId}"]`).click();
  }
  await expect(page).toHaveURL(new RegExp(`#${headingId}$`));

  const equationReference = page.locator('a[href="#eq-cone-normal"]').first();
  const equationTag = page.locator("#eq-cone-normal .katex-html > .katex-tag");
  await expect(equationReference).toHaveText(await equationTag.innerText());
});

test("desktop table of contents stays sticky and follows reading position", async ({ page, isMobile }) => {
  test.skip(Boolean(isMobile), "Desktop-only persistent table of contents");
  await page.goto("/blog/some-math-facts-algebra/");

  const toc = page.locator(".blog-toc-desktop");
  await expect(toc).toBeVisible();
  await expect(toc).toHaveCSS("position", "sticky");
  await expect(toc.locator('[data-toc-link][aria-current="location"]')).toHaveCount(1);

  const target = page.locator('.blog-prose [data-heading-number="4"]');
  await target.evaluate((element) => {
    const top = element.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top, behavior: "instant" });
  });
  await expect.poll(async () => toc.locator('[data-toc-link][aria-current="location"]').getAttribute("data-toc-number"))
    .toBe("4");
  await expect.poll(async () => Number(await toc.locator('[role="progressbar"]').getAttribute("aria-valuenow")))
    .toBeGreaterThan(0);
});

test("mobile table of contents supports every close path", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Mobile-only table of contents drawer");
  await page.goto("/blog/some-math-facts-control/");

  const trigger = page.getByRole("button", { name: "Open table of contents" });
  const dialog = page.locator("#blog-toc-dialog");
  await expect(dialog).not.toHaveAttribute("open", "");

  await trigger.click();
  await expect(dialog).toHaveAttribute("open", "");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toHaveAttribute("open", "");

  await trigger.click();
  await page.getByRole("button", { name: "Close table of contents" }).click();
  await expect(dialog).not.toHaveAttribute("open", "");

  await trigger.click();
  await dialog.locator('a[href="#discrete-time-lyapunov-stability"]').click();
  await expect(dialog).not.toHaveAttribute("open", "");
  await expect(page).toHaveURL(/#discrete-time-lyapunov-stability$/);

  await trigger.click();
  await dialog.click({ position: { x: 8, y: 120 } });
  await expect(dialog).not.toHaveAttribute("open", "");
});

test("proof details preserve keyboard behavior, nesting, and contained math", async ({ page }) => {
  await page.goto("/blog/some-math-facts-control/");
  const outer = page.locator(".blog-prose details").filter({
    has: page.getByText("Proof of the continuous-time Lyapunov theorem", { exact: true }),
  }).first();
  const summary = outer.locator(":scope > summary");
  const converse = outer.locator(":scope > details").filter({
    has: page.getByText("Converse direction", { exact: true }),
  }).first();

  await expect(outer).toHaveAttribute("open", "");
  await expect(converse).not.toHaveAttribute("open", "");
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(outer).not.toHaveAttribute("open", "");
  await page.keyboard.press("Enter");
  await expect(outer).toHaveAttribute("open", "");
  await expect(outer.locator(".katex-display").first()).toBeVisible();
  expect(await outer.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBeTruthy();
});

test("the home page formation runs, pauses, and follows the keyboard", async ({ page }) => {
  await page.goto("/");
  const leader = page.getByRole("button", { name: /^Leader/ });
  const position = () => leader.getAttribute("transform");
  const start = await position();
  await expect.poll(position).not.toBe(start);

  await page.getByRole("button", { name: "Pause" }).click();
  const paused = await position();
  await page.waitForTimeout(300);
  expect(await position()).toBe(paused);

  await leader.press("ArrowRight");
  expect(await position()).not.toBe(paused);
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
});

test("the home page formation links to the MCBF project in both languages", async ({ page }) => {
  for (const [home, link, target] of [
    ["/", "View project", "/project/mcbf/"],
    ["/zh/", "查看项目", "/zh/project/mcbf/"],
  ]) {
    await page.goto(home);
    await page.locator("[data-formation]").getByRole("link", { name: link }).click();
    await expect(page).toHaveURL(target);
  }
});

test("the connectivity simulation runs, pauses, takes targets, and splits only without its filter", async ({ page, isMobile }) => {
  await page.goto("/project/mcbf/");
  const uav = (number: number) => page.getByRole("button", { name: `UAV ${number} of 5` });
  const position = (number: number) => uav(number).getAttribute("transform");
  const target = (number: number) => page.locator("[data-target]").nth(number - 1).getAttribute("transform");
  const status = page.locator("[data-connectivity]").getByRole("status");
  const filter = page.getByRole("checkbox", { name: "Safety filter" });
  await expect(filter).toBeChecked();
  await expect(status).toHaveText("Connected");
  await expect(uav(1)).toHaveAttribute("aria-pressed", "true");
  const start = await position(1);
  await expect.poll(() => position(1)).not.toBe(start);

  await page.getByRole("button", { name: "Pause" }).click();
  const paused = await position(1);
  await page.waitForTimeout(300);
  expect(await position(1)).toBe(paused);

  // The arrow keys move the target of the agent, not the agent, and give it the priority.
  const before = [await position(3), await target(3)];
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await uav(3).press("ArrowLeft");
  await expect(uav(3)).toHaveAttribute("aria-pressed", "true");
  await expect(uav(1)).toHaveAttribute("aria-pressed", "false");
  expect(await target(3)).not.toBe(before[1]);
  await expect.poll(() => position(3)).not.toBe(before[0]);

  // A press beside the agents sends the nearest one there.
  const stage = page.locator("[data-stage]");
  await stage.scrollIntoViewIfNeeded();
  const box = (await stage.boundingBox())!;
  const corner = { x: box.width * 0.12, y: box.height * 0.88 };
  if (isMobile) await stage.tap({ position: corner });
  else await stage.click({ position: corner });
  await expect(uav(4)).toHaveAttribute("aria-pressed", "true");

  // A second finger does not take over a drag, and Enter passes the priority without a new target.
  await uav(3).hover();
  await page.mouse.down();
  await expect(uav(3)).toHaveAttribute("aria-pressed", "true");
  await uav(2).dispatchEvent("pointerdown", { pointerId: 99, button: 0, bubbles: true });
  await expect(uav(3)).toHaveAttribute("aria-pressed", "true");
  await page.mouse.up();
  const unchanged = await target(2);
  await uav(2).press("Enter");
  await expect(uav(2)).toHaveAttribute("aria-pressed", "true");
  expect(await target(2)).toBe(unchanged);

  await filter.click();
  await expect(uav(1)).toHaveAttribute("aria-pressed", "true");
  await expect(status).toHaveText("Network split");
  await filter.click();
  await expect(status).toHaveText("Connected");
  await page.waitForTimeout(2500); // longer than the network lasts without the filter
  await expect(status).toHaveText("Connected");
});
