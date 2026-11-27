import { expect, test } from "@playwright/test";
import { REGIONS, byId, groups, waits } from "./helpers";

// Funnel pass 26.11.2026 b (TASKS.md T6 and T3 on a phone): the jump to "Andre behandlinger" on result pages sat after
// the note and the municipality list, 1,637 to 1,909 px under the figure at 375 (2,026 to 2,331 px from the top on the
// 60 pages), while home prints the same link inside its answer. It now sits in the answer panel, right under "Hvis du
// selv vil vælge sygehus" and before "Alle regioner, kortest først". One link per page, not a second one.

test("every region page names its other treatments from the answer panel, region kept, at 375 and 768", async ({ page }) => {
  for (const w of [375, 768]) {
    await page.setViewportSize({ width: w, height: w === 375 ? 812 : 1024 });
    for (const g of groups) {
      for (const r of REGIONS) {
        await page.goto(`/speciale/${g.slug}/${r}`);
        const name = byId.get(`${g.slug}|${r}|${waits.latestQuarter}`)!.regionName;
        const jump = page.getByTestId("other-treatments-jump");
        await expect(jump).toHaveCount(1);
        await expect(jump, `${g.slug}/${r} ${w}`).toHaveAccessibleName(`Andre behandlinger i ${name}`);
        await expect(jump).toHaveAttribute("href", "#andre-behandlinger");
        const panel = page.getByTestId("region-latest");
        await expect(panel.getByTestId("other-treatments-jump")).toHaveCount(1);
        const box = (await jump.boundingBox())!;
        const rightsJump = (await page.getByTestId("rights-jump").boundingBox())!;
        const list = (await page.getByRole("heading", { name: "Alle regioner, kortest først" }).boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.y, `${g.slug}/${r} ${w}`).toBeGreaterThanOrEqual(rightsJump.y + rightsJump.height - 1);
        expect(box.y + box.height, `${g.slug}/${r} ${w}`).toBeLessThan(list.y);
      }
    }
  }
});

test("the panel jump lands on the region-keeping list and leaves no sideways scroll", async ({ page }) => {
  await page.goto("/speciale/galdesten/sjaelland");
  await page.getByTestId("other-treatments-jump").click();
  await expect(page).toHaveURL(/\/speciale\/galdesten\/sjaelland#andre-behandlinger$/);
  await expect(page.getByRole("heading", { level: 2, name: "Andre behandlinger i Region Sjælland" })).toBeInViewport();
  await expect(page.getByRole("link", { name: "Brokoperation" }).last()).toHaveAttribute("href", "/speciale/brok/sjaelland");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test("from 64rem the jump is hidden on region pages, as on treatment pages", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  await expect(page.getByTestId("other-treatments-jump")).toBeHidden();
});
