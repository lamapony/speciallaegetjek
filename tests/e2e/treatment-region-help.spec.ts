// Pins the funnel pass of 27.11.2026 (c): a treatment page has no region chosen, and the ranked list's region names are
// the way to one. "Hvilken region hører min kommune til?" sat under the result note, 1,341 to 1,901 px under the figure,
// so a reader from a search who knows only her town read all five rows and the note before learning it was there. It
// now sits in the answer panel under "Efter hvor patienterne bor", before the rows, as home's sits under its select.
// Region pages keep it under the note (region-help-pages.spec.ts).
import { expect, test } from "@playwright/test";
import { REGIONS, groups } from "./helpers";

test("all 10 treatment pages: one list, inside the answer panel, after the list's basis line and before the first row", async ({ request }) => {
  for (const g of groups) {
    const path = `/speciale/${g.slug}`;
    const html = await (await request.get(path)).text();
    const help = html.indexOf('data-testid="region-help"');
    expect(html.split('data-testid="region-help"').length - 1, path).toBe(1);
    expect(help, path).toBeGreaterThan(html.indexOf('data-testid="list-basis"'));
    expect(help, path).toBeLessThan(html.indexOf('data-testid="national-row"', html.indexOf('data-testid="list-basis"')));
    expect(help, path).toBeLessThan(html.indexOf('data-testid="wait-row"'));
    expect(help, path).toBeLessThan(html.indexOf('data-testid="result-note"'));
  }
});

for (const [width, height] of [[768, 1024], [1440, 900]]) {
  test(`at ${width} x ${height} the closed list is whole on the first screen on all 10 treatment pages, 44 px tall`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const g of groups) {
      await page.goto(`/speciale/${g.slug}`);
      const panel = (await page.getByTestId("result").boundingBox())!;
      const summary = page.getByTestId("region-help").locator("summary");
      const s = (await summary.boundingBox())!;
      expect(s.height, g.slug).toBeGreaterThanOrEqual(44);
      expect(s.y + s.height, g.slug).toBeLessThanOrEqual(height);
      expect(s.y, g.slug).toBeGreaterThan(panel.y);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), g.slug).toBeLessThanOrEqual(width);
    }
  });
}

test("at 375 the list sits under 500 px from the figure, before the rows, and opening it does not move the figure", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/speciale/kunstig-hofte");
  const top = (id: string) => page.getByTestId(id).first().evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const help = page.getByTestId("region-help");
  const figure = await top("national-figure");
  const summary = await help.locator("summary").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  expect(summary - figure).toBeLessThan(500);
  expect(summary).toBeLessThan(await top("wait-row"));
  await help.locator("summary").click();
  await expect(help).toHaveAttribute("open", "");
  expect(await top("national-figure")).toBe(figure);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  // A reader in Hedensted finds her town and lands on the same treatment in her region.
  await expect(help.locator('[data-region="midtjylland"]')).toContainText("Hedensted");
  for (const slug of REGIONS) await expect(help.locator(`[data-region="${slug}"] a`)).toHaveAttribute("href", `/speciale/kunstig-hofte/${slug}`);
  await help.getByRole("link", { name: "Region Midtjylland" }).click();
  await expect(page).toHaveURL(/\/speciale\/kunstig-hofte\/midtjylland$/);
});

test("region pages are unchanged: the list stays under the note, not in the answer panel", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  const note = (await page.getByTestId("result-note").boundingBox())!;
  const s = (await page.getByTestId("region-help").locator("summary").boundingBox())!;
  expect(s.y).toBeGreaterThanOrEqual(note.y + note.height);
  await expect(page.getByTestId("region-latest").getByTestId("region-help")).toHaveCount(0);
});
