// Pins the funnel pass of 22.11.2026 (i): a result page on paper (TASKS.md T9). The figure, the list's picture, the
// source line with its address and the next step with theirs; nothing that only works on a screen.
import { expect, test } from "@playwright/test";

const PAGES = ["/speciale/kunstig-hofte/syddanmark", "/speciale/kunstig-hofte", "/#behandling=kunstig-hofte&region=nordjylland"];

for (const path of PAGES) {
  test(`print ${path}: bars and tick print, outside links print their address, screen-only navigation is hidden`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByTestId("wait-row").first()).toBeVisible();
    await page.emulateMedia({ media: "print" });
    const css = await page.evaluate(() => {
      const one = (sel: string) => document.querySelector(sel)!;
      const st = (el: Element, pseudo?: string) => getComputedStyle(el, pseudo);
      const bars = [...document.querySelectorAll(".bar-fill, .tick")];
      const source = one('[data-testid="source"] a');
      const rights = [...document.querySelectorAll('[data-testid="rights"] a')].filter((a) => a.checkVisibility());
      const hidden = ['nav[aria-label="Hovedmenu"]', '[data-testid="breadcrumb"]', 'nav[aria-label="Regioner og andre behandlinger"]', '[data-testid="history-jump"]', '[data-testid="other-treatments-jump"]', '[data-testid="not-listed-link"]'];
      return {
        bars: bars.length,
        barsExact: bars.every((b) => st(b).printColorAdjust === "exact"),
        sourceAfter: st(source, "::after").content,
        rightsAfter: rights.map((a) => st(a, "::after").content),
        visibleScreenOnly: hidden.flatMap((s) => [...document.querySelectorAll(s)]).filter((el) => el.checkVisibility()).length,
        rowsWhole: [...document.querySelectorAll('[data-testid="wait-row"], [data-testid="source"]')].every((el) => st(el).breakInside === "avoid"),
      };
    });
    expect(css.bars).toBeGreaterThan(5);
    expect(css.barsExact).toBe(true);
    expect(css.sourceAfter).toBe('" (sundhedsdatabank.dk/behandling-og-pleje/ventetid-menu/ventetid-til-behandling)"');
    expect(css.rightsAfter).toEqual([
      '" (borger.dk/sundhed-og-sygdom/dine-rettigheder-som-patient/Frit-og-udvidet-frit-valg-af-sygehus)"',
      '" (esundhed.dk/Emner/Patienter-og-sygehuse/MitSygehusvalg)"',
    ]);
    expect(css.visibleScreenOnly).toBe(0);
    expect(css.rowsWhole).toBe(true);
  });
}

test("on screen nothing changes: no printed addresses, the navigation and jumps are there", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  const after = await page.evaluate(() => getComputedStyle(document.querySelector('[data-testid="source"] a')!, "::after").content);
  expect(after).toBe("none");
  await expect(page.getByTestId("history-jump")).toBeVisible();
  await expect(page.getByTestId("other-treatments-jump")).toBeVisible();
  await expect(page.getByTestId("breadcrumb")).toBeVisible();
});
