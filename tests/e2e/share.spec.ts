// Pins the funnel pass of 23.11.2026 (g), TASKS.md T1: "Send tallene til en anden" sends the result page for the
// reader's choice, whose preview names the figure, through her own share sheet or clipboard. Nothing is sent by the site.
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const LABEL = "Send tallene til en anden";

/** Stub the share sheet (or remove it) and the clipboard, recording what the page hands them. */
async function stub(page: Page, { sheet }: { sheet: boolean }) {
  await page.addInitScript((sheet) => {
    const w = window as unknown as { __shared: unknown[]; __copied: string[] };
    w.__shared = [];
    w.__copied = [];
    Object.defineProperty(navigator, "share", { configurable: true, value: sheet ? async (d: unknown) => { w.__shared.push(d); } : undefined });
    Object.defineProperty(navigator, "canShare", { configurable: true, value: sheet ? () => true : undefined });
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (t: string) => { w.__copied.push(t); } } });
  }, sheet);
}

const descriptionOf = async (page: Page, path: string) => {
  await page.goto(path);
  return page.locator('meta[name="description"]').getAttribute("content");
};

test("result pages share their own address with the description their preview shows", async ({ page }) => {
  for (const path of ["/speciale/kunstig-hofte/syddanmark", "/speciale/kunstig-hofte"]) {
    const description = await descriptionOf(page, path);
    const title = await page.title();
    await stub(page, { sheet: true });
    await page.goto(path);
    const button = page.getByRole("button", { name: LABEL });
    await expect(button).toHaveCount(1);
    await button.click();
    const shared = await page.evaluate(() => (window as unknown as { __shared: { title: string; text: string; url: string }[] }).__shared);
    expect(shared, path).toHaveLength(1);
    expect(new URL(shared[0].url).pathname, path).toBe(path);
    expect(shared[0].text, path).toBe(description);
    expect(title.startsWith(shared[0].title), path).toBe(true);
    expect(shared[0].text, path).toMatch(/\d+ dage/);
  }
});

test("home shares the result page for the current choice, not its own hash, and follows the pickers", async ({ page }) => {
  await stub(page, { sheet: true });
  await page.goto("/#behandling=kunstig-hofte&region=nordjylland");
  const button = page.getByRole("button", { name: LABEL });
  await expect(button).toHaveAttribute("data-share-path", "/speciale/kunstig-hofte/nordjylland");
  await page.getByLabel("Din region", { exact: true }).selectOption("hele-landet");
  await expect(button).toHaveAttribute("data-share-path", "/speciale/kunstig-hofte");
  await page.getByLabel("Behandling", { exact: true }).selectOption("brok");
  await page.getByLabel("Din region", { exact: true }).selectOption("sjaelland");
  await button.click();
  const shared = await page.evaluate(() => (window as unknown as { __shared: { url: string; text: string }[] }).__shared);
  expect(new URL(shared[0].url).pathname).toBe("/speciale/brok/sjaelland");
  expect(new URL(shared[0].url).hash).toBe("");
  expect(shared[0].text).toBe(await descriptionOf(page, "/speciale/brok/sjaelland"));
});

test("without a share sheet the address is copied and the button says so in place, nothing moves", async ({ page }) => {
  for (const [w, h] of [[375, 812], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h });
    await stub(page, { sheet: false });
    await page.goto("/speciale/kunstig-hofte/syddanmark");
    const button = page.getByTestId("share");
    const source = page.getByTestId("region-latest").getByTestId("source").last();
    await button.scrollIntoViewIfNeeded();
    const docY = () => source.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const before = await docY();
    const shift = page.evaluate(() => new Promise<number>((resolve) => {
      let sum = 0;
      new PerformanceObserver((l) => { for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) sum += e.value; }).observe({ type: "layout-shift", buffered: false });
      setTimeout(() => resolve(sum), 1500);
    }));
    await button.click();
    await expect(button).toHaveText("Linket er kopieret");
    await expect(page.getByRole("status").filter({ hasText: "Linket er kopieret" })).toHaveCount(1);
    const copied = await page.evaluate(() => (window as unknown as { __copied: string[] }).__copied);
    expect(new URL(copied[0]).pathname).toBe("/speciale/kunstig-hofte/syddanmark");
    expect(await docY(), `${w}`).toBe(before);
    expect(await shift, `${w}`).toBe(0);
    await expect(button).toHaveText(LABEL, { timeout: 6000 });
  }
});

test("the button sits after the list and before the block's source line, with a 44 px target, and no request leaves", async ({ page }) => {
  const outside: string[] = [];
  page.on("request", (r) => { if (!r.url().startsWith("http://localhost")) outside.push(r.url()); });
  await stub(page, { sheet: true });
  for (const [path, block] of [["/speciale/kunstig-hofte/syddanmark", "region-latest"], ["/speciale/kunstig-hofte", "result"], ["/", "result"]] as const) {
    await page.goto(path);
    const panel = page.getByTestId(block);
    const button = panel.getByTestId("share");
    const b = (await button.boundingBox())!;
    expect(b.height, path).toBeGreaterThanOrEqual(44);
    const lastRow = (await panel.getByRole("list").first().boundingBox())!;
    const source = (await panel.getByTestId("source").last().boundingBox())!;
    expect(b.y, path).toBeGreaterThanOrEqual(lastRow.y + lastRow.height);
    expect(b.y + b.height, path).toBeLessThanOrEqual(source.y);
    await button.click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), path).toBe(true);
    const axe = await new AxeBuilder({ page }).include(`[data-testid="${block}"]`).analyze();
    expect(axe.violations, path).toEqual([]);
  }
  expect(outside).toEqual([]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the button is not shown where it could do nothing", async ({ page }) => {
    for (const path of ["/speciale/kunstig-hofte/syddanmark", "/speciale/kunstig-hofte", "/"]) {
      await page.goto(path);
      await expect(page.getByTestId("share"), path).toBeHidden();
    }
  });
});
