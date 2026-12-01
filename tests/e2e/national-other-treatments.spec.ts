import { expect, test } from "@playwright/test";
import { byId, daDays, groups, waits } from "./helpers";

// Funnel pass 25.11.2026 l (TASKS.md T6 without a region): since 25.11 j a treatment page's "Andre behandlinger" carries
// the country's figure for every other treatment, but nothing pointed at it. Home's default answer ("Hele landet") had no
// "Andre behandlinger" link, and on a phone the list sat 3,800 to 4,030 px down a treatment page with no jump, while a
// region page has had one since v2 r2. Home with "Hele landet" and every treatment page now link "Andre behandlinger i
// hele landet" to it.

const LABEL = "Andre behandlinger i hele landet";

test("home with Hele landet links the treatment page's list, for every treatment, between the history link and share", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByLabel("Din region")).toBeEnabled();
  const block = page.getByTestId("result");
  for (const g of groups) {
    await page.getByLabel("Behandling", { exact: true }).selectOption(g.slug);
    const link = block.getByTestId("home-other-treatments");
    await expect(link, g.slug).toHaveAccessibleName(LABEL);
    await expect(link, g.slug).toHaveAttribute("href", `/speciale/${g.slug}#andre-behandlinger`);
  }
  const link = block.getByTestId("home-other-treatments");
  const box = (await link.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  const history = (await block.getByRole("link", { name: "Udvikling over tid i hele landet" }).boundingBox())!;
  const share = (await block.getByRole("button", { name: "Send tallene til en anden" }).boundingBox())!;
  expect(box.y).toBeGreaterThan(history.y);
  expect(share.y).toBeGreaterThan(box.y);
});

test("home's link lands on the list in view, with every other treatment's national figure from the data", async ({ page }) => {
  for (const [w, h] of [[375, 812], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/#behandling=galdesten&region=hele-landet");
    await page.getByTestId("home-other-treatments").click();
    await expect(page).toHaveURL(/\/speciale\/galdesten#andre-behandlinger$/);
    await expect(page.getByRole("heading", { level: 2, name: "Andre behandlinger", exact: true })).toBeInViewport();
    const list = page.getByTestId("other-treatments");
    const others = groups.filter((g) => g.slug !== "galdesten");
    await expect(list.getByRole("listitem")).toHaveCount(others.length);
    for (const g of others) {
      const rec = byId.get(`${g.slug}|hele-landet|${waits.latestQuarter}`)!;
      const item = list.getByRole("listitem").filter({ has: page.getByRole("link", { name: g.label, exact: true }) });
      await expect(item.getByTestId("other-treatment-figure"), `${g.slug} ${w}`).toHaveText(rec.waitDays === null ? "Ikke offentliggjort" : daDays(rec.waitDays));
    }
  }
});

test("a treatment page on a phone or tablet jumps to the list from the answer panel, under the next step's jump", async ({ page }) => {
  for (const w of [375, 768]) {
    await page.setViewportSize({ width: w, height: w === 375 ? 812 : 1024 });
    for (const g of groups) {
      await page.goto(`/speciale/${g.slug}`);
      const jump = page.getByTestId("other-treatments-jump");
      await expect(jump, `${g.slug} ${w}`).toHaveAccessibleName(LABEL);
      await expect(jump).toHaveAttribute("href", "#andre-behandlinger");
      const box = (await jump.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      // Funnel pass 26.11.2026 b: in the answer panel right under "Hvis du selv vil vælge sygehus", before the list.
      const panel = (await page.getByTestId("result").boundingBox())!;
      const rightsJump = (await page.getByTestId("rights-jump").boundingBox())!;
      const list = (await page.getByRole("heading", { name: "Alle regioner, kortest først" }).boundingBox())!;
      const note = (await page.getByTestId("result-note").boundingBox())!;
      expect(box.y, g.slug).toBeGreaterThan(panel.y);
      expect(box.y, g.slug).toBeGreaterThanOrEqual(rightsJump.y + rightsJump.height - 1);
      expect(box.y + box.height, g.slug).toBeLessThan(list.y);
      expect(box.y, g.slug).toBeLessThan(note.y);
    }
    await page.goto("/speciale/kunstig-hofte");
    await page.getByTestId("other-treatments-jump").click();
    await expect(page).toHaveURL(/\/speciale\/kunstig-hofte#andre-behandlinger$/);
    await expect(page.getByRole("heading", { level: 2, name: "Andre behandlinger", exact: true })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(w);
  }
});

test("from 64rem the list is beside the result, so the jump is not shown; on paper it is left out", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/speciale/kunstig-hofte");
  await expect(page.getByTestId("other-treatments-jump")).toBeHidden();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(page.getByTestId("other-treatments-jump")).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByTestId("other-treatments-jump")).toBeHidden();
});

test("region pages keep their own jump and home with a region keeps its own link", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  await expect(page.getByTestId("other-treatments-jump")).toHaveAccessibleName("Andre behandlinger i Region Syddanmark");
  await page.goto("/#behandling=kunstig-hofte&region=syddanmark");
  await expect(page.getByTestId("home-other-treatments")).toHaveAttribute("href", "/speciale/kunstig-hofte/syddanmark#andre-behandlinger");
});
