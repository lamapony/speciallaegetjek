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

test("home names no search term: its treatment changes with the picker", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("msv-term")).toHaveCount(0);
});
