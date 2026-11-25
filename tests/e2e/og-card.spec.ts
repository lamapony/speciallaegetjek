// Pins the funnel pass of 24.11.2026 (h), TASKS.md T1: the daughter sends the region page, and iMessage or WhatsApp
// show it as its image and title. The image now carries the page's figure and quarter, not the generic question.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { REGIONS, byId, daDays, groups, waits } from "./helpers";

const out = path.resolve(__dirname, "../../out");
const q = waits.latestQuarter;
const pngSize = (file: string) => {
  const b = readFileSync(file);
  expect(b.subarray(1, 4).toString()).toBe("PNG");
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
};

test("every treatment and region page points its preview at its own card, a 1200 x 630 PNG whose alt text names the figure", async () => {
  let cards = 0;
  for (const g of groups) {
    for (const region of [null, ...REGIONS]) {
      const page = region ? `speciale/${g.slug}/${region}.html` : `speciale/${g.slug}.html`;
      const html = readFileSync(path.join(out, page), "utf8");
      const image = /<meta property="og:image" content="[^"]*?(\/og[^"]*)"/.exec(html)?.[1];
      const alt = /<meta property="og:image:alt" content="([^"]*)"/.exec(html)?.[1];
      const rec = byId.get(`${g.slug}|${region ?? "hele-landet"}|${q}`)!;
      if (rec.waitDays === null) {
        expect(image, page).toBe("/og.png");
        continue;
      }
      expect(image, page).toBe(region ? `/og/${g.slug}/${region}.png` : `/og/${g.slug}.png`);
      expect(existsSync(path.join(out, image!)), image).toBe(true);
      expect(pngSize(path.join(out, image!))).toEqual({ width: 1200, height: 630 });
      expect(alt, page).toContain(`${rec.periodLabel}: ${daDays(rec.waitDays)} i gennemsnit`);
      cards++;
    }
  }
  expect(cards).toBe(groups.length * 6);
});

test("home, /metode and the 404 keep the generic card; the cards are served as images", async ({ page, request }) => {
  for (const p of ["/", "/metode", "/findes-ikke"]) {
    await page.goto(p);
    expect(await page.locator('meta[property="og:image"]').getAttribute("content"), p).toMatch(/\/og\.png$/);
  }
  const res = await request.get("/og/kunstig-hofte/syddanmark.png");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toBe("image/png");
});
