// Pins funnel pass 25.11.2026 a: the note under the result reads as short paragraphs on a phone. On the base build
// (orch/sl-funnel-20261124t) it was one muted paragraph of 15 to 24 lines at 375 px on all 60 result pages.
import { expect, test } from "@playwright/test";

const GROUPS = ["somatik", "psykiatri-voksne", "boerne-og-ungdomspsykiatri", "alle-operationer", "knogler-muskler-led", "kunstig-hofte", "kunstigt-knae", "brok", "galdesten", "menisk"];
const REGIONS = ["hovedstaden", "midtjylland", "nordjylland", "sjaelland", "syddanmark"];
const MAX_LINES = 8;

test("all 60 result pages at 375 px: no paragraph of the result note runs over 8 lines, and none is empty", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  let longest = 0;
  for (const g of GROUPS) {
    for (const path of [`/speciale/${g}`, ...REGIONS.map((r) => `/speciale/${g}/${r}`)]) {
      await page.goto(path);
      const lines = await page.getByTestId("result-note").evaluate((note) => {
        const lh = parseFloat(getComputedStyle(note).lineHeight);
        return [...note.querySelectorAll("p")].map((p) => (p.textContent?.trim() ? Math.round(p.getBoundingClientRect().height / lh) : 0));
      });
      expect(lines.length, path).toBeGreaterThanOrEqual(3);
      expect(Math.min(...lines), `${path}: an empty paragraph`).toBeGreaterThan(0);
      expect(Math.max(...lines), path).toBeLessThanOrEqual(MAX_LINES);
      longest = Math.max(longest, ...lines);
    }
  }
  expect(longest).toBeGreaterThan(0);
});

test("a single treatment's region page has no lead or mix paragraph; a mixed group's opens with the mix", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  await expect(page.getByTestId("result-note-lead")).toHaveCount(0);
  await expect(page.getByTestId("result-note-mix")).toHaveCount(0);
  await expect(page.getByTestId("result-note").locator("p").first()).toHaveText(/^Regionen er patientens bopælsregion/);
  await page.goto("/speciale/somatik/syddanmark");
  await expect(page.getByTestId("result-note-mix")).toHaveText(/^Tallet er et gennemsnit for mange slags forløb\./);
  // Treatment pages: the group's official name is its own first paragraph, the mix the second.
  await page.goto("/speciale/somatik");
  await expect(page.getByTestId("result-note-lead")).toContainText("Tallene gælder Sundhedsdatastyrelsens gruppe");
  await expect(page.getByTestId("result-note").locator("p").nth(1)).toHaveAttribute("data-testid", "result-note-mix");
});
