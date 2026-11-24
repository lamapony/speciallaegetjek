// Pins the round 1 redesign additions (docs/redesign/ROUNDS.md, INVENTORY.md "Round checks").
import { expect, test } from "@playwright/test";
import { groups, manifest } from "./helpers";

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("home still answers (national default) and offers every treatment page", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("my-region")).toContainText("gennemsnitlig ventetid fra endt udredning til behandling for patienter i hele landet");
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
  // Round 3: the method page is reached from the header (and the footer), not a third link in the body.
  await expect(page.getByRole("navigation", { name: "Hovedmenu" }).getByRole("link", { name: "Metode og kilder" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: "Metode og kilder" })).toHaveCount(0);
  await expect(page.getByTestId("notfound-groups").getByRole("link")).toHaveCount(groups.length);
  // The footer sits at the bottom of a short page.
  const footerBottom = await page.locator("footer").evaluate((f) => f.getBoundingClientRect().bottom);
  expect(footerBottom).toBeGreaterThanOrEqual((page.viewportSize()?.height ?? 0) - 1);
});

test("breadcrumbs lead back up from treatment and region pages", async ({ page }) => {
  await page.goto("/speciale/brok/sjaelland");
  const crumb = page.getByRole("navigation", { name: "Brødkrumme" });
  await expect(crumb.locator('[aria-current="page"]')).toHaveText("Region Sjælland");
  // Phones show the parent alone, worded as a way back.
  await crumb.getByRole("link", { name: "Alle regioner for denne behandling" }).click();
  await expect(page).toHaveURL(/\/speciale\/brok$/);
  // The way home keeps the treatment (funnel pass 23.11.2026 d; back-home.spec.ts covers the rest).
  await page.getByRole("navigation", { name: "Brødkrumme" }).getByRole("link", { name: "Forside" }).click();
  await expect(page).toHaveURL(/\/#behandling=brok&region=hele-landet$/);
});

test("treatment page leads with the national figure, from the data", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte");
  const fig = page.getByTestId("national-figure");
  await expect(fig).toHaveAttribute("data-record-id", `kunstig-hofte|hele-landet|${manifest.sources[0].period.latest}`);
  await expect(fig.locator('[data-figure="wait"]')).toHaveCount(1);
});

test("next release cue shows before the planned date and hides after it", async ({ page }) => {
  // The date the fetcher read from the release calendar (funnel pass 24.11.2026 a); none listed, nothing to show.
  const next = manifest.sources[0].nextRelease;
  test.skip(!next, "the release calendar listed no next edition at the last fetch");
  const planned = Date.parse(`${next!.date}T00:00:00Z`);
  await page.clock.setFixedTime(new Date(planned - 86_400_000));
  await page.goto("/");
  await expect(page.getByTestId("result").getByTestId("next-release")).toBeVisible();
  await page.clock.setFixedTime(new Date(planned + 86_400_000));
  await page.goto("/speciale/menisk");
  await expect(page.getByTestId("result").getByTestId("source")).toBeVisible();
  await expect(page.getByTestId("next-release")).toHaveCount(0);
});

test("method page carries a schema.org Dataset: the site's reproduction, based on the publisher's dataset", async ({ page }) => {
  await page.goto("/metode");
  // Funnel pass 24.11.2026 j: the breadcrumb's BreadcrumbList sits next to it (breadcrumb-ld.spec.ts).
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(2);
  const scripts = page.locator('script[type="application/ld+json"]:not([data-testid="breadcrumb-ld"])');
  await expect(scripts).toHaveCount(1);
  const ld = JSON.parse((await scripts.textContent())!);
  expect(ld["@type"]).toBe("Dataset");
  // Funnel pass 24.11.2026 f: the agency is credited on the source, not named as this page's creator or publisher.
  expect(ld.creator.name).toBe("Speciallægetjek");
  expect(ld.publisher.name).toBe("Speciallægetjek");
  expect(ld.isBasedOn.url).toBe(manifest.sources[0].pageUrl);
  expect(ld.isBasedOn.creator.name).toBe("Sundhedsdatastyrelsen");
  expect(ld.isBasedOn.distribution.contentUrl).toBe(manifest.sources[0].fileUrl);
  expect(ld.description).toContain("egne beregninger baseret på tal fra Sundhedsdatastyrelsen");
  expect(ld.temporalCoverage).toMatch(new RegExp(`/${manifest.sources[0].period.latestEnd}$`));
});

test("choosing a treatment never moves the region select under the finger (every treatment, 375 px)", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  const region = page.getByLabel("Din region", { exact: true });
  const top = async () => (await region.boundingBox())!.y;
  const first = await top();
  for (const g of groups) {
    await page.getByLabel("Behandling", { exact: true }).selectOption(g.slug);
    expect(await top(), g.slug).toBe(first);
  }
  // Each select is described by its hint.
  await expect(page.getByLabel("Behandling", { exact: true })).toHaveAttribute("aria-describedby", /hint/);
});

test("method page: section rail at desktop links to every section", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/metode");
  const rail = page.getByRole("navigation", { name: "På denne side" });
  for (const a of await rail.getByRole("link").all()) {
    const id = (await a.getAttribute("href"))!.slice(1);
    await expect(page.locator(`h2#${id}`)).toHaveCount(1);
  }
  await expect(rail.getByRole("link")).toHaveCount(6);
});
