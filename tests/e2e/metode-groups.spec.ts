import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { REGIONS, groups } from "./helpers";

// Funnel pass 25.11.2026 p: /metode's "Behandlinger og officielle betegnelser" is the audit path for T6 and T8,
// where a reader checks which official Sundhedsdatastyrelsen group covers her treatment. Before, 0 of 10 group names
// were links; now all 10 open their treatment page directly and keep any region carried into /metode's hash.

test("bare /metode: all 10 treatments link to their treatment page with 44 px targets and no axe violations", async ({ page }) => {
  await page.goto("/metode");
  const mapping = page.getByTestId("mapping");
  const links = mapping.getByRole("link");
  await expect(links).toHaveCount(groups.length);
  for (const g of groups) {
    const link = mapping.getByRole("link", { name: g.label, exact: true });
    await expect(link).toHaveAttribute("href", `/speciale/${g.slug}`);
    expect((await link.boundingBox())!.height, g.slug).toBeGreaterThanOrEqual(44);
  }
  const results = await new AxeBuilder({ page }).include('[data-testid="mapping"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
  expect(results.violations).toEqual([]);
  await mapping.getByRole("link", { name: "Operationer på knogler, muskler og led", exact: true }).click();
  await expect(page).toHaveURL(/\/speciale\/knogler-muskler-led$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("operationer på knogler, muskler og led");
});

test("/metode reached with a region: all 10 treatments keep that region, also after jumping to #behandlinger, with no leak", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (req) => asked.push(`${req.url()} ${req.postData() ?? ""}`));
  await page.goto("/metode#behandling=brok&region=sjaelland");
  const mapping = page.getByTestId("mapping");
  for (const g of groups) {
    await expect(mapping.getByRole("link", { name: g.label, exact: true })).toHaveAttribute("href", `/speciale/${g.slug}/sjaelland`);
  }
  // Jumping via "På denne side" replaces the URL hash with #behandlinger; the carried region must stay.
  await page.getByRole("navigation", { name: "På denne side" }).getByRole("link", { name: "Behandlinger og officielle betegnelser" }).click();
  await expect(page).toHaveURL(/\/metode#behandlinger$/);
  for (const g of groups) {
    await expect(mapping.getByRole("link", { name: g.label, exact: true })).toHaveAttribute("href", `/speciale/${g.slug}/sjaelland`);
  }
  // No background prefetch or request may name the carried choice before the reader clicks a link.
  for (const a of asked) expect(a, a).not.toMatch(/sjaelland|brok|behandling=|region=/);

  await mapping.getByRole("link", { name: "Galdestensoperation", exact: true }).click();
  await expect(page).toHaveURL(/\/speciale\/galdesten\/sjaelland$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ventetid på galdestensoperation i Region Sjælland");
});

test("/metode with each region, hele-landet, treatment-only or damaged hash picks the right link targets", async ({ page }) => {
  for (const r of REGIONS) {
    await page.goto(`/metode#behandling=somatik&region=${r}`);
    await expect(page.getByTestId("mapping").getByRole("link", { name: "Kunstig hofte", exact: true })).toHaveAttribute("href", `/speciale/kunstig-hofte/${r}`);
  }
  for (const hash of ["#behandling=kunstig-hofte", "#behandling=kunstig-hofte&region=hele-landet", "#behandling=kunstig-hofte&region=ukendt", "#behandling=%3Cscript%3E&region=sjaelland"]) {
    await page.goto(`/metode${hash}`);
    await expect(page.getByTestId("mapping").getByRole("link", { name: "Kunstig hofte", exact: true }), hash).toHaveAttribute("href", "/speciale/kunstig-hofte");
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("/metode static HTML links all 10 treatments to their national treatment page", async ({ page }) => {
    await page.goto("/metode");
    const mapping = page.getByTestId("mapping");
    await expect(mapping.getByRole("link")).toHaveCount(groups.length);
    for (const g of groups) {
      await expect(mapping.getByRole("link", { name: g.label, exact: true })).toHaveAttribute("href", `/speciale/${g.slug}`);
    }
  });
});
