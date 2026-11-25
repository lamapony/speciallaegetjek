// Pins the funnel pass of 25.11.2026 (b): in "Andre behandlinger i {region}" on the 50 region pages, every other
// treatment's figure for the region stood alone, the one place where a regional figure had no national one next to it
// (the answer prints "Hele landet: 41 dage", the share "(hele landet 52 %)", the list a tick). Home's "Andre
// behandlinger i {region}" lands on this list. Each row now prints "hele landet N dage" under the region's figure,
// read from data/waits.json, without making the list taller than its 44 px rows or pushing a link off the first screen.
import { expect, test } from "@playwright/test";
import { REGIONS, byId, daDays, groups, waits } from "./helpers";

test("every region page: each other treatment prints the country's figure for the same treatment and quarter", async ({ request }) => {
  let rows = 0;
  for (const g of groups) {
    for (const r of REGIONS) {
      const html = await (await request.get(`/speciale/${g.slug}/${r}`)).text();
      const body = html.match(/<section[^>]*data-testid="other-treatments"[^>]*>([\s\S]*?)<\/section>/)![1];
      const items = [...body.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
      for (const o of groups.filter((x) => x.slug !== g.slug)) {
        const row = items.find((x) => x.includes(`href="/speciale/${o.slug}/${r}"`))!;
        const nat = byId.get(`${o.slug}|hele-landet|${waits.latestQuarter}`)!;
        const shown = row.match(/data-testid="other-treatment-national"[^>]*>([\s\S]*?)<\/span>/);
        if (nat.waitDays === null) {
          expect(shown, `${g.slug}/${r} -> ${o.slug}`).toBeNull();
          continue;
        }
        expect(shown![1].replace(/<!-- -->/g, "").replace(/\s+/g, " ").trim(), `${g.slug}/${r} -> ${o.slug}`).toBe(`hele landet ${daDays(nat.waitDays)}`);
        // After the region's own figure, never before it.
        expect(row.indexOf("other-treatment-figure"), `${g.slug}/${r} -> ${o.slug}`).toBeLessThan(row.indexOf("other-treatment-national"));
        rows++;
      }
    }
  }
  expect(rows).toBe(groups.length * REGIONS.length * (groups.length - 1));
});

// Since funnel pass 25.11.2026 j a treatment page's list has figures too, but they are the country's: no second line.
test("treatment pages: no 'hele landet' line under their 'Andre behandlinger' figures", async ({ request }) => {
  for (const g of groups) {
    const html = await (await request.get(`/speciale/${g.slug}`)).text();
    expect(html, g.slug).not.toContain("other-treatment-national");
  }
});

for (const width of [375, 1440]) {
  test(`at ${width}: the country's figure sits under the region's, both right-aligned, inside the row; no sideways scroll`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/speciale/brok/syddanmark");
    const block = page.getByTestId("other-treatments");
    const list = (await block.locator("ul").boundingBox())!;
    const rows = block.locator("li");
    for (let i = 0; i < (await rows.count()); i++) {
      const row = (await rows.nth(i).boundingBox())!;
      const fig = (await rows.nth(i).getByTestId("other-treatment-figure").boundingBox())!;
      const nat = (await rows.nth(i).getByTestId("other-treatment-national").boundingBox())!;
      expect(nat.y, `row ${i}`).toBeGreaterThanOrEqual(fig.y + fig.height - 1);
      expect(Math.abs(nat.x + nat.width - (list.x + list.width)), `row ${i}`).toBeLessThanOrEqual(1);
      expect(nat.y + nat.height, `row ${i}`).toBeLessThanOrEqual(row.y + row.height + 1);
      // Two lines in the row's 44 px; a two-line name (48 px) sets the row's height as before.
      expect(row.height, `row ${i}`).toBeLessThanOrEqual(50);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
}

test("1440 × 900: seven of the nine other treatments are still on the first screen, as before", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/speciale/kunstig-hofte/nordjylland");
  const bottoms = await page.getByTestId("other-treatments").locator("li a").evaluateAll((as) => as.map((a) => a.getBoundingClientRect().bottom));
  expect(bottoms.filter((b) => b <= 900).length).toBeGreaterThanOrEqual(7);
});

test("text at 200 % on a phone: the country's figure stacks under the region's, under the name", async ({ page, context }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const cdp = await context.newCDPSession(page);
  await cdp.send("Page.enable");
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32 } });
  await page.goto("/speciale/brok/syddanmark");
  const rows = page.getByTestId("other-treatments").locator("li");
  for (let i = 0; i < (await rows.count()); i++) {
    const link = (await rows.nth(i).getByRole("link").boundingBox())!;
    const fig = (await rows.nth(i).getByTestId("other-treatment-figure").boundingBox())!;
    const nat = (await rows.nth(i).getByTestId("other-treatment-national").boundingBox())!;
    expect(nat.y, `row ${i}`).toBeGreaterThanOrEqual(fig.y + fig.height - 1);
    expect(Math.abs(nat.x - link.x), `row ${i}`).toBeLessThanOrEqual(1);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});
