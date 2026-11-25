// Pins the funnel pass of 23.11.2026 (k), TASKS.md T1/T2/T3: next to the mean, the share of the place's courses that
// waited at most 30 days, from the publisher's "0-30 dage" count over the same courses, marked as our calculation.
import { expect, test } from "@playwright/test";
import { REGIONS, byId, groups, waits } from "./helpers";

type WithCount = { within30?: number | null; courses: number | null };
/** Independent of the app's formatter: whole percent, never 0 % or 100 % by rounding alone. */
const share = (r: WithCount) => {
  if (r.within30 == null || r.courses == null || r.courses <= 0) return null;
  const p = Math.round((r.within30 / r.courses) * 100);
  if (r.within30 > 0 && p === 0) return "under 1 %";
  if (r.within30 < r.courses && p === 100) return "over 99 %";
  return `${p} %`;
};
const text = (html: string) => html.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "").replace(/&nbsp;| /g, " ").replace(/\s+/g, " ").trim();
const rec = (g: string, r: string) => byId.get(`${g}|${r}|${waits.latestQuarter}`)!;

test("every treatment and region page prints the committed share within 30 days, and its source line says it is our calculation", async ({ request }) => {
  let lines = 0;
  for (const g of groups) {
    const nat = rec(g.slug, "hele-landet");
    for (const r of ["hele-landet", ...REGIONS]) {
      const url = r === "hele-landet" ? `/speciale/${g.slug}` : `/speciale/${g.slug}/${r}`;
      const html = await (await request.get(url)).text();
      const mine = rec(g.slug, r);
      const own = share(mine);
      const line = html.match(/<p[^>]*data-testid="within30"[^>]*data-record-id="([^"]+)"[^>]*>([\s\S]*?)<\/p>/);
      if (!own) {
        expect(line, url).toBeNull();
        continue;
      }
      expect(line, url).not.toBeNull();
      expect(line![1].replace(/&amp;/g, "&"), url).toBe(mine.id);
      const natPart = r !== "hele-landet" && share(nat) ? ` (hele landet ${share(nat)})` : "";
      expect(text(line![2]), url).toBe(`Højst 30 dages ventetid: ${own} af forløbene${natPart}`);
      expect(html.match(/data-testid="within30"/g)?.length, url).toBe(1);
      // The answer block's source line (the first on the page) marks the share as processed figures.
      const source = html.match(/<p[^>]*data-testid="source"[^>]*>([\s\S]*?)<\/p>/);
      expect(text(source![1]), url).toContain("Kilde: Egne beregninger baseret på tal fra Sundhedsdatastyrelsen");
      lines++;
    }
  }
  expect(lines).toBe(groups.length * 6);
});

test("home: the share follows the answer and both pickers, with the country's in brackets when a region is chosen", async ({ page }) => {
  await page.goto("/");
  const result = page.getByTestId("result");
  const line = result.getByTestId("within30");
  const first = "somatik"; // home's default treatment (HomeTool DEFAULT)
  await expect(line).toHaveText(`Højst 30 dages ventetid: ${share(rec(first, "hele-landet"))} af forløbene`.replace(/ %/g, " %"));
  for (const [g, r] of [["kunstig-hofte", "syddanmark"], ["kunstig-hofte", "nordjylland"], ["brok", "hovedstaden"]]) {
    await page.getByLabel("Behandling", { exact: true }).selectOption(g);
    await page.getByLabel("Din region", { exact: true }).selectOption(r);
    const want = `Højst 30 dages ventetid: ${share(rec(g, r))} af forløbene (hele landet ${share(rec(g, "hele-landet"))})`;
    await expect(line).toHaveText(want.replace(/ %/g, " %"));
    await expect(line).toHaveAttribute("data-record-id", `${g}|${r}|${waits.latestQuarter}`);
  }
  await expect(result.getByTestId("source")).toContainText("Kilde: Egne beregninger baseret på tal fra Sundhedsdatastyrelsen");
});

test("the share sits under the national comparison and above the year-before line, on the first screen, no sideways scroll", async ({ page }) => {
  for (const [w, h] of [[375, 812], [768, 900], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h });
    for (const url of ["/speciale/kunstig-hofte/syddanmark", "/speciale/kunstig-hofte", "/#behandling=kunstig-hofte&region=syddanmark"]) {
      await page.goto(url);
      const block = url.includes("/syddanmark") ? page.getByTestId("region-latest") : page.getByTestId("result");
      const line = block.getByTestId("within30");
      await expect(line, `${url} ${w}`).toBeInViewport();
      const box = (await line.boundingBox())!;
      const figure = (await block.locator('[data-figure="wait"]').first().boundingBox())!;
      expect(box.y, `${url} ${w}`).toBeGreaterThan(figure.y);
      if (!url.endsWith("/kunstig-hofte")) {
        const nat = (await block.getByTestId("national-row").first().boundingBox())!;
        expect(box.y, `${url} ${w}`).toBeGreaterThanOrEqual(nat.y + nat.height);
      }
      if (!url.startsWith("/#")) {
        const yearAgo = (await block.getByTestId("year-ago").boundingBox())!;
        expect(box.y + box.height, `${url} ${w}`).toBeLessThanOrEqual(yearAgo.y);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${url} ${w}`).toBe(true);
    }
  }
});
