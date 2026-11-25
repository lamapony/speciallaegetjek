// Pins funnel pass 24.11.2026 s (TASKS.md T8): home's "Hvis din behandling ikke står på listen" names "Operationer på
// knogler, muskler og led" first for an operation on bones, muscles or joints, then "Alle operationer", then somatik.
// On the base build (orch/sl-funnel-20261124r) the block said "Skal du opereres, kommer Alle operationer nærmest" and
// did not link the musculoskeletal group: the first two checks fail there.
import { expect, test } from "@playwright/test";

const CLASSIFICATION = "https://cdn.sundhedsdatastyrelsen.dk/sundhedsdatastyrelsen/media/15851/Bogudgave%20Klassifikaiton%20operation.pdf";

for (const width of [375, 1440]) {
  test(`home at ${width}: the musculoskeletal group comes first, with body parts and its source, and its link opens the page`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#behandling=kunstig-hofte&region=nordjylland");
    await page.getByRole("link", { name: "Mangler din behandling?" }).click();
    const box = page.getByTestId("not-listed");
    await expect(page.getByRole("heading", { name: "Hvis din behandling ikke står på listen" })).toBeInViewport();
    const closest = box.getByTestId("not-listed-closest");
    await expect(closest).toContainText("Skal du opereres i knogler, muskler eller led, for eksempel i ryg, skulder, hånd, hofte, knæ eller fod");
    await expect(closest).not.toContainText("Skal du opereres, kommer Alle operationer nærmest");
    const links = closest.getByRole("link");
    await expect(links).toHaveText([
      "Operationer på knogler, muskler og led",
      "Alle operationer",
      "Alle behandlinger på sygehus (somatik)",
      "Sundhedsdatastyrelsens klassifikation af operationer",
    ]);
    await expect(links.nth(3)).toHaveAttribute("href", CLASSIFICATION);
    // The choices are kept while reading, as before.
    await expect(page.getByLabel("Din region")).toHaveValue("nordjylland");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
    await links.first().click();
    await expect(page).toHaveURL(/\/speciale\/knogler-muskler-led\/nordjylland$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ventetid på operationer på knogler, muskler og led i Region Nordjylland");
  });
}

test("the static HTML carries it, so it is there without JavaScript", async ({ request }) => {
  const html = await (await request.get("/")).text();
  const block = html.match(/<p[^>]*data-testid="not-listed-closest"[^>]*>([\s\S]*?)<\/p>/);
  expect(block).not.toBeNull();
  const body = block![1];
  expect(body.indexOf('href="/speciale/knogler-muskler-led"')).toBeGreaterThan(-1);
  expect(body.indexOf('href="/speciale/knogler-muskler-led"')).toBeLessThan(body.indexOf('href="/speciale/alle-operationer"'));
});

test("/metode lists what the group covers, with the classification and the date it was checked", async ({ page }) => {
  await page.goto("/metode");
  const item = page.locator("li", { hasText: "Operationer på knogler, muskler og led (operationskapitel KN)" });
  await expect(item).toHaveCount(1);
  await expect(item).toContainText(
    "operationer på ryg og hals, skulder og overarm, albue og underarm, håndled og hånd, bækken, hofte og lår, knæ og underben samt ankel og fod",
  );
  await expect(item.getByRole("link")).toHaveAttribute("href", CLASSIFICATION);
  await expect(item).toContainText("Kontrolleret 24. november 2026");
});

test("320 px with 200 % text: the block wraps, no sideways scroll", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/");
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  await page.getByTestId("not-listed-closest").scrollIntoViewIfNeeded();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
});
