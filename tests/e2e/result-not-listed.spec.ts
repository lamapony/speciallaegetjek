// Pins funnel pass 28.11.2026 (a), TASKS.md T8: on all 60 treatment and region pages, "Mangler din behandling?" sits
// directly under "Andre behandlinger" as a closed native disclosure (same explanation, closest-group links and Mit
// Sygehusvalg link as home's NotListedBox). Before, 0 of 60 result pages carried it, so a reader landing from search
// on a treatment or region page whose treatment is not among the ten groups hit a dead end after scanning the 9 other
// treatments. Keeps the page's region on all 50 region pages, never self-links the current page, pushes 0 rows off the
// 1440 × 900 first screen, works without JS, hides on paper when closed and prints when opened.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { REGIONS, groups } from "./helpers";

const CLOSEST = ["knogler-muskler-led", "alle-operationer", "somatik"] as const;
const PAGES = groups.flatMap((g) => [`/speciale/${g.slug}`, ...REGIONS.map((r) => `/speciale/${g.slug}/${r}`)]);
const CLASSIFICATION = "https://cdn.sundhedsdatastyrelsen.dk/sundhedsdatastyrelsen/media/15851/Bogudgave%20Klassifikaiton%20operation.pdf";

test(`all ${PAGES.length} result pages: one closed 'Mangler din behandling?' disclosure after 'Andre behandlinger', keeping region and avoiding self-links`, async ({ request }) => {
  for (const g of groups) {
    for (const region of [undefined, ...REGIONS] as const) {
      const path = region ? `/speciale/${g.slug}/${region}` : `/speciale/${g.slug}`;
      const html = (await (await request.get(path)).text()).replace(/<!-- -->/g, "");
      expect(html.split('data-testid="not-listed-help"').length - 1, path).toBe(1);
      const others = html.indexOf('data-testid="other-treatments"');
      const helpStart = html.indexOf('data-testid="not-listed-help"');
      const regionsHeading = html.indexOf(">Regioner</h2>");
      expect(helpStart, path).toBeGreaterThan(others);
      expect(helpStart, path).toBeLessThan(regionsHeading);

      const block = html.match(/<details[^>]*data-testid="not-listed-help"[^>]*>([\s\S]*?)<\/details>/)!;
      expect(block[0], path).not.toMatch(/<details[^>]*\sopen\b/);
      expect(block[1], path).toContain(">Mangler din behandling?</summary>");
      expect(block[1], path).toContain(CLASSIFICATION);
      expect(block[1], path).toContain('href="https://www.esundhed.dk/Emner/Patienter-og-sygehuse/MitSygehusvalg"');

      const hrefs = [...block[1].matchAll(/href="(\/speciale\/[^"]+)"/g)].map((m) => m[1]);
      const suffix = region ? `/${region}` : "";
      const expected = CLOSEST.filter((slug) => slug !== g.slug).map((slug) => `/speciale/${slug}${suffix}`);
      expect(hrefs, path).toEqual(expected);
      if ((CLOSEST as readonly string[]).includes(g.slug)) {
        expect(block[1], path).toContain('aria-current="page"');
      } else {
        expect(block[1], path).not.toContain('aria-current="page"');
      }
    }
  }
});

for (const [width, height] of [
  [375, 812],
  [768, 1024],
  [1440, 900],
] as const) {
  test(`at ${width} px: closed by default, 44 px target, opening moves nothing above it and keeps the region`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/speciale/kunstig-hofte/syddanmark");
    const help = page.getByTestId("not-listed-help");
    const summary = help.locator("summary");
    await expect(help).not.toHaveAttribute("open", "");
    await expect(summary).toHaveText("Mangler din behandling?");
    const box = (await summary.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);

    // Measure the answer and "Andre behandlinger" in document coordinates before opening.
    const docRect = (sel: string) =>
      page.locator(sel).evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { top: Math.round(r.top + window.scrollY), height: Math.round(r.height) };
      });
    const beforeAnswer = await docRect('[data-testid="my-region"]');
    const beforeOthers = await docRect('[data-testid="other-treatments"]');

    await summary.click();
    await expect(help).toHaveAttribute("open", "");
    await expect(help.getByTestId("not-listed-closest")).toContainText(
      "Skal du opereres i knogler, muskler eller led, for eksempel i ryg, skulder, hånd, hofte, knæ eller fod",
    );
    await expect(help.getByRole("link", { name: "Operationer på knogler, muskler og led" })).toHaveAttribute(
      "href",
      "/speciale/knogler-muskler-led/syddanmark",
    );
    await expect(help.getByRole("link", { name: "Alle operationer" })).toHaveAttribute("href", "/speciale/alle-operationer/syddanmark");
    await expect(help.getByRole("link", { name: "Alle behandlinger på sygehus (somatik)" })).toHaveAttribute("href", "/speciale/somatik/syddanmark");
    const msv = help.getByRole("link", { name: /Mit Sygehusvalg$/ });
    await expect(msv).toHaveAttribute("href", "https://www.esundhed.dk/Emner/Patienter-og-sygehuse/MitSygehusvalg");
    expect((await msv.boundingBox())!.height).toBeGreaterThanOrEqual(44);

    // Nothing above the disclosure moved.
    const afterAnswer = await docRect('[data-testid="my-region"]');
    const afterOthers = await docRect('[data-testid="other-treatments"]');
    expect(afterAnswer).toEqual(beforeAnswer);
    expect(afterOthers).toEqual(beforeOthers);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

    // Following the closest group keeps the region.
    await help.getByRole("link", { name: "Operationer på knogler, muskler og led" }).click();
    await expect(page).toHaveURL(/\/speciale\/knogler-muskler-led\/syddanmark$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ventetid på operationer på knogler, muskler og led i Region Syddanmark");
    // On that page, the group itself is no longer a link.
    await page.getByTestId("not-listed-help").locator("summary").click();
    await expect(page.getByTestId("not-listed-help").getByRole("link", { name: "Operationer på knogler, muskler og led" })).toHaveCount(0);
    await expect(page.getByTestId("not-listed-help").locator('[aria-current="page"]')).toHaveText("Operationer på knogler, muskler og led");
  });
}

test("on paper: hidden when closed, prints when opened", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByTestId("not-listed-help")).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  await page.getByTestId("not-listed-help").locator("summary").click();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByTestId("not-listed-help")).toBeVisible();
  await expect(page.getByTestId("not-listed-help")).toContainText("grå stær");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("native disclosure opens and links to the closest group with the region kept", async ({ page }) => {
    await page.goto("/speciale/galdesten/nordjylland");
    const help = page.getByTestId("not-listed-help");
    await help.locator("summary").click();
    await expect(help).toHaveAttribute("open", "");
    await expect(help.getByRole("link", { name: "Alle operationer" })).toHaveAttribute("href", "/speciale/alle-operationer/nordjylland");
  });
});

test("axe: 0 violations with the disclosure opened on treatment and region pages", async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/speciale/kunstig-hofte/syddanmark", "/speciale/alle-operationer/syddanmark", "/speciale/brok"]) {
      await page.goto(path);
      await page.getByTestId("not-listed-help").locator("summary").click();
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`), `${path} ${width}`).toEqual([]);
    }
  }
});
