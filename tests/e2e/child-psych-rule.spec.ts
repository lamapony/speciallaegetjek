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

// Funnel pass 24.11.2026 (p): home's next step prints the chosen treatment's rule only, as the result pages do.
const GROUPS = ["somatik", "psykiatri-voksne", "boerne-og-ungdomspsykiatri", "alle-operationer", "knogler-muskler-led", "kunstig-hofte", "kunstigt-knae", "brok", "galdesten", "menisk"];
const PLACES = ["hele-landet", ...REGIONS];

test("home: every one of the 60 choices prints one rule in the next step, the chosen treatment's", async ({ page }) => {
  for (const g of GROUPS) {
    for (const r of PLACES) {
      await page.goto(`/#behandling=${g}&region=${r}`);
      await expect(page.getByLabel("Behandling", { exact: true })).toHaveValue(g);
      const rights = page.locator('[data-testid="rights"]:visible');
      const rule = rights.getByTestId("extended-choice");
      await expect(rule, `${g} ${r}`).toHaveCount(1);
      await expect(rule, `${g} ${r}`).toHaveAttribute("data-rule", g === "boerne-og-ungdomspsykiatri" ? "child-psych" : "general");
      await expect(rights.getByTestId("child-psych-rule"), `${g} ${r}`).toHaveCount(0);
      if (g !== "boerne-og-ungdomspsykiatri") await expect(rights, `${g} ${r}`).not.toContainText("børne- og ungdomspsykiatrien");
    }
  }
});

test("home: the rule changes with the picker, both ways, and the static HTML has the 30 days", async ({ page }) => {
  await page.goto("/");
  const rights = page.locator('[data-testid="rights"]:visible');
  const rule = rights.getByTestId("extended-choice");
  await expect(rule).toHaveAttribute("data-rule", "general");
  await page.getByLabel("Behandling", { exact: true }).selectOption("boerne-og-ungdomspsykiatri");
  await expect(rule).toHaveAttribute("data-rule", "child-psych");
  await expect(rule).toContainText("inden for 1 måned");
  await expect(rule).not.toContainText("30 dage");
  await expect(rule.getByRole("link", { name: "lov nr. 1762 af 29. december 2025" })).toHaveAttribute("href", LAW);
  await page.getByLabel("Behandling", { exact: true }).selectOption("brok");
  await expect(rule).toHaveAttribute("data-rule", "general");
  await expect(rights).not.toContainText("børne- og ungdomspsykiatrien");
  const html = await (await page.request.get("/")).text();
  expect(html.match(/data-testid="extended-choice"/g)).toHaveLength(1);
  expect(html).not.toContain('data-testid="child-psych-rule"');
});

// Base: the link's box ended at 899 px of 900 for every choice. Now 747 for the default and brokoperation; child
// psychiatry's longer rule keeps it on the screen (891), as on that group's own pages.
test("1440 × 900: home's Mit Sygehusvalg link is on the first screen with room to spare, and still on it for child psychiatry", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [hash, max] of [["", 800], ["#behandling=brok&region=sjaelland", 800], ["#behandling=boerne-og-ungdomspsykiatri&region=sjaelland", 900]] as const) {
    await page.goto(`/${hash}`);
    const link = (await page.locator('[data-testid="rights"]:visible').getByRole("link", { name: /Mit Sygehusvalg/ }).boundingBox())!;
    expect(link.y + link.height, hash || "/").toBeLessThanOrEqual(max);
  }
});

test("1440 × 768: home's sticky next-step column still fits the screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 768 });
  for (const hash of ["", "#behandling=boerne-og-ungdomspsykiatri&region=sjaelland"]) {
    await page.goto(`/${hash}`);
    const box = (await page.locator('[data-testid="rights"]:visible').boundingBox())!;
    expect(box.height + 24, hash || "/").toBeLessThanOrEqual(768);
  }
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
