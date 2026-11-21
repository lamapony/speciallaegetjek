// Pins the round 2 redesign changes (docs/redesign/ROUNDS.md, INVENTORY.md "Round checks").
import { expect, test } from "@playwright/test";

test("region page: all regions before the history; each figure block closes with one source line (v2 r1)", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/nordjylland");
  const block = page.getByTestId("region-latest");
  await expect(block.getByTestId("source")).toHaveCount(1);
  await expect(page.getByTestId("region-history").getByTestId("source")).toHaveCount(1);
  const listTop = (await block.getByTestId("result").boundingBox())!.y;
  const historyTop = (await page.getByTestId("history").boundingBox())!.y;
  expect(listTop).toBeLessThan(historyTop);
  // A static page does not know where the reader lives: the marked row is the chosen region, not "din region".
  const marked = page.locator('[data-testid="wait-row"][data-record-id^="kunstig-hofte|nordjylland"]');
  await expect(marked).toContainText("valgt region");
  await expect(marked).not.toContainText("din region");
});

test("home with a region: the national comparison sits with the answer", async ({ page }) => {
  await page.goto("/#behandling=kunstig-hofte&region=nordjylland");
  const answer = page.getByTestId("my-region");
  await expect(answer).toContainText("bosat i Region Nordjylland");
  const nationalLines = page.getByTestId("national-row");
  await expect(nationalLines.first()).toContainText("Hele landet:");
  await expect(nationalLines.last()).toHaveText("Stregen på hver linje er hele landet.");
});

test("list rows: the source link is muted ink, region names are the only spruce links, both 44 px tall", async ({ page }) => {
  await page.goto("/speciale/brok");
  const row = page.getByTestId("wait-row").first();
  const colour = (sel: string) => row.locator(sel).first().evaluate((el) => getComputedStyle(el).color);
  expect(await colour('[data-testid="row-link"]')).toBe("rgb(78, 92, 88)");
  expect(await colour("a[href^='/speciale/']")).toBe("rgb(30, 91, 79)");
  for (const sel of ['[data-testid="row-link"]', "a[href^='/speciale/']"]) {
    expect((await row.locator(sel).first().boundingBox())!.height, sel).toBeGreaterThanOrEqual(44);
  }
});

test("treatment page: the spread sentence follows the list, without bold figures", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte");
  const listBottom = await page.getByTestId("wait-row").last().evaluate((el) => el.getBoundingClientRect().bottom);
  const spread = page.getByTestId("spread");
  expect((await spread.boundingBox())!.y).toBeGreaterThan(listBottom);
  await expect(spread.locator("strong")).toHaveCount(0);
});

test("method page: section links under the lead on phones", async ({ page }) => {
  await page.goto("/metode");
  const contents = page.getByTestId("metode-contents");
  await expect(contents).toBeVisible();
  for (const a of await contents.getByRole("link").all()) {
    const id = (await a.getAttribute("href"))!.slice(1);
    await expect(page.locator(`h2#${id}`)).toHaveCount(1);
  }
});
