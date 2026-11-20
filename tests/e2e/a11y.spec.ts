import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function axe(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
  const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} × ${v.nodes[0]?.target.join(" ")}`);
  expect(summary, summary.join("\n")).toEqual([]);
}

for (const p of ["/", "/#behandling=boerne-og-ungdomspsykiatri&region=sjaelland", "/speciale/kunstig-hofte", "/speciale/kunstig-hofte/syddanmark", "/metode", "/findes-ikke"]) {
  test(`axe: ${p}`, async ({ page }) => {
    await page.goto(p);
    await axe(page);
  });
}

for (const width of [320, 375]) {
  test(`no horizontal scroll at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    for (const p of ["/", "/speciale/boerne-og-ungdomspsykiatri", "/speciale/knogler-muskler-led/sjaelland", "/metode"]) {
      await page.goto(p);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), p).toBeLessThanOrEqual(width);
    }
  });
}

test("tap targets are at least 44 px (inline links in running text excepted, WCAG 2.5.8)", async ({ page }) => {
  for (const p of ["/", "/speciale/kunstig-hofte", "/speciale/kunstig-hofte/syddanmark"]) {
    await page.goto(p);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll("a, button, select")]
        .filter((el) => getComputedStyle(el).display !== "inline" && (el as HTMLElement).offsetParent !== null)
        .map((el) => ({ el: el.textContent?.trim().slice(0, 40), h: el.getBoundingClientRect().height }))
        .filter((x) => x.h < 44 && x.h > 2), // h <= 2: the visually hidden skip link, which is full size when focused
    );
    expect(small, p).toEqual([]);
  }
});
