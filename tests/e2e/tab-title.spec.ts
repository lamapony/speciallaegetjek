import { expect, test, type Page } from "@playwright/test";
import { REGIONS, groups } from "./helpers";

// Funnel pass 24.11.2026 i: home with a choice in its address names the tab, the bookmark and the history entry after
// that choice, in the result page's own title. Before, every choice was "Speciallægetjek: ventetid til behandling i din
// region", so two treatments in two tabs, or a choice saved for later, could not be told apart. A bare "/" keeps the
// home title: that is the one a search engine reads.

const HOME_TITLE = "Speciallægetjek: ventetid til behandling i din region";
const ready = (page: Page) => expect(page.getByLabel("Behandling", { exact: true })).toBeEnabled();

/** The <title> the static result page itself is served with. */
async function servedTitle(page: Page, path: string) {
  const html = await (await page.request.get(path)).text();
  return html.match(/<title>(.*?)<\/title>/)![1].replace(/&amp;/g, "&");
}

test("a bare / keeps the home title after the script starts", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await expect(page).toHaveTitle(HOME_TITLE);
});

test("a sent link names the tab after its choice, in the region page's own title", async ({ page }) => {
  await page.goto("/#behandling=kunstig-hofte&region=nordjylland");
  await ready(page);
  await expect(page).toHaveTitle("Ventetid på kunstig hofte i Region Nordjylland | Speciallægetjek");
  expect(await page.title()).toBe(await servedTitle(page, "/speciale/kunstig-hofte/nordjylland"));
});

test("the pickers rename the tab: a region gives the region page's title, 'Hele landet' the treatment page's", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await page.getByLabel("Behandling", { exact: true }).selectOption("brok");
  await expect(page).toHaveTitle(await servedTitle(page, "/speciale/brok"));
  await page.getByLabel("Din region", { exact: true }).selectOption("sjaelland");
  await expect(page).toHaveTitle(await servedTitle(page, "/speciale/brok/sjaelland"));
  await page.getByLabel("Din region", { exact: true }).selectOption("hele-landet");
  await expect(page).toHaveTitle(await servedTitle(page, "/speciale/brok"));
});

test("every treatment and place on home carries its result page's title", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  for (const g of groups) {
    for (const region of ["hele-landet", ...REGIONS]) {
      const path = region === "hele-landet" ? `/speciale/${g.slug}` : `/speciale/${g.slug}/${region}`;
      const want = await servedTitle(page, path);
      await page.evaluate((h) => { window.location.hash = h; }, `behandling=${g.slug}&region=${region}`);
      await expect(page, `${g.slug} ${region}`).toHaveTitle(want);
    }
  }
});

test("the breadcrumb's way home keeps the page's title, and stays so", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/speciale/brok/sjaelland");
  const want = await page.title();
  await page.getByRole("navigation", { name: "Brødkrumme" }).getByRole("link", { name: "Forside", exact: true }).click();
  await expect(page).toHaveURL(/\/#behandling=brok&region=sjaelland$/);
  await expect(page).toHaveTitle(want);
  // Nothing that arrives after the navigation (metadata, a late render) puts the generic title back.
  await page.waitForTimeout(500);
  await expect(page).toHaveTitle(want);
});

test("an in-page anchor keeps the title; leaving home gives the next page its own", async ({ page }) => {
  await page.goto("/#behandling=kunstig-hofte&region=syddanmark");
  await ready(page);
  const chosen = "Ventetid på kunstig hofte i Region Syddanmark | Speciallægetjek";
  await expect(page).toHaveTitle(chosen);
  await page.evaluate(() => { window.location.hash = "speciallaeger"; });
  await expect(page).toHaveURL(/#behandling=kunstig-hofte&region=syddanmark$/);
  await expect(page).toHaveTitle(chosen);
  await page.getByRole("link", { name: "Metode og kilder" }).first().click();
  // The link carries the choice in /metode's hash (funnel pass 25.11.2026 m); the title is still /metode's own.
  await expect(page).toHaveURL(/\/metode#behandling=kunstig-hofte&region=syddanmark$/);
  await expect(page).toHaveTitle("Metode og kilder | Speciallægetjek");
  await page.goBack();
  await expect(page).toHaveURL(/#behandling=kunstig-hofte&region=syddanmark$/);
  await expect(page).toHaveTitle(chosen);
});

test("a link from home's answer to a result page gives that page its own title, not home's choice", async ({ page }) => {
  await page.goto("/#behandling=kunstig-hofte&region=syddanmark");
  await ready(page);
  await expect(page).toHaveTitle("Ventetid på kunstig hofte i Region Syddanmark | Speciallægetjek");
  await page.getByRole("link", { name: "Ventetid på kunstig hofte, alle regioner" }).click();
  await expect(page).toHaveURL(/\/speciale\/kunstig-hofte$/);
  const want = await servedTitle(page, "/speciale/kunstig-hofte");
  await expect(page).toHaveTitle(want);
  await page.waitForTimeout(500);
  await expect(page).toHaveTitle(want);
});
