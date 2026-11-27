// Pins the funnel pass of 24.11.2026 (g): a search or a shared link lands on a treatment or region page, not on home.
// Those pages named only regions, so a reader who knows her town could not check the page was hers. They now carry
// home's municipality list under the result note, closed, with each region opening its page for the treatment.
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { MUNICIPALITIES } from "../../src/lib/constants";
import specialties from "../../data/specialties.json";

const REGIONS = Object.keys(MUNICIPALITIES.value);
const ALL = Object.values(MUNICIPALITIES.value).flat();
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, " ");

// Funnel pass 27.11.2026 c: on the 10 treatment pages the list moved up into the answer panel, under "Efter hvor
// patienterne bor" and before the ranked rows (pinned in treatment-region-help.spec.ts). Region pages keep it under the note.
test("all 60 treatment and region pages carry every municipality's name in the HTML; region pages under the result note, treatment pages before the rows", async ({ request }) => {
  let pages = 0;
  for (const g of specialties.groups) {
    for (const r of [null, ...REGIONS]) {
      const url = r ? `/speciale/${g.slug}/${r}` : `/speciale/${g.slug}`;
      const html = await (await request.get(url)).text();
      expect(html.match(/data-testid="region-help"/g), url).toHaveLength(1);
      if (r) expect(html.indexOf('data-testid="region-help"'), url).toBeGreaterThan(html.indexOf('data-testid="result-note"'));
      else expect(html.indexOf('data-testid="region-help"'), url).toBeLessThan(html.indexOf('data-testid="wait-row"'));
      const block = text(html.slice(html.indexOf('data-testid="region-help"'), html.indexOf("</details>", html.indexOf('data-testid="region-help"'))));
      for (const m of ALL) expect(block, `${url} ${m}`).toContain(m);
      pages++;
    }
  }
  expect(pages).toBe(60);
});

for (const width of [375, 1440]) {
  test(`region page at ${width}: closed one-line disclosure after the note; open, the own region first and the others link to the same treatment`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 375 ? 740 : 900 });
    await page.goto("/speciale/kunstig-hofte/syddanmark");
    const help = page.getByTestId("region-help");
    const summary = help.locator("summary");
    await expect(summary).toHaveText("Hvilken region hører min kommune til?");
    await expect(help).not.toHaveAttribute("open", "");
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    // It sits under the note, so the figure and the list above it do not move.
    const note = (await page.getByTestId("result-note").boundingBox())!;
    const s = (await summary.boundingBox())!;
    expect(s.y).toBeGreaterThanOrEqual(note.y + note.height);
    // Page offsets, not viewport boxes: the tap may scroll the summary into view.
    const top = () => page.getByTestId("my-region").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const figure = await top();
    await summary.click();
    await expect(help).toHaveAttribute("open", "");
    expect(await top()).toBe(figure);
    const rows = help.locator("[data-region]");
    await expect(rows.first()).toHaveAttribute("data-region", "syddanmark");
    await expect(rows.first()).toContainText("Region Syddanmark: Assens,");
    await expect(rows.first().getByRole("link")).toHaveCount(0);
    await expect(help.getByRole("link", { name: "Region Midtjylland" })).toHaveAttribute("href", "/speciale/kunstig-hofte/midtjylland");
    await expect(help.locator('[data-region="midtjylland"]')).toContainText("Hedensted");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const results = await new AxeBuilder({ page }).include('[data-testid="region-help"]').analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
    // A reader from Hedensted follows her region's link and lands on the same treatment there.
    await help.getByRole("link", { name: "Region Midtjylland" }).click();
    await expect(page).toHaveURL(/\/speciale\/kunstig-hofte\/midtjylland$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Region Midtjylland");
  });
}

test("treatment page: every region in the list opens its page for the treatment", async ({ page }) => {
  await page.goto("/speciale/brok");
  const help = page.getByTestId("region-help");
  await help.locator("summary").click();
  for (const slug of REGIONS) {
    await expect(help.locator(`[data-region="${slug}"] a`)).toHaveAttribute("href", `/speciale/brok/${slug}`);
  }
  await expect(help.getByRole("link", { name: "Danmarks Statistik" })).toHaveAttribute("href", MUNICIPALITIES.sourceUrl);
});
