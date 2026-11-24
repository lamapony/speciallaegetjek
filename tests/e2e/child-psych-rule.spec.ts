// Funnel pass 24.11.2026 (e): a parent on a børne- og ungdomspsykiatri page read "inden for 30 dage" as the child's right.
// Since 1 January 2026 the law gives 1 month to begin the examinations and 2 months to begin treatment, from the referral.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const REGIONS = ["hovedstaden", "midtjylland", "nordjylland", "sjaelland", "syddanmark"];
const CHILD_PAGES = ["/speciale/boerne-og-ungdomspsykiatri", ...REGIONS.map((r) => `/speciale/boerne-og-ungdomspsykiatri/${r}`)];
const LAW = "https://www.retsinformation.dk/eli/lta/2025/1762";

for (const width of [375, 1440]) {
  test(`every børne- og ungdomspsykiatri page prints the child rule once, from the law, and not the 30 days, at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of CHILD_PAGES) {
      await page.goto(path);
      const rule = page.locator('[data-testid="extended-choice"]:visible');
      await expect(rule, path).toHaveCount(1);
      await expect(rule, path).toHaveAttribute("data-rule", "child-psych");
      await expect(rule).toContainText("inden for 1 måned");
      await expect(rule).toContainText("inden for 2 måneder efter henvisningen");
      await expect(rule).toContainText("dit barns eget forløb, ikke regionens gennemsnit");
      await expect(rule).toContainText("henvisninger fra 1. januar 2026");
      await expect(rule).not.toContainText("30 dage");
      await expect(rule.getByRole("link", { name: "lov nr. 1762 af 29. december 2025" })).toHaveAttribute("href", LAW);
      await expect(page.locator('[data-testid="child-psych-rule"]:visible'), path).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(width);
    }
  });
}

test("other treatments' pages keep the 30-day rule and say nothing about child psychiatry", async ({ page }) => {
  for (const path of ["/speciale/psykiatri-voksne/sjaelland", "/speciale/kunstigt-knae", "/speciale/somatik/nordjylland"]) {
    await page.goto(path);
    const rule = page.locator('[data-testid="extended-choice"]:visible');
    await expect(rule, path).toHaveAttribute("data-rule", "general");
    await expect(rule).toContainText("inden for 30 dage");
    await expect(page.locator('[data-testid="child-psych-rule"]'), path).toHaveCount(0);
  }
});

test("home: the 30 days, then the child rule right under it, in the next-step block, at 375 and 1440", async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#behandling=boerne-og-ungdomspsykiatri&region=sjaelland");
    const rights = page.locator('[data-testid="rights"]:visible');
    const general = rights.getByTestId("extended-choice");
    const child = rights.getByTestId("child-psych-rule");
    await expect(general).toHaveAttribute("data-rule", "general");
    await expect(child).toContainText("I børne- og ungdomspsykiatrien er fristerne andre");
    await expect(child.getByRole("link", { name: "lov nr. 1762 af 29. december 2025" })).toHaveAttribute("href", LAW);
    const g = (await general.boundingBox())!;
    const c = (await child.boundingBox())!;
    expect(c.y).toBeGreaterThanOrEqual(g.y + g.height);
    expect(c.y - (g.y + g.height)).toBeLessThan(24);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test("1440 × 768: home's sticky next-step column still fits the screen with the added line", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 768 });
  await page.goto("/");
  const box = (await page.locator('[data-testid="rights"]:visible').boundingBox())!;
  expect(box.height + 24).toBeLessThanOrEqual(768);
});

test("/metode lists the child deadlines with the law as source", async ({ page }) => {
  await page.goto("/metode");
  await expect(page.getByText("Børne- og ungdomspsykiatri: udredningen begynder inden for 1 måned")).toBeVisible();
  await expect(page.locator(`a[href="${LAW}"]`)).toHaveCount(1);
});

test("axe: a børne- og ungdomspsykiatri region page at 375", async ({ page }) => {
  await page.goto("/speciale/boerne-og-ungdomspsykiatri/syddanmark");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
});
