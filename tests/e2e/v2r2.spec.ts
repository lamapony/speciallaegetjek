// Pins the redesign v2 round 2 fix pass (docs/redesign/ROUNDS.md, "Redesign v2 round 2"): the five checkers' findings.
import { expect, test } from "@playwright/test";
import { manifest } from "./helpers";

const STALE_DAYS = 200;

test("in-page anchors on home keep the reader's choices (states and live-scenario checkers)", async ({ page }) => {
  await page.goto("/#behandling=kunstig-hofte&region=nordjylland");
  const [treatment, region] = [page.getByLabel("Behandling", { exact: true }), page.getByLabel("Din region", { exact: true })];
  await expect(treatment).toHaveValue("kunstig-hofte");
  await page.getByRole("link", { name: "praktiserende speciallæger" }).click();
  await expect(treatment).toHaveValue("kunstig-hofte");
  await expect(region).toHaveValue("nordjylland");
  await expect(page.getByTestId("my-region")).toContainText("Region Nordjylland");
  // The address keeps the choice too, so a reload or a shared link still shows it.
  await expect(page).toHaveURL(/#behandling=kunstig-hofte&region=nordjylland$/);
});

test("the header label keeps its space: Metode og kilder", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Hovedmenu" })).toHaveText(/^Metode\s+og kilder$/);
  const w = await page.getByRole("navigation", { name: "Hovedmenu" }).getByRole("link").evaluate((e) => (e as HTMLElement).innerText);
  expect(w).not.toContain("Metodeog");
});

test("a shouted or broken hash falls back field by field and the address bar shows what the page shows", async ({ page }) => {
  await page.goto("/#behandling=KUNSTIG-HOFTE&region=xxx");
  await expect(page.getByLabel("Behandling", { exact: true })).toHaveValue("kunstig-hofte");
  await expect(page).toHaveURL(/#behandling=kunstig-hofte&region=hele-landet$/);
});

test("the selects wait for the script, so a choice always changes the answer under it", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.getByLabel("Behandling", { exact: true })).toBeDisabled();
  // The no-JS note follows the answer instead of pushing it below the first screen.
  const result = (await page.getByTestId("result").boundingBox())!;
  expect(result.y).toBeLessThan(740);
  await ctx.close();
});

test("old figures: the flag is plain text, not a boxed badge", async ({ page }) => {
  const old = Date.parse(`${manifest.sources[0].period.latestEnd}T12:00:00Z`) + (STALE_DAYS + 1) * 86_400_000;
  await page.clock.setFixedTime(new Date(old));
  await page.goto("/speciale/brok/sjaelland");
  const flag = page.getByTestId("my-region").getByTestId("stale-flag");
  await expect(flag).toBeVisible();
  const box = await flag.evaluate((e) => ({ border: getComputedStyle(e).borderTopWidth, pad: getComputedStyle(e).paddingLeft }));
  expect(box).toEqual({ border: "0px", pad: "0px" });
});

test("region page on a phone: one link near the result reaches the other treatments, region kept (T6)", async ({ page }) => {
  await page.goto("/speciale/galdesten/sjaelland");
  const jump = page.getByTestId("other-treatments-jump");
  expect((await jump.boundingBox())!.y).toBeLessThan((await page.getByTestId("region-history").boundingBox())!.y);
  await jump.click();
  await expect(page).toHaveURL(/#andre-behandlinger$/);
  await expect(page.getByRole("link", { name: "Brokoperation" }).last()).toHaveAttribute("href", "/speciale/brok/sjaelland");
  // The chosen region's own row is not a link to the page it is on.
  await expect(page.getByTestId("result").locator('[aria-current="page"]')).toHaveText("Region Sjælland");
});

test("desktop region page: the history table spans its panel", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  const panel = (await page.getByTestId("region-history").boundingBox())!;
  const table = (await page.getByTestId("history").locator("table").first().boundingBox())!;
  expect(table.width).toBeGreaterThan(panel.width - 60);
});

test("320 px: the header stays one line", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  expect(await page.locator("header").evaluate((e) => (e as HTMLElement).offsetHeight)).toBeLessThanOrEqual(68);
  await expect(page.getByRole("navigation", { name: "Hovedmenu" }).getByRole("link")).toHaveAccessibleName("Metode og kilder");
});

// Measured against the layout width (`clientWidth`), not `window.innerWidth`: on a phone (and in this mobile project)
// innerWidth grows with content that overflows, so the old check read 467 - 467 = 0 while every region page scrolled
// sideways by 147 px (funnel pass 24.11.2026 k). All 63 pages: tests/e2e/large-text.spec.ts.
test("text at 200 % (browser text size): no page scrolls sideways at 320 px", async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 812 });
  const cdp = await context.newCDPSession(page);
  await cdp.send("Page.enable");
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32 } });
  for (const path of ["/", "/speciale/somatik", "/speciale/somatik/hovedstaden", "/metode", "/findes-ikke"]) {
    await page.goto(path);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over, path).toBeLessThanOrEqual(0);
  }
});

test("secondary pages: /metode has a breadcrumb and its own share card; the 404 has its own title and no canonical", async ({ page }) => {
  await page.goto("/metode");
  await expect(page.getByTestId("breadcrumb")).toBeVisible();
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", /\/metode$/);
  await page.goto("/findes-ikke");
  await expect(page).toHaveTitle(/^Siden findes ikke/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await page.goto("/speciale/brok/sjaelland");
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", "Speciallægetjek");
});

test("no layout-property animation: bars change with the figure, instantly (baseline-ui)", async ({ page }) => {
  await page.goto("/");
  const durations = await page.locator(".bar-fill").evaluateAll((els) => els.map((el) => getComputedStyle(el).transitionDuration));
  for (const d of durations) expect(d).toBe("0s");
});
