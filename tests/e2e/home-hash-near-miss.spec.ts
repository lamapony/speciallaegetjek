import { expect, test } from "@playwright/test";
import { waits } from "./helpers";

// Funnel pass 24.11.2026 o: home keeps its choice in the address (`/#behandling=kunstig-hofte&region=nordjylland`), the
// address a reader copies from the bar or reaches through a result page's "Forside". Pasted into an SMS or a post, the
// link can pick up the sentence's full stop or bracket, and an email or a page's source can hand on `&` as `&amp;`.
// Home used to drop such a value without a word and show "Hele landet": the daughter saw 20 days for Nordjylland, her
// mother 41 days for the country. Home now reads those addresses the way the 404 reads a damaged path (#27), with the
// same folding, and the address bar shows the clean link.

const CASES: [string, string, string][] = [
  // [hash as received, treatment, region]
  ["#behandling=kunstig-hofte&region=nordjylland.", "kunstig-hofte", "nordjylland"],
  ["#behandling=kunstig-hofte&region=nordjylland)", "kunstig-hofte", "nordjylland"],
  ["#behandling=kunstig-hofte&region=nordjylland,", "kunstig-hofte", "nordjylland"],
  ["#behandling=kunstig-hofte&amp;region=nordjylland", "kunstig-hofte", "nordjylland"],
  ["#behandling=brok&region=sj%C3%A6lland", "brok", "sjaelland"],
  ["#behandling=brok&region=Region-Sj%C3%A6lland", "brok", "sjaelland"],
  ["#behandling=Kunstig%20hofte&region=Region%20Syddanmark", "kunstig-hofte", "syddanmark"],
  ["#behandling=galdesten&region=aalborg", "galdesten", "nordjylland"],
  ["#behandling=menisk.", "menisk", "hele-landet"],
];

for (const [hash, group, region] of CASES) {
  test(`home opens ${hash} on ${group} and ${region}, with the clean address`, async ({ page }) => {
    await page.goto(`/${hash}`);
    await expect(page.getByLabel("Behandling", { exact: true })).toHaveValue(group);
    await expect(page.getByLabel("Din region", { exact: true })).toHaveValue(region);
    await expect(page.getByTestId("my-region")).toHaveAttribute("data-record-id", `${group}|${region}|${waits.latestQuarter}`);
    await expect(page).toHaveURL(new RegExp(`/#behandling=${group}&region=${region}$`));
  });
}

test("a value that names nothing still falls back field by field, never to another treatment or region", async ({ page }) => {
  await page.goto("/#behandling=hofte&region=nordjylland.");
  await expect(page.getByLabel("Behandling", { exact: true })).toHaveValue("somatik");
  await expect(page.getByLabel("Din region", { exact: true })).toHaveValue("nordjylland");
  await page.goto("/#behandling=kunstig-hofte&region=jylland");
  await expect(page.getByLabel("Behandling", { exact: true })).toHaveValue("kunstig-hofte");
  await expect(page.getByLabel("Din region", { exact: true })).toHaveValue("hele-landet");
});
