// Pins the funnel pass of 27.11.2026 (a): below 64rem home's next step "Hvis du selv vil vælge sygehus" follows the
// list, 1,152 to 1,444 px under the figure at 375, and home.s answer named history and other treatments (then under the list)
// but not it. The result pages' answer has named it under the answer's lines since 25.11.2026 f; home's now does too,
// before the list. From 64rem the next step opens the side column on the first screen, so the link is hidden there.
import { expect, test } from "@playwright/test";
import { REGIONS, groups } from "./helpers";

const LABEL = "Hvis du selv vil vælge sygehus";

test("the jump sits in home's answer, before the list, for every treatment and region, and follows the pickers", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.getByLabel("Din region")).toBeEnabled();
  const block = page.getByTestId("result");
  for (const g of groups) {
    await page.getByLabel("Behandling", { exact: true }).selectOption(g.slug);
    for (const r of ["hele-landet", ...REGIONS]) {
      await page.getByLabel("Din region").selectOption(r);
      const jump = block.getByTestId("rights-jump");
      await expect(jump, `${g.slug} ${r}`).toHaveCount(1);
      await expect(jump).toHaveAccessibleName(LABEL);
      await expect(jump).toHaveAttribute("href", "#rettigheder");
      const box = (await jump.boundingBox())!;
      const figure = (await block.getByTestId("my-region").boundingBox())!;
      const list = (await block.getByRole("heading", { level: 3, name: "Alle regioner, kortest først" }).boundingBox())!;
      expect(box.y, `${g.slug} ${r}`).toBeGreaterThan(figure.y);
      expect(box.y + box.height, `${g.slug} ${r}`).toBeLessThan(list.y);
      // Was 1,152 to 1,444 px from the figure to the next step's heading; the jump is under 500 px from the figure.
      expect(box.y - figure.y, `${g.slug} ${r}`).toBeLessThan(500);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

for (const [width, height] of [[375, 812], [768, 1024]] as const) {
  test(`at ${width} px one tap lands on the next step and keeps the choice`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/#behandling=brok&region=sjaelland");
    await expect(page.getByLabel("Din region")).toBeEnabled();
    const jump = page.getByTestId("result").getByTestId("rights-jump");
    if (width === 768) expect((await jump.boundingBox())!.y + 44).toBeLessThanOrEqual(height);
    await jump.click();
    const heading = page.locator("#rettigheder");
    await expect(heading).toBeInViewport();
    expect((await heading.boundingBox())!.y).toBeLessThan(120);
    // An in-page anchor is not a choice: the address and both pickers keep it, and the next step follows it.
    await expect(page).toHaveURL(/#behandling=brok&region=sjaelland$/);
    await expect(page.getByLabel("Behandling", { exact: true })).toHaveValue("brok");
    await expect(page.getByLabel("Din region")).toHaveValue("sjaelland");
    await expect(page.getByTestId("rights")).toContainText("Region Sjælland");
  });
}

test("at 1440 px the jump is hidden and the side column's next step is on the first screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#behandling=kunstig-hofte&region=nordjylland");
  await expect(page.getByTestId("result").getByTestId("rights-jump")).toBeHidden();
  const heading = page.locator("#rettigheder");
  await expect(heading).toBeInViewport();
});

test("on paper the jump is left out", async ({ page }) => {
  await page.emulateMedia({ media: "print" });
  await page.goto("/#behandling=kunstig-hofte&region=nordjylland");
  await expect(page.getByTestId("result").getByTestId("rights-jump")).toBeHidden();
});
