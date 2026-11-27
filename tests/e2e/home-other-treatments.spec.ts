import { expect, test } from "@playwright/test";
import { REGIONS, byId, daDays, groups, waits } from "./helpers";

// Funnel pass 23.11.2026 h (TASKS.md T6 from home): with a region chosen, home showed one treatment's figure, and
// comparing treatments where you live took one select change per figure. One link in the answer lands on the region
// page's list, which holds every other treatment's figure for the same region and quarter (funnel pass 22.11.2026 k).
// Since funnel pass 27.11.2026 b the link sits in the answer before the list (home-answer-links.spec.ts).

const regionName = (slug: string) => byId.get(`somatik|${slug}|${waits.latestQuarter}`)!.regionName;

// Funnel pass 25.11.2026 l: since 25.11 j the treatment page's list carries the country's figures, so "Hele landet"
// links to it too (was no link). The national cases are pinned in national-other-treatments.spec.ts.

test("with a region the link names it, points at the region page's list, and follows both pickers", async ({ page }) => {
  await page.goto("/#behandling=kunstig-hofte&region=hele-landet");
  await expect(page.getByLabel("Din region")).toBeEnabled();
  for (const r of REGIONS) {
    await page.getByLabel("Din region").selectOption(r);
    const link = page.getByTestId("home-other-treatments");
    await expect(link).toHaveAccessibleName(`Andre behandlinger i ${regionName(r)}`);
    await expect(link).toHaveAttribute("href", `/speciale/kunstig-hofte/${r}#andre-behandlinger`);
  }
  for (const g of groups) {
    await page.getByLabel("Behandling", { exact: true }).selectOption(g.slug);
    await expect(page.getByTestId("home-other-treatments")).toHaveAttribute("href", `/speciale/${g.slug}/syddanmark#andre-behandlinger`);
  }
  await page.getByLabel("Din region").selectOption("hele-landet");
  await expect(page.getByTestId("home-other-treatments")).toHaveAttribute("href", "/speciale/menisk#andre-behandlinger");
});

test("the link sits in the answer block after the history link and before the share button, with a 44 px target", async ({ page }) => {
  await page.goto("/#behandling=kunstig-hofte&region=syddanmark");
  const block = page.getByTestId("result");
  const link = block.getByTestId("home-other-treatments");
  await expect(link).toHaveCount(1);
  const box = (await link.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  const history = (await block.getByRole("link", { name: "Udvikling over tid i Region Syddanmark" }).boundingBox())!;
  const share = (await block.getByRole("button", { name: "Send tallene til en anden" }).boundingBox())!;
  expect(box.y).toBeGreaterThan(history.y);
  expect(share.y).toBeGreaterThan(box.y);
});

test("one tap lands on the list in view, with every other treatment's committed figure for the region", async ({ page }) => {
  for (const [w, h] of [[375, 812], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/#behandling=kunstig-hofte&region=sjaelland");
    await page.getByTestId("home-other-treatments").click();
    await expect(page).toHaveURL(/\/speciale\/kunstig-hofte\/sjaelland#andre-behandlinger$/);
    const list = page.getByTestId("other-treatments");
    await expect(page.getByRole("heading", { level: 2, name: "Andre behandlinger i Region Sjælland" })).toBeInViewport();
    const others = groups.filter((g) => g.slug !== "kunstig-hofte");
    await expect(list.getByRole("listitem")).toHaveCount(others.length);
    for (const g of others) {
      const rec = byId.get(`${g.slug}|sjaelland|${waits.latestQuarter}`)!;
      const item = list.getByRole("listitem").filter({ has: page.getByRole("link", { name: g.label, exact: true }) });
      await expect(item.getByTestId("other-treatment-figure"), `${g.slug} ${w}`).toHaveText(rec.waitDays === null ? "Ikke offentliggjort" : daDays(rec.waitDays));
    }
  }
});
