import { expect, test } from "@playwright/test";
import { REGIONS, byId, groups, waits } from "./helpers";

// Funnel pass 23.11.2026 d: the breadcrumb's way home carries the page's choice in the hash, so home opens on the same
// treatment (and region) and the reader changes one picker instead of two. The hash never reaches the server.

const crumb = (page: import("@playwright/test").Page) => page.getByRole("navigation", { name: "Brødkrumme" });

test("treatment page on a phone: 'Til forsiden' opens home on that treatment, region left at home's default", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte");
  const back = crumb(page).getByRole("link", { name: "Til forsiden" });
  await expect(back).toHaveAttribute("href", "/#behandling=kunstig-hofte");
  await back.click();
  await expect(page).toHaveURL(/\/#behandling=kunstig-hofte&region=hele-landet$/);
  await expect(page.getByLabel("Behandling", { exact: true })).toHaveValue("kunstig-hofte");
  await expect(page.getByLabel("Din region", { exact: true })).toHaveValue("hele-landet");
  await expect(page.getByTestId("result").getByRole("heading", { level: 2 })).toContainText("Kunstig hofte");
  // One pick away from her own region on the same treatment.
  await page.getByLabel("Din region", { exact: true }).selectOption("nordjylland");
  await expect(page.getByTestId("my-region")).toHaveAttribute("data-record-id", `kunstig-hofte|nordjylland|${waits.latestQuarter}`);
});

test("region page at desktop: 'Forside' opens home with the treatment and the region already chosen", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/speciale/brok/sjaelland");
  await crumb(page).getByRole("link", { name: "Forside", exact: true }).click();
  await expect(page).toHaveURL(/\/#behandling=brok&region=sjaelland$/);
  await expect(page.getByLabel("Behandling", { exact: true })).toHaveValue("brok");
  await expect(page.getByLabel("Din region", { exact: true })).toHaveValue("sjaelland");
  const mine = byId.get(`brok|sjaelland|${waits.latestQuarter}`)!;
  await expect(page.getByTestId("my-region")).toHaveAttribute("data-record-id", mine.id);
  await expect(page.locator('[data-testid="wait-row"][data-record-id^="brok|sjaelland"]')).toContainText("din region");
  // A full load of the same address (reload, or the link opened in a new tab) shows the same choice without errors.
  await page.reload();
  await expect(page.getByLabel("Din region", { exact: true })).toHaveValue("sjaelland");
  expect(errors).toEqual([]);
});

test("every result page links home with its own choice; the header logo still starts over", async ({ page }) => {
  for (const g of groups) {
    await page.goto(`/speciale/${g.slug}`);
    await expect(crumb(page).getByRole("link").first()).toHaveAttribute("href", `/#behandling=${g.slug}`);
    await expect(page.locator("header a").first()).toHaveAttribute("href", "/");
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const r of REGIONS) {
    await page.goto(`/speciale/menisk/${r}`);
    await expect(crumb(page).getByRole("link", { name: "Forside", exact: true })).toHaveAttribute("href", `/#behandling=menisk&region=${r}`);
  }
});

test("the way home sends no choice to the server: the request for home has no query", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (req) => asked.push(req.url()));
  await page.goto("/speciale/galdesten/hovedstaden");
  await page.setViewportSize({ width: 1440, height: 900 });
  await crumb(page).getByRole("link", { name: "Forside", exact: true }).click();
  await expect(page.getByLabel("Din region", { exact: true })).toHaveValue("hovedstaden");
  for (const u of asked) expect(u).not.toMatch(/behandling=|region=/);
});
