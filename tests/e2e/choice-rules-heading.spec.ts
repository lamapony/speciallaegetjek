// Pins the funnel pass of 25.11.2026 (d): from 64rem, treatment and region pages print the hospital-choice rules and the
// patient guidance in the reading column under the result note (the side column's next step leaves them out, T6). They
// had no heading there: the two paragraphs that say what a referred reader may do followed "Hvilken region hører min
// kommune til?" as more of the note, and in the heading outline they sat under "Alle regioner, kortest først". They now
// open with their own section heading. Below 64rem nothing changes: the next step "Hvis du selv vil vælge sygehus" holds
// them, and the new section is hidden.
import { expect, test } from "@playwright/test";
import { REGIONS, groups } from "./helpers";

const HEADING = "Frit og udvidet frit sygehusvalg";
const PAGES = groups.flatMap((g) => [`/speciale/${g.slug}`, ...REGIONS.map((r) => `/speciale/${g.slug}/${r}`)]);

test(`all ${PAGES.length} result pages: the reading column's rules open with their heading, in the static HTML`, async ({ request }) => {
  for (const path of PAGES) {
    const html = (await (await request.get(path)).text()).replace(/<!-- -->/g, "");
    const section = html.indexOf('data-testid="choice-rules"');
    const heading = html.indexOf(`>${HEADING}</h2>`);
    const free = html.indexOf('data-testid="free-choice"', section);
    const extended = html.indexOf('data-testid="extended-choice"', section);
    const guidance = html.indexOf('data-testid="patient-guidance"', section);
    const history = html.indexOf('id="udvikling"');
    expect(html.split('data-testid="choice-rules"').length - 1, path).toBe(1);
    expect(html.split(`>${HEADING}</h2>`).length - 1, path).toBe(1);
    expect(section, path).toBeGreaterThan(html.indexOf('data-testid="region-help"'));
    expect(heading, path).toBeGreaterThan(section);
    expect(free, path).toBeGreaterThan(heading);
    expect(extended, path).toBeGreaterThan(free);
    expect(guidance, path).toBeGreaterThan(extended);
    expect(history, path).toBeGreaterThan(guidance);
  }
});

const SAMPLE = ["/speciale/kunstig-hofte/syddanmark", "/speciale/boerne-og-ungdomspsykiatri/midtjylland", "/speciale/kunstig-hofte", "/speciale/somatik/hovedstaden"];

for (const width of [1024, 1440]) {
  test(`at ${width} px the rules sit under their own heading, after the note and before the history; one heading of each name`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of SAMPLE) {
      await page.goto(path);
      const heading = page.getByRole("heading", { name: HEADING, exact: true });
      await expect(heading, path).toBeVisible();
      const section = page.getByTestId("choice-rules");
      await expect(section.getByTestId("free-choice"), path).toBeVisible();
      await expect(section.getByTestId("extended-choice"), path).toBeVisible();
      await expect(section.getByTestId("patient-guidance"), path).toBeVisible();
      const names = (await page.getByRole("heading").allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
      expect(new Set(names).size, path).toBe(names.length);
      const list = names.indexOf("Alle regioner, kortest først");
      const rules = names.indexOf(HEADING);
      const history = names.findIndex((n) => n.startsWith("Udvikling"));
      expect(rules, path).toBeGreaterThan(list);
      expect(history, path).toBeGreaterThan(rules);
      // The side column keeps its next step with the two links, on the first screen.
      const rail = page.getByRole("heading", { name: "Hvis du selv vil vælge sygehus" });
      await expect(rail, path).toBeVisible();
      expect((await rail.boundingBox())!.y, path).toBeLessThan(900);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
    }
  });
}

for (const width of [375, 768]) {
  test(`at ${width} px the section is hidden and the next step holds the rules, as before`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of SAMPLE) {
      await page.goto(path);
      await expect(page.getByTestId("choice-rules"), path).toBeHidden();
      await expect(page.getByRole("heading", { name: HEADING, exact: true }), path).toHaveCount(0);
      const next = page.locator("section#rettigheder, section[aria-labelledby='rettigheder']");
      await expect(next.getByTestId("free-choice"), path).toBeVisible();
      await expect(next.getByTestId("extended-choice"), path).toBeVisible();
    }
  });
}
