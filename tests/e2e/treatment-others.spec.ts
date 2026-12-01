// Pins the funnel pass of 25.11.2026 (j): "Andre behandlinger" on the 10 treatment pages (`/speciale/{gruppe}`) was
// names only, while the region pages' list has carried each other treatment's figure since 22.11 (k). A reader who
// landed from a search on one treatment and wanted a second figure paid a page load for it. Each row now prints the
// country's mean for that treatment and the latest quarter, read from data/waits.json, under a basis line and over a
// source line, with the same link targets and no change to where the list starts.
import { expect, test } from "@playwright/test";
import { byId, daDays, groups, waits } from "./helpers";

const quarter = waits.records.find((x) => x.quarter === waits.latestQuarter)!.periodLabel;

test("all 10 treatment pages: each other treatment shows the country's figure for the latest quarter, with a source line", async ({ request }) => {
  let rows = 0;
  for (const g of groups) {
    const html = await (await request.get(`/speciale/${g.slug}`)).text();
    const block = html.match(/<section[^>]*data-testid="other-treatments"[^>]*>([\s\S]*?)<\/section>/);
    expect(block, g.slug).not.toBeNull();
    const body = block![1];
    const text = body.replace(/<[^>]+>/g, "").replace(/<!-- -->/g, "").replace(/\s+/g, " ");
    expect(text, g.slug).toContain(`Gennemsnitlig ventetid i hele landet, ${quarter}`);
    expect(body, g.slug).toContain('data-testid="source"');
    expect(body, g.slug).not.toContain("other-treatment-national");
    const items = [...body.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    expect(items, g.slug).toHaveLength(groups.length - 1);
    for (const o of groups.filter((x) => x.slug !== g.slug)) {
      // The link target is unchanged: the other treatment's own page, not a region page.
      const row = items.find((x) => x.includes(`href="/speciale/${o.slug}"`));
      expect(row, `${g.slug} -> ${o.slug}`).toBeDefined();
      const rec = byId.get(`${o.slug}|hele-landet|${waits.latestQuarter}`)!;
      const shown = row!.match(/data-testid="other-treatment-figure"[^>]*>([^<]+)</)![1];
      expect(shown, `${g.slug} -> ${o.slug}`).toBe(rec.waitDays === null ? "Ikke offentliggjort" : daDays(rec.waitDays));
      rows++;
    }
  }
  expect(rows).toBe(groups.length * (groups.length - 1));
});

// Funnel pass 25.11.2026 o puts "Andre behandlinger" before "Regioner" on treatment pages too (matching region pages),
// lifting it by 276 px at 375 and 1440 (3,856 → 3,580 at 375; 730 → 454 at 1440); at 768 both sit side by side at 3,050.
// Funnel pass 26.11.2026 b moves the phone jump from under the note (44 px plus an 8 px gap) into the answer panel
// (44 px, no gap), so below 64rem the list starts 8 px higher: 3,572 at 375 and 3,042 at 768.
// Funnel pass 27.11.2026 c moves the municipality list from under the note (44 px plus an 8 px gap) into the answer
// panel (44 px plus a 4 px gap), so below 64rem the list starts 4 px higher: 3,568 at 375 and 3,038 at 768.
// Polish pass 30.11.2026 c adds one short paragraph to ResultNote explaining the derived figures (30-day share and
// median) and separating the share from udvidet frit sygehusvalg: +152 px at 375 (3,720), +104 px at 768 (3,142);
// 1440 unchanged (454).
for (const [width, height, headingTop] of [
  [375, 812, 3720],
  [768, 1024, 3142],
  [1440, 900, 454],
] as const) {
  test(`at ${width}: figures sit right-aligned beside their links, the list starts where it did, no sideways scroll`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/speciale/kunstig-hofte");
    const block = page.getByTestId("other-treatments");
    const heading = (await block.getByRole("heading", { name: "Andre behandlinger", exact: true }).boundingBox())!;
    const scrollY = await page.evaluate(() => window.scrollY);
    // Nothing above the list changed: the heading sits where it sat before this pass (within 2 px).
    expect(Math.abs(heading.y + scrollY - headingTop)).toBeLessThanOrEqual(2);
    const list = (await block.locator("ul").boundingBox())!;
    const rows = block.locator("li");
    await expect(rows).toHaveCount(groups.length - 1);
    for (let i = 0; i < (await rows.count()); i++) {
      const row = (await rows.nth(i).boundingBox())!;
      const link = (await rows.nth(i).getByRole("link").boundingBox())!;
      const fig = (await rows.nth(i).getByTestId("other-treatment-figure").boundingBox())!;
      expect(fig.x, `row ${i}`).toBeGreaterThan(link.x + link.width);
      expect(Math.abs(fig.x + fig.width - (list.x + list.width)), `row ${i}`).toBeLessThanOrEqual(1);
      expect(link.height, `row ${i}`).toBeGreaterThanOrEqual(44);
      expect(row.height, `row ${i}`).toBeLessThanOrEqual(50);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
}

test("text at 200 % on a phone: each figure stacks under its own name, no sideways scroll", async ({ page, context }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const cdp = await context.newCDPSession(page);
  await cdp.send("Page.enable");
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32 } });
  await page.goto("/speciale/brok");
  const rows = page.getByTestId("other-treatments").locator("li");
  for (let i = 0; i < (await rows.count()); i++) {
    const link = (await rows.nth(i).getByRole("link").boundingBox())!;
    const fig = (await rows.nth(i).getByTestId("other-treatment-figure").boundingBox())!;
    expect(fig.y, `row ${i}`).toBeGreaterThanOrEqual(link.y + link.height - 1);
    expect(Math.abs(fig.x - link.x), `row ${i}`).toBeLessThanOrEqual(1);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});
