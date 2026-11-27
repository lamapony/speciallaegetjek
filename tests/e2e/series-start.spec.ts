// Pins the funnel pass of 23.11.2026 (o), TASKS.md T3, T5 and T7: a group whose published series starts after the
// source period's first quarter says so under its history table and on /metode. Before, børne- og ungdomspsykiatri's
// table stopped at 3. kvartal 2024 with no "Ældre kvartaler" and no word why, while /metode named 1. kvartal 2020.
import { expect, test } from "@playwright/test";
import { REGIONS, byId, groups, waits } from "./helpers";

const text = (html: string) => html.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
// Every quarter in the committed data, oldest first, independent of the app.
const quarters = [...new Set(waits.records.map((r) => r.quarter))].sort((a, b) => {
  const k = (q: string) => Number(q.slice(2)) * 10 + Number(q[0]);
  return k(a) - k(b);
});
const PLACES = ["hele-landet", ...REGIONS];
/** The oldest quarter where any of `cols` has a figure. */
const firstWith = (g: string, cols: string[]) => quarters.find((q) => cols.some((c) => byId.get(`${g}|${c}|${q}`)?.waitDays != null));

test("every treatment and region page: the history says where the figures start exactly when the series starts after the first quarter", async ({ request }) => {
  let withLine = 0;
  for (const g of groups) {
    for (const r of PLACES) {
      const url = r === "hele-landet" ? `/speciale/${g.slug}` : `/speciale/${g.slug}/${r}`;
      const html = await (await request.get(url)).text();
      const first = firstWith(g.slug, r === "hele-landet" ? ["hele-landet"] : [r, "hele-landet"]);
      const lines = [...html.matchAll(/<p[^>]*data-testid="history-start"[^>]*>([\s\S]*?)<\/p>/g)];
      if (!first || first === quarters[0]) {
        expect(lines, url).toHaveLength(0);
        continue;
      }
      withLine++;
      expect(lines, url).toHaveLength(1);
      const label = byId.get(`${g.slug}|hele-landet|${first}`)!.periodLabel;
      expect(text(lines[0][1]), url).toBe(`Ingen ældre tal: Sundhedsdatastyrelsen har ikke offentliggjort tal for denne behandling før ${label}.`);
    }
  }
  // Børne- og ungdomspsykiatri's treatment page and its five region pages, in the committed data.
  expect(withLine).toBeGreaterThanOrEqual(6);
});

test("/metode: the period and the 'ikke offentliggjort' rows name the group that starts late", async ({ page }) => {
  await page.goto("/metode");
  const late = groups.flatMap((g) => {
    const first = firstWith(g.slug, PLACES);
    return first && first !== quarters[0] ? [{ g, label: byId.get(`${g.slug}|hele-landet|${first}`)!.periodLabel }] : [];
  });
  expect(late.map((l) => l.g.slug)).toContain("boerne-og-ungdomspsykiatri");
  const row = (name: string) => page.getByTestId("manifest").locator("tr", { has: page.locator("th", { hasText: name }) }).locator("td");
  for (const l of late) {
    await expect(row("Periode")).toContainText(`${l.g.label} fra ${l.label}`);
    await expect(row("Rækker")).toContainText(`${l.g.label.charAt(0).toLowerCase()}${l.g.label.slice(1)} før ${l.label}`);
  }
});
