// Pins the redesign v2 round 1 structure (docs/redesign/ROUNDS.md, TASKS.md T2, T4, T6).
import { expect, test } from "@playwright/test";

const visibleRights = (page: import("@playwright/test").Page) => page.locator('[data-testid="rights"]:visible');

test("scope line under the H1 links to the practising-specialists explanation (T4)", async ({ page }) => {
  await page.goto("/");
  const scope = page.getByTestId("scope");
  await expect(scope).toContainText("Gælder behandling på sygehus, ikke hos praktiserende speciallæger");
  await expect(scope.getByRole("link")).toHaveAttribute("href", "#speciallaeger");
  expect((await scope.boundingBox())!.y).toBeLessThan(740);
  for (const path of ["/speciale/brok", "/speciale/brok/sjaelland"]) {
    await page.goto(path);
    await expect(page.getByRole("link", { name: "praktiserende speciallæger" })).toHaveAttribute("href", "/#speciallaeger");
  }
});

test("phone: the hospital-choice block follows the result on every result page, before the explanations (T2)", async ({ page }) => {
  for (const [path, before] of [["/", "betydning"], ["/speciale/brok", null], ["/speciale/brok/sjaelland", "udvikling"]] as const) {
    await page.goto(path);
    const rights = visibleRights(page);
    await expect(rights).toHaveCount(1);
    await expect(rights.getByRole("link", { name: /Mit Sygehusvalg/ })).toBeVisible();
    await expect(rights.getByRole("link", { name: /sygehusvalg på borger\.dk/ })).toBeVisible();
    const resultBottom = await page.getByTestId("result").first().evaluate((e) => e.getBoundingClientRect().bottom + window.scrollY);
    const rightsTop = await rights.evaluate((e) => e.getBoundingClientRect().top + window.scrollY);
    expect(rightsTop).toBeGreaterThan(resultBottom);
    if (before) {
      const nextTop = await page.locator(`#${before}`).evaluate((e) => e.getBoundingClientRect().top + window.scrollY);
      expect(rightsTop).toBeLessThan(nextTop);
    }
  }
});

test("desktop: hospital choice and the other treatments are on the first screen of a region page (T2, T6)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/speciale/brok/sjaelland");
  const rights = visibleRights(page);
  await expect(rights).toHaveCount(1);
  expect((await rights.getByRole("link", { name: /Mit Sygehusvalg/ }).boundingBox())!.y).toBeLessThan(900);
  const other = page.getByRole("link", { name: "Galdestensoperation" });
  await expect(other).toHaveAttribute("href", "/speciale/galdesten/sjaelland");
  expect((await other.boundingBox())!.y).toBeLessThan(900);
});

test("treatment pages keep plain treatment links in the side column", async ({ page }) => {
  await page.goto("/speciale/brok");
  await expect(page.getByRole("navigation", { name: "Regioner og andre behandlinger" }).getByRole("link", { name: "Galdestensoperation" })).toHaveAttribute("href", "/speciale/galdesten");
});
