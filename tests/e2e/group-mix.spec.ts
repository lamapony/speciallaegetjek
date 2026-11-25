// Pins funnel pass 24.11.2026 t (TASKS.md T8): the five mixed groups' 30 treatment and region pages say in the result
// note that the figure is a mean over many kinds of courses, not the wait for the reader's own treatment; the somatic
// mixes link the five groups with their own figures, keeping the region. On the base build (orch/sl-funnel-20261124s)
// no result page said so: the first two checks fail there.
import { expect, test } from "@playwright/test";

const MIXED = ["somatik", "psykiatri-voksne", "boerne-og-ungdomspsykiatri", "alle-operationer", "knogler-muskler-led"];
const SINGLE = ["kunstig-hofte", "kunstigt-knae", "brok", "galdesten", "menisk"];
const REGIONS = ["hovedstaden", "midtjylland", "nordjylland", "sjaelland", "syddanmark"];
const MIX = "Tallet er et gennemsnit for mange slags forløb. Det viser niveauet, ikke ventetiden på netop din behandling.";
const text = (html: string) => html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

test("the static HTML of all 60 result pages: the 30 mixed pages say it once in the note, the 30 others never", async ({ request }) => {
  let withMix = 0;
  for (const g of [...MIXED, ...SINGLE]) {
    for (const path of [`/speciale/${g}`, ...REGIONS.map((r) => `/speciale/${g}/${r}`)]) {
      const html = await (await request.get(path)).text();
      const note = html.match(/<div[^>]*data-testid="result-note"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? "";
      const count = text(html).split(MIX).length - 1;
      if (MIXED.includes(g)) {
        expect(count, path).toBe(1);
        expect(text(note), path).toContain(MIX);
        withMix++;
      } else {
        expect(count, path).toBe(0);
      }
    }
  }
  expect(withMix).toBe(30);
});

for (const width of [375, 1440]) {
  test(`at ${width} a region page of a somatic mix links the own-figure groups for its region, without sideways scroll`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/speciale/alle-operationer/syddanmark");
    const mix = page.getByTestId("group-mix");
    await expect(mix).toContainText(MIX);
    await expect(mix.getByRole("link")).toHaveText(["Kunstig hofte", "Kunstigt knæ", "Brokoperation", "Galdestensoperation", "Meniskoperation"]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
    await mix.getByRole("link", { name: "Kunstig hofte" }).click();
    await expect(page).toHaveURL(/\/speciale\/kunstig-hofte\/syddanmark$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ventetid på kunstig hofte i Region Syddanmark");
  });
}

test("psychiatry pages say it is a mix and link no surgical group", async ({ page }) => {
  await page.goto("/speciale/psykiatri-voksne/nordjylland");
  const mix = page.getByTestId("group-mix");
  await expect(mix).toHaveText(MIX);
  await expect(mix.getByRole("link")).toHaveCount(0);
});
