// Funnel pass 23.11.2026 (n): the next step names what to search for in Mit Sygehusvalg on a treatment's own pages.
import { expect, test } from "@playwright/test";
import { groups, REGIONS } from "./helpers";

const EXPECTED: Record<string, string> = {
  "kunstig-hofte": "Søg der på »Kunstig hofte«.",
  "kunstigt-knae": "Søg der på »Kunstigt knæ«.",
  brok: "Søg der på fx »Lyskebrok« eller »Navlebrok«.",
  galdesten: "Søg der på »Galdesten«.",
  menisk: "Søg der på »Meniskoperation«.",
};

test("every treatment and region page prints the search name under the visible Mit Sygehusvalg link, or none for mixed groups", async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const g of groups) {
      for (const path of [`/speciale/${g.slug}`, ...REGIONS.map((r) => `/speciale/${g.slug}/${r}`)]) {
        await page.goto(path);
        const rights = page.locator('[data-testid="rights"]:visible');
        await expect(rights).toHaveCount(1);
        const term = rights.getByTestId("msv-term");
        if (EXPECTED[g.slug]) {
          await expect(term, path).toHaveText(EXPECTED[g.slug]);
          const link = await rights.getByRole("link", { name: /Mit Sygehusvalg/ }).boundingBox();
          const box = await term.boundingBox();
          expect(box!.y, path).toBeGreaterThanOrEqual(link!.y + link!.height - 1);
          expect(box!.y - (link!.y + link!.height), path).toBeLessThan(8);
        } else {
          await expect(term, path).toHaveCount(0);
        }
      }
    }
  }
});

test("the name takes one line in the desktop side column, and T6's links stay on the first screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const g of Object.keys(EXPECTED)) {
    await page.goto(`/speciale/${g}/sjaelland`);
    const term = page.locator('[data-testid="rights"]:visible').getByTestId("msv-term");
    expect((await term.boundingBox())!.height, g).toBeLessThan(24);
  }
  await page.goto("/speciale/brok/sjaelland");
  expect((await page.getByRole("link", { name: "Galdestensoperation" }).boundingBox())!.y).toBeLessThan(900);
});

// Funnel pass 24.11.2026 (l): home's next step follows the treatment picker. It named nothing before, so a reader who
// chose "Galdestensoperation" on home typed our name in Mit Sygehusvalg and found nothing.
test("home: the search name under Mit Sygehusvalg follows the picker; a region choice leaves it", async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const rights = page.getByTestId("rights");
    const term = rights.getByTestId("msv-term");
    // The default (all treatments) mixes many treatments: no name, and none in the static HTML either.
    await expect(page.getByLabel("Behandling", { exact: true })).toBeEnabled();
    await expect(term).toHaveCount(0);
    const select = page.getByLabel("Behandling", { exact: true });
    for (const g of groups) {
      await select.selectOption(g.slug);
      if (EXPECTED[g.slug]) {
        await expect(term, `${g.slug} @${width}`).toHaveText(EXPECTED[g.slug]);
        const link = await rights.getByRole("link", { name: /Mit Sygehusvalg/ }).boundingBox();
        const box = await term.boundingBox();
        expect(box!.y).toBeGreaterThanOrEqual(link!.y + link!.height - 1);
        expect(box!.y - (link!.y + link!.height)).toBeLessThan(8);
      } else {
        await expect(term, `${g.slug} @${width}`).toHaveCount(0);
      }
    }
    // A region choice does not change it.
    await select.selectOption("galdesten");
    await page.getByLabel("Din region", { exact: true }).selectOption("syddanmark");
    await expect(term).toHaveText(EXPECTED.galdesten);
  }
});

test("home: a sent link and the breadcrumb's way home name the linked treatment, and leaving home keeps pages their own", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const forside = () => page.getByRole("navigation", { name: "Brødkrumme" }).getByRole("link", { name: "Forside", exact: true });
  await page.goto("/#behandling=brok&region=sjaelland");
  await expect(page.getByTestId("rights").getByTestId("msv-term")).toHaveText(EXPECTED.brok);
  // Away to a mixed group's region page and back by its breadcrumb: the name follows that page's treatment.
  await page.goto("/speciale/somatik/nordjylland");
  await expect(page.locator('[data-testid="rights"]:visible').getByTestId("msv-term")).toHaveCount(0);
  await forside().click();
  await expect(page).toHaveURL(/#behandling=somatik&region=nordjylland$/);
  await expect(page.getByTestId("rights").getByTestId("msv-term")).toHaveCount(0);
  // Client navigation from a named treatment's page home keeps the name in step with the picker.
  await page.goto("/speciale/menisk/midtjylland");
  await forside().click();
  await expect(page).toHaveURL(/#behandling=menisk&region=midtjylland$/);
  await expect(page.getByTestId("rights").getByTestId("msv-term")).toHaveText(EXPECTED.menisk);
});

test("home: choosing a treatment never moves the pickers or the answer above the next step", async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const select = page.getByLabel("Behandling", { exact: true });
    await expect(select).toBeEnabled();
    const before = (await select.boundingBox())!.y;
    const region = (await page.getByLabel("Din region", { exact: true }).boundingBox())!.y;
    await select.selectOption("brok");
    await expect(page.getByTestId("rights").getByTestId("msv-term")).toBeVisible();
    expect((await select.boundingBox())!.y).toBe(before);
    expect((await page.getByLabel("Din region", { exact: true }).boundingBox())!.y).toBe(region);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test("home at 1440 × 768: the sticky next step still fits the screen with the longest name", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 768 });
  await page.goto("/#behandling=brok&region=syddanmark");
  const rights = page.getByTestId("rights");
  await expect(rights.getByTestId("msv-term")).toHaveText(EXPECTED.brok);
  const box = (await rights.boundingBox())!;
  // lg:top-6 (24 px) plus the box: under 768, so the sticky column never hides its last line.
  expect(24 + box.height).toBeLessThanOrEqual(768);
});
