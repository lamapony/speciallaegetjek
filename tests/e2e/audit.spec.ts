// Data honesty audit: 30 pseudo-random committed records (data/waits.json, not the built file). For each, the rendered
// weeks/days, the date (the row's "Oplyst" date where it differs from the source line, otherwise the source line's
// "Udgivet" date) and the official link must equal the record. Latest-quarter records are checked in the
// ranked list on the home page; older quarters in the history table on the region page.
import { expect, test } from "@playwright/test";
import { daDate, daDateShort, daDays, REGIONS, sourcePublished, waits, type Rec } from "./helpers";

let seed = 20261118;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 2 ** 32) / 2 ** 32);
const latest = waits.records.filter((r) => r.quarter === waits.latestQuarter && r.placeType !== "hele-landet");
const quarters = [...new Set(waits.records.map((r) => r.quarter))];
const recent = new Set(quarters.slice(-8)); // the region page shows the last 8 quarters
const older = waits.records.filter((r) => recent.has(r.quarter) && r.quarter !== waits.latestQuarter && REGIONS.includes(r.region));
const pick = (xs: Rec[]) => xs[Math.floor(rnd() * xs.length)];
const sample = [...Array.from({ length: 15 }, () => pick(latest)), ...Array.from({ length: 15 }, () => pick(older))];

test("30 random records: rendered figure, date and link equal the committed record", async ({ page }) => {
  test.setTimeout(120_000);
  let figures = 0;
  for (const rec of sample.slice(0, 15)) {
    await page.goto(`/#behandling=${rec.group}&region=${rec.region}`);
    await page.reload();
    const row = page.locator(`[data-testid="wait-row"][data-record-id="${rec.id}"]`);
    await expect(row, rec.id).toBeVisible();
    if (rec.published === sourcePublished) {
      await expect(row.getByTestId("row-date")).toHaveCount(0);
      await expect(page.getByTestId("result").getByTestId("source")).toContainText(`Udgivet ${daDate(rec.published)}`);
    } else await expect(row.getByTestId("row-date")).toHaveText(`Oplyst ${daDateShort(rec.published)}`);
    await expect(row.getByTestId("row-link")).toHaveAttribute("href", rec.url);
    if (rec.waitDays === null) await expect(row.getByTestId("wait-missing")).toHaveText("Ikke offentliggjort");
    else await expect(row.getByTestId("wait-figure")).toHaveText(daDays(rec.waitDays));
    figures++;
  }
  for (const rec of sample.slice(15)) {
    await page.goto(`/speciale/${rec.group}/${rec.region}`);
    const row = page.locator(`[data-testid="history-row"][data-record-id="${rec.id}"]`);
    await expect(row, rec.id).toBeVisible();
    await expect(row.locator("th")).toContainText(rec.periodLabel);
    const cell = row.locator("td").first();
    await expect(cell).toHaveText(rec.waitDays === null ? "Ikke offentliggjort" : daDays(rec.waitDays));
    const block = page.getByTestId("history");
    await expect(block.getByTestId("source")).toContainText(`Udgivet ${daDate(rec.published)}`);
    await expect(block.getByTestId("source").getByRole("link")).toHaveAttribute("href", rec.url);
    figures++;
  }
  console.log(`Audit: ${figures} records matched data/waits.json (15 latest-quarter rows, 15 history rows).`);
  expect(figures).toBe(30);
});
