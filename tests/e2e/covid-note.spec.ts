// Pins funnel pass 24.11.2026 d, TASKS.md T3, T5 and T7: every history whose older quarters reach back into 2020 quotes
// the publisher's caveat that the wait "i flere af kvartalerne kan være påvirket af sygehusenes prioritering af
// COVID-19", once, inside "Ældre kvartaler"; `/metode` says it too. Before, no page and not `/metode` said it.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { REGIONS, groups, manifest } from "./helpers";

const note: string = manifest.sources[0].covidNote;
const text = (html: string) => html.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

test("the committed data holds the publisher's COVID-19 sentence", () => {
  expect(note).toBe("Der gøres desuden opmærksom på, ventetiden i flere af kvartalerne kan være påvirket af sygehusenes prioritering af COVID-19.");
});

test("every treatment and region page with 'Ældre kvartaler' quotes it once inside the disclosure; pages without older quarters do not", async ({ request }) => {
  let withNote = 0;
  for (const g of groups) {
    for (const url of [`/speciale/${g.slug}`, ...REGIONS.map((r) => `/speciale/${g.slug}/${r}`)]) {
      const html = await (await request.get(url)).text();
      const quoted = [...html.matchAll(/data-testid="covid-note"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]));
      const details = html.includes('data-testid="history-older"') ? html.slice(html.indexOf('data-testid="history-older"'), html.indexOf("</details>", html.indexOf('data-testid="history-older"'))) : "";
      if (details) {
        expect(quoted, url).toEqual([`Covid-19: Sundhedsdatastyrelsen skriver: »${note}«`]);
        expect(details, url).toContain('data-testid="covid-note"');
        withNote++;
      } else {
        expect(quoted, url).toEqual([]);
      }
    }
  }
  // Nine groups reach back to 1. kvartal 2020 (treatment page and five region pages each); børne- og ungdomspsykiatri starts in 2024.
  expect(withNote).toBe(54);
});

test("at 375 the note is hidden until 'Ældre kvartaler' opens, then readable without sideways scroll and axe-clean", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  await expect(page.getByTestId("covid-note")).toBeHidden();
  await page.getByTestId("history-older").locator("summary").click();
  await expect(page.getByTestId("covid-note")).toBeVisible();
  await expect(page.getByTestId("covid-note")).toContainText("prioritering af COVID-19");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
  const results = await new AxeBuilder({ page }).include('[data-testid="history-older"]').analyze();
  expect(results.violations).toEqual([]);
});

test("/metode says the publisher names no quarters and quotes the sentence", async ({ page }) => {
  await page.goto("/metode");
  const box = page.getByTestId("covid-note-metode");
  await expect(box).toContainText("vi markerer ingen enkelte tal");
  await expect(box).toContainText(note);
});
