// Pins the funnel pass of 25.11.2026 (n): on home, each region name in "Hvilken region hører min kommune til?" picks
// that region directly (1 tap), closing the disclosure and returning focus to "Din region" so the new answer is on
// screen without scrolling back up 400 to 612 px to use the select.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { REGIONS, byId, daDays, waits } from "./helpers";

const NAMES: Record<string, string> = {
  hovedstaden: "Region Hovedstaden",
  midtjylland: "Region Midtjylland",
  nordjylland: "Region Nordjylland",
  sjaelland: "Region Sjælland",
  syddanmark: "Region Syddanmark",
};

for (const [width, height] of [[375, 812], [1440, 900]] as const) {
  test(`home at ${width} px: tapping a region in the municipality list picks it directly, closes the list and brings the answer back into view`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/#behandling=kunstig-hofte&region=hele-landet");
    const regionSelect = page.getByLabel("Din region", { exact: true });
    await expect(regionSelect).toBeEnabled();

    const help = page.getByTestId("region-help");
    await help.locator("summary").click();
    await expect(help).toHaveAttribute("open", "");
    await expect(help.getByRole("button")).toHaveCount(REGIONS.length);

    // Zero sideways scroll, >= 44 px tap targets on every region button (without overlapping summary), and zero axe violations.
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    const targets = await help.evaluate((el) => {
      const summaryBottom = el.querySelector("summary")!.getBoundingClientRect().bottom;
      return [...el.querySelectorAll("button")].map((btn) => {
        const rect = btn.getBoundingClientRect();
        const after = getComputedStyle(btn, "::after");
        const topGrow = after.position === "absolute" ? -Math.min(0, parseFloat(after.top) || 0) : 0;
        const bottomGrow = after.position === "absolute" ? -Math.min(0, parseFloat(after.bottom) || 0) : 0;
        return { name: btn.textContent?.trim(), h: rect.height + topGrow + bottomGrow, top: rect.top - topGrow, summaryBottom };
      });
    });
    for (const t of targets) {
      expect(t.h, t.name).toBeGreaterThanOrEqual(44);
      expect(t.top, t.name).toBeGreaterThanOrEqual(t.summaryBottom - 1);
    }
    const axe = await new AxeBuilder({ page })
      .include('[data-testid="region-help"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"])
      .analyze();
    expect(axe.violations.map((v) => v.id)).toEqual([]);

    // Pick Syddanmark (last in the list, below the fold on both 375 × 812 and 1440 × 900): scroll to it, then tap.
    const syddanmark = help.getByRole("button", { name: "Vælg Region Syddanmark" });
    await syddanmark.scrollIntoViewIfNeeded();
    await syddanmark.click();

    await expect(help).not.toHaveAttribute("open", "");
    await expect(regionSelect).toHaveValue("syddanmark");
    await expect(regionSelect).toBeFocused();
    await expect(page).toHaveURL(/#behandling=kunstig-hofte&region=syddanmark$/);
    await expect(page).toHaveTitle("Ventetid på kunstig hofte i Region Syddanmark | Speciallægetjek");

    const rec = byId.get(`kunstig-hofte|syddanmark|${waits.latestQuarter}`)!;
    const fig = page.getByTestId("my-region");
    await expect(fig).toHaveAttribute("data-record-id", rec.id);
    await expect(fig).toContainText(daDays(rec.waitDays!));
    await expect(fig).toBeInViewport();
    await expect(page.getByTestId("result").getByText("Hele landet:").first()).toBeInViewport();

    // Dependent home blocks follow the pick: patient guidance, closest-group links, and /metode carry.
    await expect(page.getByTestId("patient-guidance")).toHaveAttribute("data-region", "syddanmark");
    await expect(page.getByTestId("not-listed").getByRole("link", { name: "Alle operationer" })).toHaveAttribute(
      "href",
      "/speciale/alle-operationer/syddanmark",
    );
  });
}

test("home: reopening with a region chosen puts it first in bold without a button, and switching takes one tap", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/#behandling=kunstig-hofte&region=syddanmark");
  await expect(page.getByLabel("Din region", { exact: true })).toBeEnabled();

  const help = page.getByTestId("region-help");
  await help.locator("summary").click();
  const rows = help.locator("[data-region]");
  await expect(rows.first()).toHaveAttribute("data-region", "syddanmark");
  await expect(rows.first()).toHaveAttribute("data-current", "");
  await expect(rows.first().getByRole("button")).toHaveCount(0);
  await expect(help.getByRole("button")).toHaveCount(REGIONS.length - 1);

  // Hedensted is in Region Midtjylland: one tap switches to Midtjylland while keeping kunstig hofte.
  await help.getByRole("button", { name: "Vælg Region Midtjylland" }).click();
  await expect(help).not.toHaveAttribute("open", "");
  await expect(page.getByLabel("Din region", { exact: true })).toHaveValue("midtjylland");
  await expect(page).toHaveURL(/#behandling=kunstig-hofte&region=midtjylland$/);
  await expect(page.getByTestId("my-region")).toContainText("Region Midtjylland");
});

test("home: every one of the five regions can be picked from the municipality list without sending the choice in any request", async ({ page }) => {
  await page.goto("/#behandling=brok&region=hele-landet");
  const regionSelect = page.getByLabel("Din region", { exact: true });
  await expect(regionSelect).toBeEnabled();

  const requests: string[] = [];
  page.on("request", (req) => requests.push(req.url()));

  const help = page.getByTestId("region-help");
  for (const slug of REGIONS) {
    await help.locator("summary").click();
    await help.getByRole("button", { name: `Vælg ${NAMES[slug]}` }).click();
    await expect(help).not.toHaveAttribute("open", "");
    await expect(regionSelect).toHaveValue(slug);
    await expect(page).toHaveURL(new RegExp(`#behandling=brok&region=${slug}$`));
  }
  const choicePattern = new RegExp(`behandling|region|brok|${REGIONS.join("|")}`, "i");
  for (const url of requests) expect(url, url).not.toMatch(choicePattern);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)).toBe(0);
});

test("home: keyboard activation picks the region, closes the list and moves focus to 'Din region'", async ({ page }) => {
  await page.goto("/#behandling=kunstig-hofte&region=hele-landet");
  const regionSelect = page.getByLabel("Din region", { exact: true });
  await expect(regionSelect).toBeEnabled();

  const help = page.getByTestId("region-help");
  await help.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(help).toHaveAttribute("open", "");

  const nordjylland = help.getByRole("button", { name: "Vælg Region Nordjylland" });
  await nordjylland.focus();
  await page.keyboard.press("Enter");

  await expect(help).not.toHaveAttribute("open", "");
  await expect(regionSelect).toHaveValue("nordjylland");
  await expect(regionSelect).toBeFocused();
  await expect(page.getByTestId("my-region")).toContainText("Region Nordjylland");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("home's municipality list renders bold region names and no dead buttons", async ({ page }) => {
    await page.goto("/");
    const help = page.getByTestId("region-help");
    await help.locator("summary").click();
    await expect(help.getByRole("button")).toHaveCount(0);
    await expect(help.locator('[data-region="nordjylland"]')).toContainText("Region Nordjylland: Brønderslev,");
  });
});
