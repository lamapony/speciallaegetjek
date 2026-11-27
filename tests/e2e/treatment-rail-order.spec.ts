// Pins the funnel pass of 25.11.2026 (o): on all 10 treatment pages (`/speciale/{gruppe}`), the side column puts
// "Andre behandlinger" (with the country's figure per row since 25.11 j) before "Regioner", matching all 50 region
// pages. Before, "Regioner" duplicated the five region links in WaitList right beside it and pushed 7 to 8 of 9
// other treatments below the 1440 × 900 fold (leaving only 1 to 2 on screen).
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { REGIONS, groups } from "./helpers";

test("all 10 treatment pages: 'Andre behandlinger' precedes 'Regioner' in the side nav, and both keep every link", async ({ request }) => {
  for (const g of groups) {
    const html = await (await request.get(`/speciale/${g.slug}`)).text();
    const nav = html.match(/<nav[^>]*aria-label="Regioner og andre behandlinger"[^>]*>([\s\S]*?)<\/nav>/);
    expect(nav, g.slug).not.toBeNull();
    const body = nav![1];
    const othersPos = body.indexOf('data-testid="other-treatments"');
    const regionsPos = body.indexOf(">Regioner</h2>");
    expect(othersPos, g.slug).toBeGreaterThan(-1);
    expect(regionsPos, g.slug).toBeGreaterThan(othersPos);
    for (const r of REGIONS) expect(body, `${g.slug}/${r}`).toContain(`href="/speciale/${g.slug}/${r}"`);
  }
});

test("all 10 treatment pages at 1440 × 900: 8 of 9 other treatments fit on the first screen, with zero overflow", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const g of groups) {
    await page.goto(`/speciale/${g.slug}`);
    const oth = page.getByTestId("other-treatments");
    const reg = page.locator("aside").getByRole("heading", { name: "Regioner", exact: true });
    const othBox = (await oth.boundingBox())!;
    const regBox = (await reg.boundingBox())!;
    expect(othBox.y, g.slug).toBeLessThan(regBox.y);
    const inFold = await oth.locator("li").evaluateAll((els) => els.filter((el) => el.getBoundingClientRect().bottom <= 900).length);
    expect(inFold, g.slug).toBeGreaterThanOrEqual(8);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), g.slug).toBe(0);
  }
});

test("T6 on treatment pages at 1440 × 900: Brokoperation and Galdestensoperation sit on each other's first screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [slug, peer] of [
    ["brok", "Galdestensoperation"],
    ["galdesten", "Brokoperation"],
  ] as const) {
    await page.goto(`/speciale/${slug}`);
    const link = page.getByTestId("other-treatments").getByRole("link", { name: peer, exact: true });
    const box = (await link.boundingBox())!;
    expect(box.y + box.height, `${slug} -> ${peer}`).toBeLessThanOrEqual(900);
    expect(box.height, `${slug} -> ${peer}`).toBeGreaterThanOrEqual(44);
  }
  const axe = await new AxeBuilder({ page })
    .include("aside")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"])
    .analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);
});

test("treatment page at 375 and 768: 'Andre behandlinger' sits before/left of 'Regioner', and region pages stay unchanged", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/speciale/kunstig-hofte");
  const oth375 = (await page.getByTestId("other-treatments").boundingBox())!;
  const reg375 = (await page.locator("aside").getByRole("heading", { name: "Regioner", exact: true }).boundingBox())!;
  expect(oth375.y + oth375.height).toBeLessThan(reg375.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/speciale/kunstig-hofte");
  const oth768 = (await page.getByTestId("other-treatments").boundingBox())!;
  const reg768 = (await page.locator("aside").getByRole("heading", { name: "Regioner", exact: true }).boundingBox())!;
  expect(oth768.x).toBeLessThan(reg768.x);
  expect(Math.abs(oth768.y - reg768.y)).toBeLessThanOrEqual(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

  // Region pages already put "Andre behandlinger i {region}" before "Regioner" and stay unchanged.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  const rOth = (await page.getByTestId("other-treatments").boundingBox())!;
  const rReg = (await page.locator("aside").getByRole("heading", { name: "Regioner", exact: true }).boundingBox())!;
  expect(rOth.y).toBeLessThan(rReg.y);
});
