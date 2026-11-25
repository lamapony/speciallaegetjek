// Pins funnel pass 24.11.2026 r: every result page's note and home's "Hvad betyder tallet?" say the figure counts
// planned, non-acute, publicly paid courses and leaves out waits over two years, as /metode does. The first three
// checks fail on the base build (orch/sl-funnel-20261124q: 0 of 60 notes, not on home).
import { expect, test } from "@playwright/test";
import { REGIONS, groups } from "./helpers";

const SCOPE = "Tallet gælder planlagte, ikke akutte forløb, som det offentlige betaler. Forløb med mere end 2 års ventetid er ikke med.";

test("all 60 result pages: the note says which courses are counted, once", async ({ page }) => {
  for (const g of groups) {
    for (const path of [`/speciale/${g.slug}`, ...REGIONS.map((r) => `/speciale/${g.slug}/${r}`)]) {
      await page.goto(path);
      const note = page.getByTestId("result-note");
      await expect(note, path).toContainText(SCOPE);
      expect((await note.innerText()).split("planlagte").length - 1, path).toBe(1);
    }
  }
});

test("home: 'Hvad betyder tallet?' says it, and it stays put when the pickers change", async ({ page }) => {
  await page.goto("/");
  const scope = page.getByTestId("counted");
  await expect(scope).toHaveText(SCOPE);
  await page.getByLabel("Din region", { exact: true }).selectOption("syddanmark");
  await page.getByLabel("Behandling", { exact: true }).selectOption("kunstig-hofte");
  await expect(scope).toHaveText(SCOPE);
});

test("the static HTML carries it, so it is there without JavaScript", async ({ request }) => {
  const home = await (await request.get("/")).text();
  const region = await (await request.get("/speciale/kunstig-hofte/syddanmark")).text();
  for (const html of [home, region]) {
    expect(html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ")).toContain(SCOPE);
  }
});

test("the note still fits a 320 px phone without sideways scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ["/", "/speciale/kunstig-hofte/syddanmark", "/speciale/boerne-og-ungdomspsykiatri"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), path).toBe(true);
  }
});
