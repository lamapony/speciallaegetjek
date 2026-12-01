// Pins polish pass 30.11.2026 c: every answer page whose source line begins "Egne beregninger" explains on the page
// itself which figures are our own calculations (the 30-day share, and on treatment pages the median) vs
// Sundhedsdatastyrelsen's published waits, and says the 30-day share does not show whether udvidet frit sygehusvalg was
// met. Home's "Hvad betyder tallet?" also links /metode while carrying the chosen treatment and region in the hash.
import { expect, test } from "@playwright/test";
import { REGIONS, groups } from "./helpers";

const SHARE_NOTE =
  "Andelen med højst 30 dages ventetid er vores egen beregning ud fra Sundhedsdatastyrelsens tal for »0-30 dage«; " +
  "ventetiderne er gengivet, som de er offentliggjort. Andelen viser ikke, om fristen i udvidet frit sygehusvalg blev overholdt.";
const SHARE_AND_MEDIAN_NOTE =
  "Andelen med højst 30 dages ventetid og medianen er vores egne beregninger ud fra Sundhedsdatastyrelsens tal; " +
  "ventetiderne er gengivet, som de er offentliggjort. Andelen viser ikke, om fristen i udvidet frit sygehusvalg blev overholdt.";
const text = (html: string) => html.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

test("all 10 treatment pages and all 50 region pages carry the matching derived-figure note in static HTML", async ({ request }) => {
  for (const g of groups) {
    const groupHtml = await (await request.get(`/speciale/${g.slug}`)).text();
    const groupMatch = groupHtml.match(/<p[^>]*data-testid="derived-note"[^>]*>([\s\S]*?)<\/p>/);
    expect(groupMatch, g.slug).not.toBeNull();
    expect(groupHtml.split('data-testid="derived-note"').length - 1, g.slug).toBe(1);
    expect(text(groupMatch![1]), g.slug).toBe(SHARE_AND_MEDIAN_NOTE);

    for (const r of REGIONS) {
      const url = `/speciale/${g.slug}/${r}`;
      const html = await (await request.get(url)).text();
      const match = html.match(/<p[^>]*data-testid="derived-note"[^>]*>([\s\S]*?)<\/p>/);
      expect(match, url).not.toBeNull();
      expect(html.split('data-testid="derived-note"').length - 1, url).toBe(1);
      expect(text(match![1]), url).toBe(SHARE_NOTE);
    }
  }
});

test("home: 'Hvad betyder tallet?' explains the 30-day share in static HTML and links /metode carrying the chosen treatment and region", async ({ page, request }) => {
  const staticHtml = await (await request.get("/")).text();
  const staticMatch = staticHtml.match(/<p[^>]*data-testid="derived-note"[^>]*>([\s\S]*?)<\/p>/);
  expect(staticMatch).not.toBeNull();
  expect(text(staticMatch![1])).toBe(SHARE_NOTE);

  const requests: string[] = [];
  page.on("request", (req) => requests.push(req.url()));
  await page.goto("/");
  const meaning = page.locator("section[aria-labelledby='betydning']");
  await expect(meaning.getByTestId("derived-note")).toHaveText(SHARE_NOTE);
  const link = meaning.getByRole("link", { name: "Sådan er tallene opgjort" });
  await expect(link).toHaveAttribute("href", "/metode");

  const before = requests.length;
  await page.getByLabel("Behandling", { exact: true }).selectOption("kunstig-hofte");
  await page.getByLabel("Din region", { exact: true }).selectOption("syddanmark");
  await expect(link).toHaveAttribute("href", "/metode#behandling=kunstig-hofte&region=syddanmark");
  await expect(meaning.getByTestId("derived-note")).toHaveText(SHARE_NOTE);
  for (const url of requests.slice(before)) expect(url, url).not.toMatch(/kunstig-hofte|syddanmark/);
});

test("at 320 px and 375 px the derived-note paragraph stays within 8 lines with zero horizontal overflow", async ({ page }) => {
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 812 });
    for (const url of ["/", "/speciale/kunstig-hofte", "/speciale/kunstig-hofte/syddanmark", "/speciale/boerne-og-ungdomspsykiatri/nordjylland"]) {
      await page.goto(url);
      const note = page.getByTestId("derived-note");
      await expect(note, `${url} ${width}`).toBeVisible();
      const lines = await note.evaluate((p) => Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight)));
      expect(lines, `${url} ${width}`).toBeGreaterThan(0);
      expect(lines, `${url} ${width}`).toBeLessThanOrEqual(8);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over, `${url} ${width}`).toBeLessThanOrEqual(0);
    }
  }
});
