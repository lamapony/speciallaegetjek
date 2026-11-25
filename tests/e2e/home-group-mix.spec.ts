// Pins funnel pass 25.11.2026 k (TASKS.md T1, T8): home's answer says a mixed group's figure is a mean over many kinds
// of courses, as the result pages' note does since 24.11.2026 t. Home's default answer is the somatic mix, and before
// this pass home said it only in "Hvis din behandling ikke står på listen", far below the answer. On the base build
// (orch/sl-funnel-20261125j) no home choice renders `home-group-mix`, so every check here would fail there.
import { expect, test } from "@playwright/test";
import { REGIONS } from "./helpers";

const MIXED = ["somatik", "psykiatri-voksne", "boerne-og-ungdomspsykiatri", "alle-operationer", "knogler-muskler-led"];
const SINGLE = ["kunstig-hofte", "kunstigt-knae", "brok", "galdesten", "menisk"];
const OWN = ["Kunstig hofte", "Kunstigt knæ", "Brokoperation", "Galdestensoperation", "Meniskoperation"];
const MIX = "Tallet er et gennemsnit for mange slags forløb. Det viser niveauet, ikke ventetiden på netop din behandling.";

test("all 60 home choices: the 30 mixed ones say it inside the answer, once, with region-keeping links; the 30 others never", async ({ page }) => {
  await page.goto("/");
  const result = page.getByTestId("result");
  let withMix = 0;
  for (const g of [...MIXED, ...SINGLE]) {
    for (const r of ["hele-landet", ...REGIONS]) {
      await page.evaluate((h) => (window.location.hash = h), `#behandling=${g}&region=${r}`);
      await expect(page.getByTestId("my-region")).toHaveAttribute("data-record-id", new RegExp(`^${g}\\|${r}\\|`));
      const mix = result.getByTestId("home-group-mix");
      if (!MIXED.includes(g)) {
        await expect(mix, `${g} ${r}`).toHaveCount(0);
        continue;
      }
      await expect(mix, `${g} ${r}`).toContainText(MIX);
      const links = mix.getByRole("link");
      if (g.startsWith("psykiatri") || g.startsWith("boerne")) {
        await expect(links).toHaveCount(0);
      } else {
        await expect(links).toHaveText(OWN);
        const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")));
        expect(hrefs).toEqual(["kunstig-hofte", "kunstigt-knae", "brok", "galdesten", "menisk"].map((s) => (r === "hele-landet" ? `/speciale/${s}` : `/speciale/${s}/${r}`)));
      }
      withMix++;
    }
  }
  expect(withMix).toBe(30);
  // Said once on the page's answer, not repeated elsewhere in those words.
  await page.evaluate(() => (window.location.hash = "#behandling=somatik&region=hele-landet"));
  await expect(page.getByTestId("home-group-mix")).toBeVisible();
  const body = (await page.locator("body").innerText()).replace(/\s+/g, " ");
  expect(body.split(MIX).length - 1).toBe(1);
});

for (const width of [375, 768, 1440]) {
  test(`at ${width} the default answer carries the mix line above the list, without sideways scroll, and the select does not move`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const mix = page.getByTestId("home-group-mix");
    await expect(mix).toContainText(MIX);
    const mixBox = (await mix.boundingBox())!;
    const yearAgo = (await page.getByTestId("year-ago").boundingBox())!;
    const listHeading = (await page.getByRole("heading", { name: "Alle regioner, kortest først" }).boundingBox())!;
    expect(mixBox.y).toBeGreaterThan(yearAgo.y);
    expect(mixBox.y + mixBox.height).toBeLessThan(listHeading.y);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
    const region = page.getByLabel("Din region", { exact: true });
    const before = (await region.boundingBox())!.y;
    await page.getByLabel("Behandling", { exact: true }).selectOption("kunstig-hofte");
    await expect(mix).toHaveCount(0);
    expect((await region.boundingBox())!.y).toBe(before);
  });
}

test("an own-figure link from home's answer opens that treatment for the chosen region", async ({ page }) => {
  await page.goto("/#behandling=alle-operationer&region=syddanmark");
  await page.getByTestId("home-group-mix").getByRole("link", { name: "Kunstig hofte" }).click();
  await expect(page).toHaveURL(/\/speciale\/kunstig-hofte\/syddanmark$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ventetid på kunstig hofte i Region Syddanmark");
});
