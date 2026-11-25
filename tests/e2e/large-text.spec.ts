// Pins the funnel pass of 24.11.2026 (k): with the browser's text size at 200 % (Firefox and Samsung Internet on
// Android, Chrome's custom font size on desktop), every one of the 50 region pages scrolled sideways on a phone. In
// "Andre behandlinger i {region}" a one-word name ("Galdestensoperation", "Meniskoperation") and its figure no longer fit
// one line, and the row could not wrap. The rows now wrap, so the figure drops under its own name. The old guard in
// v2r2.spec.ts compared with `window.innerWidth`, which grows with overflowing content on a phone, so it never failed.
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import specialties from "../../data/specialties.json";
import { REGIONS } from "./helpers";

const PAGES = [
  "/",
  "/metode",
  "/findes-ikke",
  ...specialties.groups.flatMap((g) => [`/speciale/${g.slug}`, ...REGIONS.map((r) => `/speciale/${g.slug}/${r}`)]),
];

async function textSize(page: Page, context: BrowserContext, px: number) {
  const cdp = await context.newCDPSession(page);
  await cdp.send("Page.enable");
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: px } });
}
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const [width, px] of [[320, 32], [375, 32], [414, 32], [320, 24]] as const) {
  test(`text at ${px / 16 * 100} % at ${width} px: none of the ${PAGES.length} pages scrolls sideways, disclosures open`, async ({ page, context }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 812 });
    await textSize(page, context, px);
    for (const path of PAGES) {
      await page.goto(path);
      await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
      expect(await sideways(page), path).toBeLessThanOrEqual(0);
    }
  });
}

for (const px of [24, 32]) {
  test(`text at ${px / 16 * 100} % on a phone: every 'Andre behandlinger' figure sits under its own name, nearer it than the next name`, async ({ page, context }) => {
    await textSize(page, context, px);
    await page.goto("/speciale/brok/syddanmark");
    const rows = page.getByTestId("other-treatments").locator("li");
    const n = await rows.count();
    expect(n).toBe(specialties.groups.length - 1);
    for (let i = 0; i < n; i++) {
      const link = (await rows.nth(i).getByRole("link").boundingBox())!;
      const figure = (await rows.nth(i).getByTestId("other-treatment-figure").boundingBox())!;
      // Under its name, at its left edge, whole on one line.
      expect(figure.y, `row ${i}`).toBeGreaterThanOrEqual(link.y + link.height - 1);
      expect(Math.abs(figure.x - link.x), `row ${i}`).toBeLessThanOrEqual(1);
      expect(figure.height, `row ${i}`).toBeLessThan(px * 2);
      if (i < n - 1) {
        const next = (await rows.nth(i + 1).getByRole("link").boundingBox())!;
        expect(next.y - (figure.y + figure.height), `row ${i}`).toBeGreaterThan(figure.y - (link.y + link.height));
      }
    }
  });
}

for (const width of [375, 1440]) {
  test(`default text at ${width}: every 'Andre behandlinger' figure shares its name's line, right-aligned as before`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/speciale/brok/syddanmark");
    const rows = page.getByTestId("other-treatments").locator("li");
    const list = (await page.getByTestId("other-treatments").locator("ul").boundingBox())!;
    for (let i = 0; i < (await rows.count()); i++) {
      const link = (await rows.nth(i).getByRole("link").boundingBox())!;
      const figure = (await rows.nth(i).getByTestId("other-treatment-figure").boundingBox())!;
      const row = (await rows.nth(i).boundingBox())!;
      expect(figure.y, `row ${i}`).toBeGreaterThanOrEqual(row.y);
      expect(figure.y + figure.height, `row ${i}`).toBeLessThanOrEqual(link.y + link.height + 1);
      expect(Math.abs(figure.x + figure.width - (list.x + list.width)), `row ${i}`).toBeLessThanOrEqual(1);
    }
  });
}
