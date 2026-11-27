// Pins the funnel pass of 27.11.2026 (b): home's "Udvikling over tid i ..." and "Andre behandlinger i ..." sat under the
// list with the share button, 802 to 1,139 px under the figure at 375 and 686 to 899 px at 1440, below the first screen
// at every width for all 60 choices, while the result pages print both in the answer panel under the figure. DESIGN.md:
// the answer panel names every place the answer leads to. They now follow "Hvis du selv vil vælge sygehus" in home's
// answer, before the list; "Ventetid på ..., alle regioner" and the share button stay under the list.
import { expect, test } from "@playwright/test";
import { REGIONS, groups } from "./helpers";

const LIST = "Alle regioner, kortest først";

// 60 choices per test: room on a loaded machine.
test.describe.configure({ timeout: 90_000 });

for (const [width, height] of [[768, 1024], [1440, 900]] as const) {
  test(`at ${width} px both links sit in the answer before the list and on the first screen, for all 60 choices`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.getByLabel("Din region")).toBeEnabled();
    const block = page.getByTestId("result");
    for (const g of groups) {
      await page.getByLabel("Behandling", { exact: true }).selectOption(g.slug);
      for (const r of ["hele-landet", ...REGIONS]) {
        await page.getByLabel("Din region").selectOption(r);
        const history = block.getByTestId("home-history").getByRole("link");
        const other = block.getByTestId("home-other-treatments");
        await expect(history, `${g.slug} ${r}`).toHaveCount(1);
        await expect(other, `${g.slug} ${r}`).toHaveCount(1);
        const list = (await block.getByRole("heading", { level: 3, name: LIST }).boundingBox())!;
        const h = (await history.boundingBox())!;
        const o = (await other.boundingBox())!;
        expect(h.y, `${g.slug} ${r}`).toBeLessThan(o.y);
        expect(o.y + o.height, `${g.slug} ${r}`).toBeLessThan(list.y);
        // Page at the top: both whole on the first screen (was 0 of 60 at every width).
        expect(o.y + o.height, `${g.slug} ${r}`).toBeLessThanOrEqual(height);
        expect(h.height).toBeGreaterThanOrEqual(44);
        expect(o.height).toBeGreaterThanOrEqual(44);
      }
    }
  });
}

test("on a phone the order is the next step, history, other treatments, then the list; the links under the list keep the rest", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/#behandling=brok&region=sjaelland");
  await expect(page.getByLabel("Din region")).toBeEnabled();
  const block = page.getByTestId("result");
  const y = async (l: ReturnType<typeof block.getByRole>) => (await l.boundingBox())!.y;
  const rights = await y(block.getByRole("link", { name: "Hvis du selv vil vælge sygehus" }));
  const history = await y(block.getByRole("link", { name: "Udvikling over tid i Region Sjælland" }));
  const other = await y(block.getByRole("link", { name: "Andre behandlinger i Region Sjælland" }));
  const list = await y(block.getByRole("heading", { level: 3, name: LIST }));
  const all = await y(block.getByRole("link", { name: "Ventetid på brokoperation, alle regioner" }));
  const share = await y(block.getByRole("button", { name: "Send tallene til en anden" }));
  expect(rights).toBeLessThan(history);
  expect(history).toBeLessThan(other);
  expect(other).toBeLessThan(list);
  expect(list).toBeLessThan(all);
  expect(all).toBeLessThan(share);
  // A move, not a copy.
  await expect(page.getByRole("link", { name: /^Udvikling over tid i / })).toHaveCount(1);
  await expect(page.getByRole("link", { name: /^Andre behandlinger i / })).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test("the history link still lands on the table and does nothing on paper", async ({ page }) => {
  await page.goto("/#behandling=kunstig-hofte&region=nordjylland");
  await expect(page.getByLabel("Din region")).toBeEnabled();
  const history = page.getByTestId("home-history");
  await expect(history.getByRole("link")).toHaveAttribute("href", "/speciale/kunstig-hofte/nordjylland#udvikling");
  await page.emulateMedia({ media: "print" });
  await expect(history).toBeHidden();
});
