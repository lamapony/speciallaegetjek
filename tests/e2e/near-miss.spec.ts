// Funnel pass 23.11.2026 e: an almost-right result-page address names the page it meant on the 404.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const CASES = [
  { path: "/speciale/kunstig-hofte/syddanmark.", name: "Ventetid på kunstig hofte i Region Syddanmark", href: "/speciale/kunstig-hofte/syddanmark" },
  { path: "/speciale/brok/Region-Sj%C3%A6lland", name: "Ventetid på brokoperation i Region Sjælland", href: "/speciale/brok/sjaelland" },
  { path: "/speciale/kunstig-hofte.", name: "Ventetid på kunstig hofte i alle regioner", href: "/speciale/kunstig-hofte" },
];

for (const c of CASES) {
  test(`404 for ${c.path} links the page it meant`, async ({ page }) => {
    const res = await page.goto(c.path);
    expect(res?.status()).toBe(404);
    const block = page.getByTestId("near-miss");
    await expect(block).toContainText("Mente du:");
    const link = block.getByRole("link", { name: c.name });
    await expect(link).toHaveAttribute("href", c.href);
    // Above the generic way out, so it is the first thing after the heading.
    const [blockY, homeY] = await Promise.all([
      block.evaluate((e) => e.getBoundingClientRect().top),
      page.getByRole("link", { name: "Gå til forsiden" }).evaluate((e) => e.getBoundingClientRect().top),
    ]);
    expect(blockY).toBeLessThan(homeY);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${c.href}$`));
    // The link names the page it opens: its title.
    await expect(page).toHaveTitle(`${c.name} | Speciallægetjek`);
  });
}

test("a town in the region slot: the 404 names the region with its source, on the first screen at 375", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/speciale/kunstig-hofte/aalborg");
  const block = page.getByTestId("near-miss");
  await expect(block.getByRole("link", { name: "Ventetid på kunstig hofte i Region Nordjylland" })).toHaveAttribute("href", "/speciale/kunstig-hofte/nordjylland");
  await expect(block).toContainText("Aalborg hører til Region Nordjylland. Kilde: Danmarks Statistik.");
  expect(await block.evaluate((e) => e.getBoundingClientRect().bottom)).toBeLessThanOrEqual(812);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test("no suggestion where the treatment cannot be read; the generic links stay", async ({ page }) => {
  for (const path of ["/findes-ikke", "/speciale/hofte/syddanmark"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Siden findes ikke");
    await expect(page.getByTestId("notfound-groups").getByRole("link")).toHaveCount(10);
    await expect(page.getByTestId("near-miss")).toHaveCount(0);
  }
});

test("reading the path sends nothing: no request carries it", async ({ page }) => {
  const urls: string[] = [];
  page.on("request", (r) => urls.push(r.url()));
  await page.goto("/speciale/kunstig-hofte/aalborg");
  await expect(page.getByTestId("near-miss")).toBeVisible();
  expect(urls.filter((u) => /aalborg/i.test(u))).toEqual([expect.stringMatching(/\/speciale\/kunstig-hofte\/aalborg$/)]);
});

test("the guard hides nothing for long: links visible, no layout shift, at 375", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const path of ["/speciale/kunstig-hofte/aalborg", "/speciale/hofte/syddanmark"]) {
    await page.goto(path);
    await expect(page.getByRole("link", { name: "Gå til forsiden" })).toBeVisible();
    await expect(page.locator("html")).not.toHaveAttribute("data-pending", /.*/);
    const cls = await page.evaluate(
      () =>
        new Promise<number>((res) => {
          let v = 0;
          new PerformanceObserver((l) => {
            for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) v += e.value;
          }).observe({ type: "layout-shift", buffered: true });
          setTimeout(() => res(v), 200);
        }),
    );
    expect(cls, path).toBeLessThan(0.01);
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("a /speciale 404 still shows the generic links", async ({ page }) => {
    await page.goto("/speciale/kunstig-hofte/aalborg");
    await expect(page.getByRole("link", { name: "Gå til forsiden" })).toBeVisible();
    await expect(page.getByTestId("notfound-groups").getByRole("link").first()).toBeVisible();
  });
});

test("axe: the 404 with a suggestion", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/aalborg");
  await expect(page.getByTestId("near-miss")).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
});
