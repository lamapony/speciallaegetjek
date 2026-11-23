// Pins the funnel pass of 23.11.2026 (b), TASKS.md T3: next to the answer, the same place's figure for the same quarter
// a year before, so "is it getting longer here?" is answered without reading the table two screens down.
import { expect, test } from "@playwright/test";
import { REGIONS, byId, daDays, groups, waits } from "./helpers";

// Independent of the app: "2K26" -> "2K25".
const prior = waits.latestQuarter.replace(/K(\d{2})$/, (_, y) => `K${String(Number(y) - 1).padStart(2, "0")}`);
const text = (html: string) => html.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

test("every treatment and region page prints the committed figure for the same quarter a year before, and the table holds the same record", async ({ request }) => {
  expect(prior).not.toBe(waits.latestQuarter);
  for (const g of groups) {
    for (const r of ["hele-landet", ...REGIONS]) {
      const url = r === "hele-landet" ? `/speciale/${g.slug}` : `/speciale/${g.slug}/${r}`;
      const html = await (await request.get(url)).text();
      const id = `${g.slug}|${r}|${prior}`;
      const rec = byId.get(id);
      expect(rec, id).toBeDefined();
      const line = html.match(/<p[^>]*data-testid="year-ago"[^>]*data-record-id="([^"]+)"[^>]*>([\s\S]*?)<\/p>/);
      expect(line, url).not.toBeNull();
      expect(line![1].replace(/&amp;/g, "&"), url).toBe(id);
      const where = r === "hele-landet" ? "i hele landet" : "i regionen";
      const figure = rec!.waitDays === null ? "Ikke offentliggjort" : daDays(rec!.waitDays);
      expect(text(line![2]), url).toBe(`Et år før ${where}: ${figure} (${rec!.periodLabel})`);
      // The same record is a row of the history table on the page, so the line and the table cannot disagree.
      expect(html, url).toContain(`data-testid="history-row" data-record-id="${id}"`);
      // Exactly one such line, inside the answer block.
      expect(html.match(/data-testid="year-ago"/g)?.length, url).toBe(1);
    }
  }
});

test("the year-before line sits between the national comparison and the history link, on the first screen", async ({ page }) => {
  for (const [w, h] of [[375, 812], [768, 900], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h });
    for (const url of ["/speciale/kunstig-hofte/syddanmark", "/speciale/kunstig-hofte"]) {
      await page.goto(url);
      const block = url.includes("syddanmark") ? page.getByTestId("region-latest") : page.getByTestId("result");
      const line = block.getByTestId("year-ago");
      await expect(line, `${url} ${w}`).toBeInViewport();
      const lineBox = (await line.boundingBox())!;
      const figure = (await block.locator('[data-figure="wait"]').first().boundingBox())!;
      const jump = (await block.getByTestId("history-jump").boundingBox())!;
      expect(lineBox.y, `${url} ${w}`).toBeGreaterThan(figure.y);
      expect(lineBox.y + lineBox.height, `${url} ${w}`).toBeLessThanOrEqual(jump.y);
      if (url.includes("syddanmark")) {
        const nat = (await block.getByTestId("national-row").first().boundingBox())!;
        expect(lineBox.y, `${url} ${w}`).toBeGreaterThanOrEqual(nat.y + nat.height);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${url} ${w}`).toBe(true);
    }
  }
});
