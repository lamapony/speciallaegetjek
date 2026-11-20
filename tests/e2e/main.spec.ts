import { expect, test } from "@playwright/test";
import { STALE_AFTER_DAYS } from "../../src/lib/constants";
import { byId, daDateShort, daDays, manifest, waits } from "./helpers";

// Freshness clocks come from the committed edition, so a new quarter does not break the gate.
const latestEnd: string = manifest.sources[0].period.latestEnd;
const daysAfterLatest = (n: number) => new Date(Date.parse(`${latestEnd}T12:00:00Z`) + n * 86_400_000);

test("main flow at 375 px: pick treatment and region, get a ranked list with dates and links", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Hvor længe venter man");
  const rows = page.getByTestId("wait-row");
  await expect(rows).toHaveCount(5);

  await page.getByLabel("Behandling", { exact: true }).selectOption("kunstig-hofte");
  await page.getByLabel("Din region", { exact: true }).selectOption("syddanmark");
  await expect(page).toHaveURL(/#behandling=kunstig-hofte&region=syddanmark$/);
  await expect(page.getByTestId("result").getByRole("heading", { level: 2 })).toContainText("Kunstig hofte");

  const mine = byId.get(`kunstig-hofte|syddanmark|${waits.latestQuarter}`)!;
  await expect(page.getByTestId("my-region")).toHaveAttribute("data-record-id", mine.id);
  await expect(page.getByTestId("my-region")).toContainText(`${daDays(mine.waitDays!)}gennemsnitlig ventetid for patienter bosat i Region Syddanmark`);

  // Sorted ascending by published days; every row has a figure or the missing text, the date and an official link.
  const days: number[] = [];
  for (const row of await rows.all()) {
    const rec = byId.get((await row.getAttribute("data-record-id"))!)!;
    expect(rec.group).toBe("kunstig-hofte");
    await expect(row.getByTestId("row-date")).toHaveText(`Oplyst ${daDateShort(rec.published)}`);
    await expect(row.getByTestId("row-link")).toHaveAttribute("href", rec.url);
    if (rec.waitDays !== null) {
      await expect(row.getByTestId("wait-figure")).toHaveText(daDays(rec.waitDays));
      days.push(rec.waitDays);
    } else {
      await expect(row.getByTestId("wait-missing")).toHaveText("Ikke offentliggjort");
    }
  }
  expect(days).toEqual([...days].sort((a, b) => a - b));
  await expect(page.locator('[data-testid="wait-row"][data-record-id^="kunstig-hofte|syddanmark"]')).toContainText("din region");

  // Reload keeps the choice from the hash.
  await page.reload();
  await expect(page.getByLabel("Behandling", { exact: true })).toHaveValue("kunstig-hofte");
  await expect(page.getByLabel("Din region", { exact: true })).toHaveValue("syddanmark");

  // Every figure block carries a source line.
  await expect(page.getByTestId("result").getByTestId("source")).toContainText("Kilde: Sundhedsdatastyrelsen");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test("practising specialists are an explained block with links, no figures and no 'kommer senere' promise", async ({ page }) => {
  await page.goto("/");
  const block = page.getByTestId("specialists-later");
  await expect(block.getByRole("heading", { level: 2 })).toHaveText("Ventetid hos praktiserende speciallæger");
  await expect(block).not.toContainText("kommer senere");
  await expect(block.locator("[data-figure]")).toHaveCount(0);
  await expect(block.getByRole("link", { name: /sundhed\.dk/ })).toHaveAttribute("href", "https://www.sundhed.dk/findbehandler/");
  await expect(block.getByTestId("referral")).toContainText("Øjenlæge: kræver ikke henvisning");
});

test("every rendered figure sits inside a block with a source line", async ({ page }) => {
  for (const p of ["/", "/speciale/kunstig-hofte", "/speciale/menisk/nordjylland"]) {
    await page.goto(p);
    const orphans = await page.evaluate(() =>
      [...document.querySelectorAll("[data-figure]")].filter((el) => !el.closest("section")?.querySelector('[data-testid="source"]')).length,
    );
    expect(orphans, p).toBe(0);
  }
});

test("stale flag stays off up to the threshold", async ({ page }) => {
  await page.clock.setFixedTime(daysAfterLatest(STALE_AFTER_DAYS.value - 1));
  await page.goto("/");
  await expect(page.getByTestId("wait-row").first()).toBeVisible();
  await expect(page.getByTestId("stale-flag")).toHaveCount(0);
});

test("stale flag appears when today is more than the threshold after the latest quarter", async ({ page }) => {
  await page.clock.setFixedTime(daysAfterLatest(STALE_AFTER_DAYS.value + 1));
  await page.goto("/");
  await expect(page.getByTestId("stale-flag")).toHaveCount(5);
});

test("method page states only what docs/STATUS.md can substantiate about data requests", async ({ page }) => {
  await page.goto("/metode");
  const missing = page.locator("section", { has: page.getByRole("heading", { name: "Hvad værktøjet ikke viser endnu" }) });
  await expect(missing).toContainText("åben datafil eller en skriftlig tilladelse");
  await expect(missing).not.toContainText("Vi har bedt om");
});
