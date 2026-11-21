// Pins the funnel pass of 21.11.2026: the region page, where a search lands (TASKS.md T3), says what its figure is not,
// as the treatment page and the home tool already did.
import { expect, test } from "@playwright/test";
import { REGIONS, groups } from "./helpers";

const NOT_EXPECTED = "afsluttet ventetid, ikke en forventning til, hvor længe du skal vente";
const COMPARE = "ekstra varsomhed ved sammenligning mellem regioner";

test("every region page says the figure is not the reader's expected wait, warns about comparing regions and links the method", async ({ request }) => {
  for (const g of groups) {
    for (const r of REGIONS) {
      const html = await (await request.get(`/speciale/${g.slug}/${r}`)).text();
      const note = html.match(/<p[^>]*data-testid="result-note"[^>]*>([\s\S]*?)<\/p>/);
      expect(note, `${g.slug}/${r}`).not.toBeNull();
      const text = note![1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
      expect(text, `${g.slug}/${r}`).toContain(NOT_EXPECTED);
      expect(text, `${g.slug}/${r}`).toContain(COMPARE);
      expect(note![1], `${g.slug}/${r}`).toContain('href="/metode"');
    }
  }
});

test("region page: the note follows the result and comes before the next step on a phone", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  const note = page.getByTestId("result-note");
  await expect(note).toContainText(NOT_EXPECTED);
  await expect(note.getByRole("link", { name: "Sådan er tallene opgjort" })).toHaveAttribute("href", "/metode");
  const panel = (await page.getByTestId("region-latest").boundingBox())!;
  const box = (await note.boundingBox())!;
  const rights = (await page.getByTestId("rights").first().boundingBox())!;
  expect(box.y).toBeGreaterThan(panel.y + panel.height);
  expect(box.y + box.height).toBeLessThan(rights.y);
  // The jump to the region-keeping treatment links still follows the note (v2 r2).
  const jump = (await page.getByTestId("other-treatments-jump").boundingBox())!;
  expect(jump.y).toBeGreaterThan(box.y + box.height);
});

test("treatment and region pages carry the same note, the treatment page adds the group name", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte");
  const treatment = page.getByTestId("result-note");
  await expect(treatment).toContainText("Tallene gælder Sundhedsdatastyrelsens gruppe »Kunstig hofte«.");
  await expect(treatment).toContainText(NOT_EXPECTED);
  await expect(treatment).toContainText(COMPARE);
  // A group with a plain gloss keeps it first on both pages.
  await page.goto("/speciale/psykiatri-voksne/sjaelland");
  await expect(page.getByTestId("result-note")).toContainText(/^Behandling i psykiatrien for voksne \(19 år og ældre\)\. Regionen er/);
});
