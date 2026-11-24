import { expect, test } from "@playwright/test";
import { STALE_AFTER_DAYS } from "../../src/lib/constants";
import { byId, daDate, daDateShort, daDays, manifest, sourcePublished, waits } from "./helpers";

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
  await expect(page.getByTestId("my-region")).toContainText(`${daDays(mine.waitDays!)}gennemsnitlig ventetid fra endt udredning til behandling for patienter bosat i Region Syddanmark`);

  // Sorted ascending by published days; every row has a figure or the missing text, the date and an official link.
  const days: number[] = [];
  for (const row of await rows.all()) {
    const rec = byId.get((await row.getAttribute("data-record-id"))!)!;
    expect(rec.group).toBe("kunstig-hofte");
    // A row repeats its date only when it differs from the source line's "Udgivet" date (owner decision 21.11.2026).
    if (rec.published === sourcePublished) await expect(row.getByTestId("row-date")).toHaveCount(0);
    else await expect(row.getByTestId("row-date")).toHaveText(`Oplyst ${daDateShort(rec.published)}`);
    await expect(row.getByTestId("row-link")).toHaveAttribute("href", rec.url);
    if (rec.waitDays !== null) {
      await expect(row.getByTestId("wait-figure")).toHaveText(daDays(rec.waitDays));
      days.push(rec.waitDays);
    } else {
      await expect(row.getByTestId("wait-missing")).toHaveText("Ikke offentliggjort");
    }
  }
  expect(days).toEqual([...days].sort((a, b) => a - b));
  await expect(page.getByTestId("result").getByTestId("source")).toContainText(`Udgivet ${daDate(sourcePublished)}`);
  await expect(page.locator('[data-testid="wait-row"][data-record-id^="kunstig-hofte|syddanmark"]')).toContainText("din region");

  // Reload keeps the choice from the hash.
  await page.reload();
  await expect(page.getByLabel("Behandling", { exact: true })).toHaveValue("kunstig-hofte");
  await expect(page.getByLabel("Din region", { exact: true })).toHaveValue("syddanmark");

  // Every figure block carries a source line. The block prints the share within 30 days, our calculation from the
  // publisher's counts, so the line marks it as such (funnel pass 23.11.2026 k; the terms ask for processed figures to be marked).
  await expect(page.getByTestId("result").getByTestId("source")).toContainText("Kilde: Egne beregninger baseret på tal fra Sundhedsdatastyrelsen");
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
  // Five list rows plus the big answer figure.
  await expect(page.getByTestId("wait-row").getByTestId("stale-flag")).toHaveCount(5);
  await expect(page.getByTestId("my-region").getByTestId("stale-flag")).toHaveCount(1);
});

test("region page: the big figure and the history table carry the stale cue too", async ({ page }) => {
  await page.clock.setFixedTime(daysAfterLatest(STALE_AFTER_DAYS.value + 1));
  await page.goto("/speciale/brok/syddanmark");
  await expect(page.getByTestId("my-region").getByTestId("stale-flag")).toHaveCount(1);
  await expect(page.getByTestId("history").getByTestId("stale-flag")).toHaveCount(1);
  await expect(page.getByTestId("result").getByTestId("stale-flag")).toHaveCount(5);
});

test("region page: no stale cue on fresh figures, and no self-computed rank sentence", async ({ page }) => {
  await page.clock.setFixedTime(daysAfterLatest(STALE_AFTER_DAYS.value - 1));
  await page.goto("/speciale/brok/syddanmark");
  await expect(page.getByTestId("history-row").first()).toBeVisible();
  await expect(page.getByTestId("stale-flag")).toHaveCount(0);
  await expect(page.getByTestId("region-latest")).not.toContainText(/Nummer \d+ af/);
});

test("home tool: the live region is the answer figure only, and the note follows showNote", async ({ page }) => {
  await page.goto("/");
  // Next.js adds its own route announcer outside main; inside the tool only the answer is live.
  await expect(page.getByRole("main").locator("[aria-live]")).toHaveCount(1);
  // The figure and its sentence only; the "Ældre tal" flag below them is not re-read on every change (v2 r2).
  await expect(page.getByTestId("my-region").locator("[aria-live]")).toHaveAttribute("aria-live", "polite");
  await expect(page.getByText("Alle somatiske behandlingsforløb på sygehus, ikke psykiatri.")).toBeVisible();
  await page.getByLabel("Behandling", { exact: true }).selectOption("kunstig-hofte");
  await expect(page.getByText("Operationsgruppen Kunstig hofte.")).toHaveCount(0);
});

test("static server answers a malformed path with 400 and keeps serving", async ({ request }) => {
  expect((await request.get("/%E0%A4%A")).status()).toBe(400);
  expect((await request.get("/")).status()).toBe(200);
});

test("method page states only what docs/STATUS.md can substantiate about data requests", async ({ page }) => {
  await page.goto("/metode");
  const missing = page.locator("section", { has: page.getByRole("heading", { name: "Hvad værktøjet ikke viser endnu" }) });
  await expect(missing).toContainText("åben datafil eller en skriftlig tilladelse");
  await expect(missing).not.toContainText("Vi har bedt om");
});

test("row dates: fresh rows that share the source line's date print none, every row keeps its source link", async ({ page }) => {
  await page.clock.setFixedTime(daysAfterLatest(STALE_AFTER_DAYS.value - 1));
  for (const p of ["/#behandling=kunstig-hofte&region=syddanmark", "/speciale/kunstig-hofte", "/speciale/kunstig-hofte/syddanmark"]) {
    await page.goto(p);
    const rows = page.getByTestId("wait-row");
    await expect(rows, p).toHaveCount(5);
    await expect(page.getByTestId("row-date"), p).toHaveCount(0);
    await expect(rows.getByTestId("row-link"), p).toHaveCount(5);
    // The list's own block carries the date once, in its source line.
    await expect(page.locator('section:has([data-testid="wait-row"])').getByTestId("source").first(), p).toContainText(`Udgivet ${daDate(sourcePublished)}`);
  }
});

test("row dates: old rows keep their date next to the \u00abÆldre tal\u00bb flag, and their source link", async ({ page }) => {
  await page.clock.setFixedTime(daysAfterLatest(STALE_AFTER_DAYS.value + 1));
  for (const p of ["/#behandling=kunstig-hofte&region=syddanmark", "/speciale/kunstig-hofte", "/speciale/kunstig-hofte/syddanmark"]) {
    await page.goto(p);
    for (const row of await page.getByTestId("wait-row").all()) {
      const rec = byId.get((await row.getAttribute("data-record-id"))!)!;
      await expect(row.getByTestId("stale-flag"), p).toHaveCount(1);
      await expect(row.getByTestId("row-date"), p).toHaveText(`Oplyst ${daDateShort(rec.published)}`);
      await expect(row.getByTestId("row-link"), p).toHaveAttribute("href", rec.url);
    }
  }
});
