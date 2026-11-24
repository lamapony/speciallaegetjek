// Pins the funnel pass of 23.11.2026 (f), TASKS.md T3 and T5: the history reaches as far back as the data. The table
// keeps the last eight quarters; every older quarter with a figure is in a closed "Ældre kvartaler" disclosure under it.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { REGIONS, byId, daDays, groups, manifest, waits } from "./helpers";

const notes: { region: string; quarters: string[] }[] = manifest.sources[0].registrationNotes ?? [];

const text = (html: string) => html.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
// Every quarter in the committed data, newest first, independent of the app.
const quarters = [...new Set(waits.records.map((r) => r.quarter))].sort((a, b) => {
  const k = (q: string) => Number(q.slice(2)) * 10 + Number(q[0]);
  return k(b) - k(a);
});
const label = (q: string) => byId.get(`somatik|hele-landet|${q}`)!.periodLabel;

test("every treatment and region page holds every committed quarter with a figure: eight in the table, the rest behind 'Ældre kvartaler'", async ({ request }) => {
  expect(quarters.length).toBeGreaterThan(8);
  for (const g of groups) {
    for (const r of ["hele-landet", ...REGIONS]) {
      const url = r === "hele-landet" ? `/speciale/${g.slug}` : `/speciale/${g.slug}/${r}`;
      const html = await (await request.get(url)).text();
      const cols = r === "hele-landet" ? ["hele-landet"] : [r, "hele-landet"];
      const hasFigure = (q: string) => cols.some((c) => byId.get(`${g.slug}|${c}|${q}`)?.waitDays != null);
      // Older quarters, cut from the oldest end while no column has a figure.
      const older = quarters.slice(8);
      while (older.length && !hasFigure(older[older.length - 1])) older.pop();
      expect(html.match(/data-testid="history-row"/g)?.length, url).toBe(8);
      const ids = [...html.matchAll(/data-testid="history-row-older" data-record-id="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));
      expect(ids, url).toEqual(older.map((q) => `${g.slug}|${r}|${q}`));
      if (!older.length) {
        expect(html, url).not.toContain("history-older");
        continue;
      }
      // The first summary after the history's disclosure: the municipality list's comes earlier (funnel pass 24.11.2026 g).
      const summary = html.slice(html.indexOf('data-testid="history-older"')).match(/<summary[^>]*>([\s\S]*?)<\/summary>/);
      expect(text(summary![1]), url).toBe(`Ældre kvartaler: ${label(older[older.length - 1])} til ${label(older[0])}`);
      // Each older row prints the committed figure, or "Ikke offentliggjort", never 0.
      for (const q of older) {
        const row = html.match(new RegExp(`data-record-id="${`${g.slug}|${r}|${q}`.replace(/\|/g, "\\|")}">([\\s\\S]*?)</tr>`));
        // The region cell carries "Påvirket af fejl" in the quarters the publisher names for it (funnel pass 24.11.2026 c).
        const flagged = (c: string) => notes.some((n) => n.region === c && n.quarters.includes(q));
        const want = cols.map((c) => {
          const d = byId.get(`${g.slug}|${c}|${q}`)!.waitDays;
          return (d == null ? "Ikke offentliggjort" : daDays(d)) + (flagged(c) ? " Påvirket af fejl" : "");
        });
        const cells = [...row![1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => text(m[1]));
        expect(cells, `${url} ${q}`).toEqual(want);
      }
    }
  }
});

test("closed by default, one 44 px line; a tap opens the older rows without moving anything above, no sideways scroll", async ({ page }) => {
  for (const [w, h] of [[375, 812], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h });
    for (const url of ["/speciale/kunstig-hofte/syddanmark", "/speciale/kunstig-hofte"]) {
      await page.goto(url);
      const block = page.getByTestId("history");
      const details = block.getByTestId("history-older");
      await expect(details, `${url} ${w}`).not.toHaveAttribute("open");
      await expect(block.getByTestId("history-row-older").first()).toBeHidden();
      const summary = details.locator("summary");
      const box = (await summary.boundingBox())!;
      expect(box.height, `${url} ${w}`).toBeGreaterThanOrEqual(44);
      const lastRecent = block.getByTestId("history-row").last();
      const pageY = () => lastRecent.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
      const before = await pageY();
      await summary.click();
      await expect(details).toHaveAttribute("open");
      await expect(block.getByTestId("history-row-older")).toHaveCount(quarters.length - 8);
      await expect(block.getByTestId("history-row-older").first()).toBeVisible();
      expect(await pageY(), `${url} ${w}`).toBe(before);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${url} ${w}`).toBeLessThanOrEqual(w);
    }
  }
});

test("axe clean with the older quarters open", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  await page.getByTestId("history-older").locator("summary").click();
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
  const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} × ${v.nodes[0]?.target.join(" ")}`);
  expect(summary, summary.join("\n")).toEqual([]);
});
