// Pins the round 1 redesign additions (docs/redesign/ROUNDS.md, INVENTORY.md "Round checks").
import { expect, test } from "@playwright/test";
import { NEXT_RELEASE } from "../../src/lib/constants";
import { groups, manifest } from "./helpers";

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("home still answers (national default) and offers every treatment page", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("my-region")).toContainText("gennemsnitlig ventetid i hele landet");
    const links = page.getByTestId("noscript-links").getByRole("link");
    await expect(links).toHaveCount(groups.length);
    await links.first().click();
    await expect(page).toHaveURL(new RegExp(`/speciale/${groups[0].slug}$`));
    await expect(page.getByTestId("wait-row")).toHaveCount(5);
  });
});

test("404 is not a dead end: front page, method page and every treatment page", async ({ page }) => {
  await page.goto("/findes-ikke");
  await expect(page.getByRole("link", { name: "Gå til forsiden" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: "Metode og kilder" })).toBeVisible();
  await expect(page.getByTestId("notfound-groups").getByRole("link")).toHaveCount(groups.length);
  // The footer sits at the bottom of a short page.
  const footerBottom = await page.locator("footer").evaluate((f) => f.getBoundingClientRect().bottom);
  expect(footerBottom).toBeGreaterThanOrEqual((page.viewportSize()?.height ?? 0) - 1);
});

test("breadcrumbs lead back up from treatment and region pages", async ({ page }) => {
  await page.goto("/speciale/brok/sjaelland");
  const crumb = page.getByRole("navigation", { name: "Brødkrumme" });
  await expect(crumb.locator('[aria-current="page"]')).toHaveText("Region Sjælland");
  await crumb.getByRole("link", { name: "Brokoperation" }).click();
  await expect(page).toHaveURL(/\/speciale\/brok$/);
  await page.getByRole("navigation", { name: "Brødkrumme" }).getByRole("link", { name: "Forside" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("treatment page leads with the national figure, from the data", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte");
  const fig = page.getByTestId("national-figure");
  await expect(fig).toHaveAttribute("data-record-id", `kunstig-hofte|hele-landet|${manifest.sources[0].period.latest}`);
  await expect(fig.locator('[data-figure="wait"]')).toHaveCount(1);
});

test("next release cue shows before the planned date and hides after it", async ({ page }) => {
  const planned = Date.parse(`${NEXT_RELEASE.value}T00:00:00Z`);
  await page.clock.setFixedTime(new Date(planned - 86_400_000));
  await page.goto("/");
  await expect(page.getByTestId("result").getByTestId("next-release")).toBeVisible();
  await page.clock.setFixedTime(new Date(planned + 86_400_000));
  await page.goto("/speciale/menisk");
  await expect(page.getByTestId("result").getByTestId("source")).toBeVisible();
  await expect(page.getByTestId("next-release")).toHaveCount(0);
});

test("method page carries a schema.org Dataset with the publisher and period", async ({ page }) => {
  await page.goto("/metode");
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(ld["@type"]).toBe("Dataset");
  expect(ld.creator.name).toBe("Sundhedsdatastyrelsen");
  expect(ld.isBasedOn).toBe(manifest.sources[0].pageUrl);
  expect(ld.temporalCoverage).toMatch(new RegExp(`/${manifest.sources[0].period.latestEnd}$`));
});
