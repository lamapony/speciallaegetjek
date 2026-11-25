// Pins funnel pass 24.11.2026 c, TASKS.md T3 and T5: the history marks the quarters Sundhedsdatastyrelsen names as wrong
// for one region after a new patient record system (EPJ), and quotes the publisher's sentence under that table. Before,
// Region Syddanmark's 2022 and Region Nordjylland's 2.-4. kvartal 2022 read like any other year.
import { expect, test } from "@playwright/test";
import { REGIONS, groups, manifest } from "./helpers";

type Note = { region: string; quarters: string[]; text: string };
const notes: Note[] = manifest.sources[0].registrationNotes;
const text = (html: string) => html.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

test("the committed data holds the publisher's two EPJ notes", () => {
  expect(notes.map((n) => [n.region, n.quarters])).toEqual([
    ["nordjylland", ["2K22", "3K22", "4K22"]],
    ["syddanmark", ["4K21", "1K22", "2K22", "3K22", "4K22"]],
  ]);
});

test("every region page flags exactly the named quarters' region cells and quotes the sentence once; treatment pages flag nothing", async ({ request }) => {
  for (const g of groups) {
    const nat = await (await request.get(`/speciale/${g.slug}`)).text();
    expect(nat, g.slug).not.toContain("registration-");
    for (const r of REGIONS) {
      const url = `/speciale/${g.slug}/${r}`;
      const html = await (await request.get(url)).text();
      const note = notes.find((n) => n.region === r);
      const flaggedRows = [...html.matchAll(/data-record-id="([^"]+)">((?:(?!<\/tr>)[\s\S])*registration-flag)/g)].map((m) => m[1].split("|")[2]);
      // A quarter whose row has no figure in either column is cut from the table, so only quarters with a row count.
      const shown = new Set([...html.matchAll(/data-testid="history-row(?:-older)?" data-record-id="[^"|]+\|[^"|]+\|([1-4]K\d{2})"/g)].map((m) => m[1]));
      expect(flaggedRows, url).toEqual((note?.quarters ?? []).filter((q) => shown.has(q)).reverse());
      const quoted = [...html.matchAll(/data-testid="registration-note"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]));
      expect(quoted, url).toEqual(note && flaggedRows.length ? [`Påvirket af fejl: Sundhedsdatastyrelsen skriver: »${note.text}«`] : []);
    }
  }
});

test("Region Syddanmark, new hip, at 375: opening 'Ældre kvartaler' shows the flags and the sentence without sideways scroll", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  await expect(page.getByTestId("registration-flag").first()).toBeHidden();
  await page.getByTestId("history-older").locator("summary").click();
  await expect(page.getByTestId("registration-flag")).toHaveCount(5);
  await expect(page.getByTestId("registration-flag").first()).toBeVisible();
  await expect(page.getByTestId("registration-note")).toContainText("Region Syddanmarks tal for 4. kvartal 2021 og hele 2022");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
});

test("/metode says it once and quotes both notes", async ({ page }) => {
  await page.goto("/metode");
  const box = page.getByTestId("registration-notes");
  await expect(box).toContainText("»Påvirket af fejl«");
  await expect(box).toContainText("Landstallene for de kvartaler er ikke markeret");
  for (const n of notes) await expect(box).toContainText(n.text);
});
