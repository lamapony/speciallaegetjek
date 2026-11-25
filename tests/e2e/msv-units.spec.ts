// Funnel pass 25.11.2026 (e): the next step says what Mit Sygehusvalg's figures are before the reader leaves "53 dage".
// They are the hospitals' own expected waits in weeks (MSV4); ours are realised means in days. Its "ventetid til
// behandling" starts where ours does, at the end of the examinations.
import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import sources from "../../config/sources.json";
import { groups, REGIONS } from "./helpers";

const UNITS =
  "Tallene på Mit Sygehusvalg er sygehusenes egne forventninger, ikke afsluttet ventetid som her. Ventetid til behandling regnes også der fra endt udredning.";
const LINK = "Forventet ventetid i uger på det enkelte sygehus: Mit Sygehusvalg";
const resultPaths = groups.flatMap((g) => [`/speciale/${g.slug}`, ...REGIONS.map((r) => `/speciale/${g.slug}/${r}`)]);

test("static HTML: home and all 60 result pages print the line once, in the next step with the rules, linked to MSV4", () => {
  const out = path.join(process.cwd(), "out");
  const html = (p: string) => readFileSync(path.join(out, p === "/" ? "index.html" : `${p}.html`), "utf8");
  const method = sources.links.mitSygehusvalgMethod.replace(/&/g, "&amp;");
  for (const p of ["/", ...resultPaths]) {
    const s = html(p);
    // One line per page: the side column's copy (rule={false}) has none.
    expect(s.split('data-testid="msv-units"').length - 1, p).toBe(1);
    expect(s.split('data-testid="rights"').length - 1, p).toBe(p === "/" ? 1 : 2);
    expect(s, p).toContain(`href="${method}"`);
    // Every copy of the link says weeks, the side column's too.
    expect(s, p).toContain(LINK);
    expect(s, p).not.toContain("Forventet ventetid på det enkelte sygehus");
  }
  expect(resultPaths).toHaveLength(60);
});

for (const width of [375, 768]) {
  test(`${width} px: the line sits right under the link (and the search name) on result pages`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const p of ["/speciale/kunstig-hofte/syddanmark", "/speciale/brok/sjaelland", "/speciale/somatik", "/speciale/boerne-og-ungdomspsykiatri/hovedstaden"]) {
      await page.goto(p);
      const rights = page.locator('[data-testid="rights"]:visible');
      await expect(rights).toHaveCount(1);
      const units = rights.getByTestId("msv-units");
      await expect(units, p).toHaveText(UNITS);
      const link = (await rights.getByRole("link", { name: LINK }).boundingBox())!;
      const term = rights.getByTestId("msv-term");
      const above = (await term.count()) ? (await term.boundingBox())! : link;
      const box = (await units.boundingBox())!;
      expect(box.y, p).toBeGreaterThanOrEqual(above.y + above.height - 1);
      expect(box.y - (above.y + above.height), p).toBeLessThan(8);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), p).toBeLessThanOrEqual(width);
    }
  });
}

test("1440 × 900: the side column keeps its height (no line), the link says weeks, and T6's seven links stay on the first screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  const rail = page.locator('[data-testid="rights"]:visible');
  await expect(rail).toHaveCount(1);
  await expect(rail.getByTestId("msv-units")).toHaveCount(0);
  const link = (await rail.getByRole("link", { name: LINK }).boundingBox())!;
  // Two lines, as before: "i uger" fits the 320 px column without a third.
  expect(link.height).toBeLessThan(56);
  expect((await page.getByRole("link", { name: /^Brokoperation/ }).first().boundingBox())!.y).toBeLessThan(900);
});

test("home: the line follows the link at 375 for every treatment; at 1440 the link says weeks and the sticky column still fits 768", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/#behandling=brok&region=sjaelland");
  const rights = page.getByTestId("rights");
  const units = rights.getByTestId("msv-units");
  await expect(units).toHaveText(UNITS);
  const term = (await rights.getByTestId("msv-term").boundingBox())!;
  expect((await units.boundingBox())!.y).toBeGreaterThanOrEqual(term.y + term.height - 1);
  const select = page.getByLabel("Behandling", { exact: true });
  for (const g of groups) {
    await select.selectOption(g.slug);
    await expect(units, g.slug).toBeVisible();
  }
  await page.setViewportSize({ width: 1440, height: 768 });
  await page.goto("/#behandling=boerne-og-ungdomspsykiatri&region=sjaelland");
  await expect(page.getByTestId("rights").getByRole("link", { name: LINK })).toBeVisible();
  await expect(page.getByTestId("rights").getByTestId("msv-units")).toBeHidden();
  expect((await page.getByTestId("rights").boundingBox())!.height + 24).toBeLessThanOrEqual(768);
});
