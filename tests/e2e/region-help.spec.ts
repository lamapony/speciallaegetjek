// Pins the funnel pass of 23.11.2026 (TASKS.md T1): a reader who knows her town but not her region finds it under the
// region select on home, without leaving the picker and without moving it.
import { expect, test } from "@playwright/test";
import { MUNICIPALITIES } from "../../src/lib/constants";

test("home: a closed disclosure under 'Din region' lists every municipality under its region", async ({ page }) => {
  await page.goto("/#behandling=kunstig-hofte&region=hele-landet");
  await expect(page.locator("select").nth(1)).toBeEnabled();
  const help = page.getByTestId("region-help");
  const summary = help.locator("summary");
  await expect(summary).toHaveText("Hvilken region hører min kommune til?");
  await expect(help).not.toHaveAttribute("open", "");
  // Closed, it is one tap target of at least 44 px, right under the select and above the answer.
  const s = (await summary.boundingBox())!;
  expect(s.height).toBeGreaterThanOrEqual(44);
  const select = (await page.locator("select").nth(1).boundingBox())!;
  const result = (await page.getByTestId("result").boundingBox())!;
  expect(s.y).toBeGreaterThanOrEqual(select.y + select.height);
  expect(s.y + s.height).toBeLessThanOrEqual(result.y);
  // Opening it is the reader's act: the selects do not move.
  await summary.click();
  await expect(help).toHaveAttribute("open", "");
  expect((await page.locator("select").nth(1).boundingBox())!.y).toBe(select.y);
  for (const [slug, names] of Object.entries(MUNICIPALITIES.value)) {
    const row = help.locator(`[data-region="${slug}"]`);
    const text = (await row.textContent())!.replace(/\s+/g, " ");
    for (const n of names) expect(text, slug).toContain(n);
  }
  await expect(help.locator('[data-region="nordjylland"]')).toContainText("Region Nordjylland:");
  await expect(help.locator('[data-region="nordjylland"]')).toContainText("Aalborg");
  await expect(help.getByRole("link", { name: "Danmarks Statistik" })).toHaveAttribute("href", MUNICIPALITIES.sourceUrl);
  // Choosing the region still works with the list open, and the reader's choice is kept.
  await page.locator("select").nth(1).selectOption("nordjylland");
  await expect(page).toHaveURL(/region=nordjylland/);
  await expect(page.getByTestId("my-region")).toContainText("Region Nordjylland");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("home: choosing a region closes the municipality list, so the new figure is on the screen (T1, funnel pass 23.11.2026 l)", async ({ page }) => {
  await page.goto("/#behandling=kunstig-hofte&region=hele-landet");
  const regionSelect = page.locator("select").nth(1);
  await expect(regionSelect).toBeEnabled();
  const help = page.getByTestId("region-help");
  await help.locator("summary").click();
  await expect(help).toHaveAttribute("open", "");
  const select = (await regionSelect.boundingBox())!;
  // Open, the 98 names push the answer below the first screen.
  const vh = page.viewportSize()!.height;
  expect((await page.getByTestId("my-region").boundingBox())!.y).toBeGreaterThan(vh);
  // A treatment change is not the region the list answers: it stays open.
  await page.locator("select").first().selectOption("kunstigt-knae");
  await expect(help).toHaveAttribute("open", "");
  await regionSelect.selectOption("nordjylland");
  await expect(help).not.toHaveAttribute("open", "");
  await expect(page.getByTestId("my-region")).toContainText("Region Nordjylland");
  // The select the reader just used does not move; the figure and the national line are back on the first screen.
  expect((await regionSelect.boundingBox())!.y).toBe(select.y);
  const fig = (await page.getByTestId("my-region").boundingBox())!;
  expect(fig.y + fig.height).toBeLessThanOrEqual(vh);
  const national = (await page.getByTestId("result").getByText("Hele landet:").first().boundingBox())!;
  expect(national.y + national.height).toBeLessThanOrEqual(vh);
  // It opens again on request.
  await help.locator("summary").click();
  await expect(help).toHaveAttribute("open", "");
});

test("home on a phone: with the disclosure closed, the figure and the national line stay on the first screen (T1)", async ({ page }) => {
  await page.goto("/#behandling=kunstig-hofte&region=nordjylland");
  await expect(page.locator("select").nth(1)).toBeEnabled();
  const vh = page.viewportSize()!.height;
  const fig = (await page.getByTestId("my-region").boundingBox())!;
  expect(fig.y + fig.height).toBeLessThanOrEqual(vh);
  const national = page.getByTestId("result").getByText("Hele landet:").first();
  const n = (await national.boundingBox())!;
  expect(n.y + n.height).toBeLessThanOrEqual(vh);
});
