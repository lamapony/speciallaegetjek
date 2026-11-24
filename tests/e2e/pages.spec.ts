import { expect, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { byId, daDays, groups, REGIONS, waits } from "./helpers";

const out = path.resolve(__dirname, "../../out");

test("static files exist for every page type", () => {
  for (const f of ["index.html", "metode.html", "404.html", "sitemap.xml", "robots.txt", "og.png", "icon.svg", "icon-32.png", "icon-64.png", "apple-touch-icon.png", "favicon.ico"]) expect(existsSync(path.join(out, f)), f).toBe(true);
  for (const g of groups) {
    expect(existsSync(path.join(out, "speciale", `${g.slug}.html`)), g.slug).toBe(true);
    for (const r of REGIONS) expect(existsSync(path.join(out, "speciale", g.slug, `${r}.html`)), `${g.slug}/${r}`).toBe(true);
  }
  const sitemap = readFileSync(path.join(out, "sitemap.xml"), "utf8");
  expect(sitemap.match(/<url>/g)?.length).toBe(2 + groups.length + groups.length * REGIONS.length);
});

test("favicons and the apple touch icon are linked from every page head", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute("href", "/icon.svg");
  await expect(page.locator('link[rel="icon"][sizes="32x32"]')).toHaveAttribute("href", "/icon-32.png");
  await expect(page.locator('link[rel="icon"][sizes="64x64"]')).toHaveAttribute("href", "/icon-64.png");
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", "/apple-touch-icon.png");
  await expect(page.getByRole("banner").getByTestId("brand-mark")).toBeVisible();
});

test("specialty page: spread and ranked regions with links to region pages", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte");
  await expect(page).toHaveTitle("Ventetid på kunstig hofte i alle regioner | Speciallægetjek");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/speciale\/kunstig-hofte$/);
  const latest = REGIONS.map((r) => byId.get(`kunstig-hofte|${r}|${waits.latestQuarter}`)!).filter((r) => r.waitDays !== null);
  const sorted = latest.sort((a, b) => a.waitDays! - b.waitDays!);
  const spread = page.getByTestId("spread");
  const median = sorted[(sorted.length - 1) / 2].waitDays!; // 5 regions with data
  await expect(spread).toHaveText(
    `Fra ${daDays(sorted[0].waitDays!)} i ${sorted[0].regionName} til ${daDays(sorted.at(-1)!.waitDays!)} i ${sorted.at(-1)!.regionName}. ` +
      `Den midterste af de ${sorted.length} regioner ligger på ${daDays(median)} (medianen).`,
  );
  await expect(page.getByTestId("result").getByTestId("source")).toContainText("Egne beregninger baseret på tal fra Sundhedsdatastyrelsen");
  await expect(page.getByTestId("wait-row")).toHaveCount(5);
  await page.getByTestId("wait-row").first().getByRole("link", { name: sorted[0].regionName }).click();
  await expect(page).toHaveURL(new RegExp(`/speciale/kunstig-hofte/${sorted[0].region}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Ventetid på kunstig hofte i ${sorted[0].regionName}`);
  await expect(page.getByTestId("history-row")).toHaveCount(8);
});

test("region pages have unique Danish titles and descriptions", async ({ page }) => {
  await page.goto("/speciale/brok/hovedstaden");
  await expect(page).toHaveTitle("Ventetid på brokoperation i Region Hovedstaden | Speciallægetjek");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Region Hovedstaden/);
  await expect(page.locator("html")).toHaveAttribute("lang", "da");
  // Its own preview card with the figure (funnel pass 24.11.2026 h; og-card.spec.ts checks every page).
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\/brok\/hovedstaden\.png$/);
});

test("default build is noindex and the 404 page is Danish", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const res = await page.goto("/findes-ikke");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Siden findes ikke");
});

test("method page prints the manifest in Danish", async ({ page }) => {
  await page.goto("/metode");
  const m = page.getByTestId("manifest");
  await expect(m).toContainText("Sundhedsdatastyrelsen");
  await expect(m).toContainText("Ventetid til behandling på sygehus");
  await expect(m).toContainText("ikke offentliggjort");
  // Stale threshold, referral rule, municipalities by region (funnel pass 23.11.2026), the 30-day deadline for udvidet
  // frit sygehusvalg (funnel pass 23.11.2026 c), the Mit Sygehusvalg search names (funnel pass 23.11.2026 n). The next
  // release left this list for the source table: it is read from the calendar with the data (funnel pass 24.11.2026 a).
  // The child and adolescent psychiatry deadlines from lov nr. 1762 joined it (funnel pass 24.11.2026 e), then the
  // regions' patient guidance offices (funnel pass 24.11.2026 q), then what chapter KN covers (funnel pass 24.11.2026 s).
  await expect(page.getByTestId("constants").locator("li")).toHaveCount(8);
  await expect(page.getByTestId("mapping").locator("li")).toHaveCount(groups.length);
});
