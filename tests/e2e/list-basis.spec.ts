// Pins the funnel pass of 25.11.2026 (c): "Alle regioner, kortest først" lists one figure per region, and the next step
// that follows says a referred patient may choose a hospital in another region. Nothing at the list said that a row is
// the patients who live in the region, not the region's hospitals: only the list's aria-label ("efter bopælsregion"),
// the H1 lead's "bopælsregion" and the note under the block. "Region Nordjylland 20 dage" read as the wait at
// Nordjylland's hospitals (T2). One muted line under the list heading now says it, on home and all 60 result pages.
import { expect, test, type Page } from "@playwright/test";
import { REGIONS, groups } from "./helpers";

const BASIS = "Efter hvor patienterne bor, ikke hvilket sygehus de blev behandlet på.";
const PAGES = ["/", ...groups.flatMap((g) => [`/speciale/${g.slug}`, ...REGIONS.map((r) => `/speciale/${g.slug}/${r}`)])];

test(`all ${PAGES.length} lists: the basis line sits between the list heading and the tick legend, in the static HTML`, async ({ request }) => {
  for (const path of PAGES) {
    const html = (await (await request.get(path)).text()).replace(/<!-- -->/g, "");
    const heading = html.indexOf(">Alle regioner, kortest først</h3>");
    const basis = html.indexOf('data-testid="list-basis"');
    const legend = html.indexOf(">Stregen på hver linje er hele landet.<");
    const firstRow = html.indexOf('data-testid="wait-row"');
    expect(heading, path).toBeGreaterThan(0);
    expect(html.split('data-testid="list-basis"').length - 1, path).toBe(1);
    expect(basis, path).toBeGreaterThan(heading);
    expect(legend, path).toBeGreaterThan(basis);
    expect(firstRow, path).toBeGreaterThan(legend);
    expect(html.slice(basis).match(/>([^<]*)</)![1].trim(), path).toBe(BASIS);
  }
});

async function lines(page: Page) {
  return page.getByTestId("list-basis").evaluate((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)));
}

for (const [width, max] of [[320, 3], [375, 2], [768, 1], [1440, 1]] as const) {
  test(`at ${width} px the line takes at most ${max} line(s), under the heading, above the first row, no sideways scroll`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/speciale/kunstig-hofte/syddanmark", "/speciale/kunstig-hofte", "/#behandling=brok&region=sjaelland"]) {
      await page.goto(path);
      const basis = page.getByTestId("list-basis");
      await expect(basis).toHaveText(BASIS);
      expect(await lines(page), path).toBeLessThanOrEqual(max);
      const h = (await page.getByRole("heading", { name: "Alle regioner, kortest først" }).boundingBox())!;
      const b = (await basis.boundingBox())!;
      const row = (await page.getByTestId("wait-row").first().boundingBox())!;
      expect(b.y, path).toBeGreaterThanOrEqual(h.y + h.height);
      expect(row.y, path).toBeGreaterThan(b.y + b.height);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
    }
  });
}

test("home keeps the line when the picker changes, once", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("list-basis")).toHaveText(BASIS);
  await page.getByLabel(/Din region/).selectOption("nordjylland");
  await expect(page.getByTestId("list-basis")).toHaveCount(1);
  await expect(page.getByTestId("list-basis")).toHaveText(BASIS);
});
