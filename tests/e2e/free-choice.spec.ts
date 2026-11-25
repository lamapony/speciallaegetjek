// Funnel pass 23.11.2026 (i): T2 asks whether another region would be shorter. The next step now says, before the 30-day
// rule, that a referred patient may choose any of the regions' hospitals in the country (frit sygehusvalg), with its sources.
import { expect, test } from "@playwright/test";

const PATHS = ["/", "/speciale/kunstigt-knae", "/speciale/kunstigt-knae/sjaelland", "/speciale/psykiatri-voksne/nordjylland"];

for (const width of [375, 768, 1440]) {
  test(`free hospital choice is printed once, before the 30-day rule, at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of PATHS) {
      await page.goto(path);
      const free = page.locator('[data-testid="free-choice"]:visible');
      const ext = page.locator('[data-testid="extended-choice"]:visible');
      await expect(free, path).toHaveCount(1);
      await expect(free).toContainText("også i en anden region");
      await expect(free).toContainText("Det hedder frit sygehusvalg.");
      await expect(free.getByRole("link", { name: "Sundheds- og Kirkeministeriet" })).toHaveAttribute("href", /skim\.dk/);
      await expect(free.getByRole("link", { name: "borger.dk" })).toHaveAttribute("href", /borger\.dk/);
      const fb = (await free.boundingBox())!;
      const eb = (await ext.boundingBox())!;
      expect(fb.y + fb.height, path).toBeLessThanOrEqual(eb.y);
      // The two rules sit together: no block between them.
      expect(eb.y - (fb.y + fb.height), path).toBeLessThan(24);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(width);
    }
  });
}

test("1440: result pages keep hospital choice and the other treatments on the first screen (T2, T6)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/speciale/kunstigt-knae/sjaelland");
  const rail = page.locator('[data-testid="rights"]:visible');
  expect((await rail.getByRole("link", { name: /Mit Sygehusvalg/ }).boundingBox())!.y).toBeLessThan(900);
  await expect(rail.getByTestId("free-choice")).toHaveCount(0);
});
