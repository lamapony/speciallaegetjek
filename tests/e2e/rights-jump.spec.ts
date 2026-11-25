// Pins the funnel pass of 25.11.2026 (f): below 64rem the next step "Hvis du selv vil vælge sygehus" sat after the
// list, the source line, the note and the municipality list, 1,690 to 1,900 px under the figure on a phone, and nothing on
// the first screen said it was there (T2). One link under "Udvikling over tid" now jumps to it, in the heading's own
// words. From 64rem the next step opens the side column on the first screen, so the link is hidden there.
import { expect, test } from "@playwright/test";
import { REGIONS, groups } from "./helpers";

const LABEL = "Hvis du selv vil vælge sygehus";
const PAGES = groups.flatMap((g) => [`/speciale/${g.slug}`, ...REGIONS.map((r) => `/speciale/${g.slug}/${r}`)]);

test(`all ${PAGES.length} result pages: one jump to the next step, inside the answer block after the history jump, in the static HTML`, async ({ request }) => {
  for (const path of PAGES) {
    const html = (await (await request.get(path)).text()).replace(/<!-- -->/g, "");
    expect(html.split('data-testid="rights-jump"').length - 1, path).toBe(1);
    const jump = html.indexOf('data-testid="rights-jump"');
    expect(html.slice(html.lastIndexOf("<a", jump), jump), path).toContain('href="#rettigheder"');
    expect(html.slice(jump, html.indexOf("</a>", jump))).toContain(`>${LABEL}`);
    expect(jump, path).toBeGreaterThan(html.indexOf('data-testid="history-jump"'));
    expect(jump, path).toBeLessThan(html.indexOf(">Alle regioner, kortest først</h3>"));
    // The target exists once, and it is the reading column's next step.
    expect(html.split('id="rettigheder"').length - 1, path).toBe(1);
    expect(html.indexOf(`id="rettigheder" class="text-xl font-bold">${LABEL}</h2>`), path).toBeGreaterThan(jump);
  }
});

const SAMPLE = ["/speciale/kunstig-hofte/syddanmark", "/speciale/somatik/syddanmark", "/speciale/boerne-og-ungdomspsykiatri/nordjylland", "/speciale/kunstig-hofte"];

for (const [width, height] of [[375, 812], [768, 1024]] as const) {
  test(`at ${width} px the jump is on the first screen and lands on the next step`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const path of SAMPLE) {
      await page.goto(path);
      const jump = page.getByTestId("rights-jump");
      await expect(jump, path).toBeVisible();
      const box = (await jump.boundingBox())!;
      const history = (await page.getByTestId("history-jump").boundingBox())!;
      // It starts on the first screen, straight under the history jump (fully inside 375 × 812 on 55 of 60 pages; the
      // five somatik region pages, whose H1 and gloss run longer, end 21 px below it).
      expect(box.y, path).toBeLessThan(height);
      expect(box.y - (history.y + history.height), path).toBeLessThanOrEqual(8);
      expect(box.height, path).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
      await jump.click();
      await expect(page).toHaveURL(/#rettigheder$/);
      const heading = page.locator("#rettigheder");
      await expect(heading, path).toBeInViewport();
      expect((await heading.boundingBox())!.y, path).toBeLessThan(120);
    }
  });
}

test("at 1440 px the jump is hidden and the side column's next step is on the first screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of SAMPLE) {
    await page.goto(path);
    await expect(page.getByTestId("rights-jump"), path).toBeHidden();
    const rail = page.locator("#rettigheder-rail");
    await expect(rail, path).toBeVisible();
    expect((await rail.boundingBox())!.y, path).toBeLessThan(900);
  }
});

test("on paper the jump is left out", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ media: "print" });
  await page.goto(SAMPLE[0]);
  await expect(page.getByTestId("rights-jump")).toBeHidden();
});
