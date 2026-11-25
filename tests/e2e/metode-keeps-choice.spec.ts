import { expect, test, type Page } from "@playwright/test";
import { REGIONS, groups, waits } from "./helpers";

// Funnel pass 25.11.2026 m: a reader who checks the method (T5) and taps /metode's way home used to get home's
// defaults, "Alle behandlinger på sygehus (somatik)" and "Hele landet", and had to pick both again. Links to /metode
// now carry the reader's choice in the hash, and /metode's "Til forsiden" / "Forside" gives it back. Hash only.

const crumb = (page: Page) => page.getByRole("navigation", { name: "Brødkrumme" });
const headerMethod = (page: Page) => page.getByRole("navigation", { name: "Hovedmenu" }).getByRole("link");
const treatment = (page: Page) => page.getByLabel("Behandling", { exact: true });
const region = (page: Page) => page.getByLabel("Din region", { exact: true });

test("home on a phone: header link, method page, 'Til forsiden' opens home on the same treatment and region", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/#behandling=kunstig-hofte&region=nordjylland");
  await expect(headerMethod(page)).toHaveAttribute("href", "/metode#behandling=kunstig-hofte&region=nordjylland");
  await headerMethod(page).click();
  await expect(page).toHaveURL(/\/metode#behandling=kunstig-hofte&region=nordjylland$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Metode og kilder");
  // The method page opens at its top, not at some anchor.
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(10);
  const back = crumb(page).getByRole("link", { name: "Til forsiden" });
  await expect(back).toHaveAttribute("href", "/#behandling=kunstig-hofte&region=nordjylland");
  await back.click();
  await expect(page).toHaveURL(/\/#behandling=kunstig-hofte&region=nordjylland$/);
  await expect(treatment(page)).toHaveValue("kunstig-hofte");
  await expect(region(page)).toHaveValue("nordjylland");
  await expect(page.getByTestId("my-region")).toHaveAttribute("data-record-id", `kunstig-hofte|nordjylland|${waits.latestQuarter}`);
  expect(errors).toEqual([]);
});

test("home: the links follow the pickers, the footer link too, and a bare home links a bare /metode", async ({ page }) => {
  await page.goto("/");
  await expect(treatment(page)).toBeEnabled();
  await expect(headerMethod(page)).toHaveAttribute("href", "/metode");
  await treatment(page).selectOption("brok");
  await region(page).selectOption("sjaelland");
  await expect(headerMethod(page)).toHaveAttribute("href", "/metode#behandling=brok&region=sjaelland");
  await expect(page.locator("footer").getByRole("link", { name: "Metode og kilder" })).toHaveAttribute("href", "/metode#behandling=brok&region=sjaelland");
  // An in-page anchor is not a choice: home puts its choice back and the link keeps it.
  await page.evaluate(() => { window.location.hash = "speciallaeger"; });
  await expect(page).toHaveURL(/#behandling=brok&region=sjaelland$/);
  await expect(headerMethod(page)).toHaveAttribute("href", "/metode#behandling=brok&region=sjaelland");
  // From the footer, about 5,000 px down, the method page still opens at its top with the header in view.
  const footerLink = page.locator("footer").getByRole("link", { name: "Metode og kilder" });
  await footerLink.scrollIntoViewIfNeeded();
  await footerLink.click();
  await expect(page).toHaveURL(/\/metode#behandling=brok&region=sjaelland$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Metode og kilder");
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(10);
});

test("result pages: header and note links carry the page's choice; /metode hands it back at desktop", async ({ page }) => {
  for (const g of groups) {
    await page.goto(`/speciale/${g.slug}`);
    await expect(headerMethod(page)).toHaveAttribute("href", `/metode#behandling=${g.slug}`);
  }
  for (const r of REGIONS) {
    await page.goto(`/speciale/galdesten/${r}`);
    await expect(headerMethod(page)).toHaveAttribute("href", `/metode#behandling=galdesten&region=${r}`);
    await expect(page.getByTestId("result-note").getByRole("link", { name: "Sådan er tallene opgjort" })).toHaveAttribute("href", `/metode#behandling=galdesten&region=${r}`);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/speciale/galdesten/sjaelland");
  await page.getByTestId("result-note").getByRole("link", { name: "Sådan er tallene opgjort" }).click();
  await expect(page).toHaveURL(/\/metode#behandling=galdesten&region=sjaelland$/);
  await crumb(page).getByRole("link", { name: "Forside", exact: true }).click();
  await expect(page).toHaveURL(/\/#behandling=galdesten&region=sjaelland$/);
  await expect(treatment(page)).toHaveValue("galdesten");
  await expect(region(page)).toHaveValue("sjaelland");
});

test("/metode: an in-page anchor keeps the carried choice; a bare or damaged address still links a bare /", async ({ page }) => {
  await page.goto("/metode#behandling=menisk&region=midtjylland");
  const back = crumb(page).getByRole("link", { name: "Til forsiden" });
  await expect(back).toHaveAttribute("href", "/#behandling=menisk&region=midtjylland");
  await page.getByRole("navigation", { name: "På denne side" }).getByRole("link", { name: "Privatliv" }).click();
  await expect(page).toHaveURL(/\/metode#privatliv$/);
  await expect(back).toHaveAttribute("href", "/#behandling=menisk&region=midtjylland");

  await page.goto("/metode");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(crumb(page).getByRole("link", { name: "Til forsiden" })).toHaveAttribute("href", "/");
  await page.goto("/metode#behandling=%3Cscript%3E&region=x");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(crumb(page).getByRole("link", { name: "Til forsiden" })).toHaveAttribute("href", "/");
  // The search markup's trail stays the canonical bare address.
  const ld = JSON.parse((await page.getByTestId("breadcrumb-ld").textContent())!);
  expect(ld.itemListElement[0].item).not.toContain("#");
});

test("the round trip sends no choice to the server", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (req) => asked.push(`${req.url()} ${req.postData() ?? ""}`));
  await page.goto("/#behandling=menisk&region=nordjylland");
  await expect(headerMethod(page)).toHaveAttribute("href", /menisk/);
  await headerMethod(page).click();
  await expect(page).toHaveURL(/\/metode#/);
  await crumb(page).getByRole("link", { name: "Til forsiden" }).click();
  await expect(region(page)).toHaveValue("nordjylland");
  for (const a of asked) expect(a, a).not.toMatch(/menisk|nordjylland|behandling=|region=/);
});
