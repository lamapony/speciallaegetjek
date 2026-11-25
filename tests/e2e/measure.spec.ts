// Pins funnel pass 24.11.2026 b: every answer says the wait runs "fra endt udredning til behandling", the result notes
// say the time to the end of the examinations is not in it, and /metode gives the whole definition with the publisher's
// own sentence from the committed data.
import { expect, test } from "@playwright/test";
import { REGIONS, groups, manifest } from "./helpers";

const LINE = /^gennemsnitlig ventetid fra endt udredning til behandling for patienter (i hele landet|bosat i regionen), beregnet ud fra [\d.]+ forløb\.$/;
const NOTE = "Ventetiden regnes fra, at patienten er færdigudredt, til behandlingen begynder, så tiden fra henvisning til endt udredning er ikke med.";

test("all 60 result pages: the figure's sentence and the note say when the clock runs", async ({ page }) => {
  for (const g of groups) {
    for (const path of [`/speciale/${g.slug}`, ...REGIONS.map((r) => `/speciale/${g.slug}/${r}`)]) {
      await page.goto(path);
      await expect(page.getByText(LINE).first(), path).toBeVisible();
      await expect(page.getByTestId("result-note"), path).toContainText(NOTE);
    }
  }
});

test("home: the answer and 'Hvad betyder tallet?' say it, for the country and for a region", async ({ page }) => {
  await page.goto("/");
  const answer = page.getByTestId("my-region");
  await expect(answer).toContainText("gennemsnitlig ventetid fra endt udredning til behandling for patienter i hele landet");
  await page.getByLabel("Din region", { exact: true }).selectOption("nordjylland");
  await expect(answer).toContainText("gennemsnitlig ventetid fra endt udredning til behandling for patienter bosat i Region Nordjylland");
  await expect(page.getByTestId("measure")).toContainText("Tiden fra henvisning til endt udredning er altså ikke med.");
});

test("/metode: the whole definition and Sundhedsdatastyrelsen's own sentence", async ({ page }) => {
  await page.goto("/metode");
  const block = page.getByTestId("measure-definition");
  await expect(block).toContainText("Ventetiden regnes fra, at patienten er færdigudredt på sygehuset, til behandlingen begynder.");
  await expect(block).toContainText("fx på grund af ferie");
  await expect(block).toContainText("730 dages");
  await expect(block).toContainText(`»${manifest.sources[0].definition.measure}«`);
  await expect(block.getByRole("link", { name: "Excel-filen" })).toHaveAttribute("href", manifest.sources[0].fileUrl);
});
