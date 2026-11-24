// Pins the funnel pass of 24.11.2026 (m), TASKS.md T5: /metode's lead says which figures are reproduced as published
// and which are ours. Before, it said "Alle tal på siden kommer fra én officiel kilde. Intet er skønnet, afrundet eller
// udfyldt.", while the same page called the 30-day share "afrundet til hele procent" and our own calculation, called
// the median ours, and listed fixed values from other sources (30 dage, 200 dage) under "Faste værdier".
import { expect, test } from "@playwright/test";

const text = (s: string | null) => (s ?? "").replace(/\s+/g, " ").trim();

const LEAD =
  "Ventetiderne og antallet af forløb er gengivet, som Sundhedsdatastyrelsen har offentliggjort dem: intet er skønnet, " +
  "afrundet eller udfyldt. Mangler et tal, står der »Ikke offentliggjort«. Andelen med højst 30 dages ventetid og " +
  "medianen regner vi selv ud fra dem; deres kildelinje begynder med »Egne beregninger«. Frister og andre faste " +
  "værdier står med deres egen kilde.";

test("/metode's lead names our own figures and the fixed values, and no longer says nothing is rounded", async ({ page }) => {
  await page.goto("/metode");
  const lead = page.getByTestId("metode-lead");
  expect(text(await lead.textContent())).toBe(LEAD);
  expect(text(await lead.textContent())).not.toContain("Alle tal på siden");

  // What the lead promises is what the page says further down.
  const own = page.locator("#definition").locator("..").locator("p", { hasText: "vores egen beregning" });
  await expect(own.first()).toContainText("afrundet til hele procent");
  await expect(page.locator("#definition").locator("..")).toContainText("Medianen på siderne for hver behandling er også vores egen beregning");
  await expect(page.getByTestId("constants")).toContainText("30 dage");
  // No links in the lead: the contents list stays the first stop after the breadcrumb (round 3).
  await expect(lead.getByRole("link")).toHaveCount(0);
});

test("the lead's »Egne beregninger« is the words a source line uses next to our figures", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte");
  const derived = page.getByTestId("source").filter({ hasText: "Egne beregninger" });
  await expect(derived.first()).toContainText("Kilde: Egne beregninger baseret på tal fra");
});

for (const width of [320, 375]) {
  test(`/metode's lead at ${width} px: no sideways scroll, the contents list follows it`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/metode");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
    await expect(page.getByTestId("metode-contents")).toBeVisible();
  });
}
