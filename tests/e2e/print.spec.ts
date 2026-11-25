// Pins the funnel pass of 24.11.2026 (n): a printed result page (T1, Hanne takes it to her GP). Browsers print without
// backgrounds by default, and the bars and the national tick are backgrounds, so the paper kept "Stregen på hver linje
// er hele landet." over five rows with no bar and no line. On paper the bars and ticks now print, and the controls
// that do nothing there (share, in-page jumps, header and breadcrumb navigation, the closed municipality question,
// link-only lists) are left out. The screen is unchanged.
import { expect, test, type Page } from "@playwright/test";
import specialties from "../../data/specialties.json";
import { REGIONS, byId, daDays, waits } from "./helpers";

const RESULT_PAGES = specialties.groups.flatMap((g) => [`/speciale/${g.slug}`, ...REGIONS.map((r) => `/speciale/${g.slug}/${r}`)]);

/** Every bar and tick on the page keeps its colour on paper. */
const marksPrintExact = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".bar-fill, .tick")].map((el) => {
      const s = getComputedStyle(el);
      return s.getPropertyValue("print-color-adjust") || s.getPropertyValue("-webkit-print-color-adjust");
    }),
  );

const SCREEN_ONLY = ['[data-testid="share"]', '[data-testid="history-jump"]', '[data-testid="breadcrumb"]', 'nav[aria-label="Hovedmenu"]', '[data-testid="region-help"]'];

test(`all ${RESULT_PAGES.length} result pages: on paper the bars and ticks print and the screen-only controls are left out`, async ({ page }) => {
  test.setTimeout(120_000);
  for (const path of RESULT_PAGES) {
    await page.goto(path);
    await page.emulateMedia({ media: "print" });
    const marks = await marksPrintExact(page);
    expect(marks.length, path).toBeGreaterThan(5);
    expect(new Set(marks), path).toEqual(new Set(["exact"]));
    for (const sel of SCREEN_ONLY) await expect(page.locator(sel).first(), `${path} ${sel}`).toBeHidden();
    await expect(page.getByText("Stregen på hver linje er hele landet.")).toBeVisible();
    await expect(page.getByTestId("wait-row").first()).toBeVisible();
    await page.emulateMedia({ media: "screen" });
  }
});

test("region page on paper keeps the other-treatment figures and their source line, drops the link-only lists and the jump", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  await page.emulateMedia({ media: "print" });
  const others = page.getByTestId("other-treatments");
  await expect(others).toBeVisible();
  await expect(others.getByTestId("other-treatment-figure")).toHaveCount(specialties.groups.length - 1);
  await expect(others.getByTestId("source")).toBeVisible();
  await expect(page.getByTestId("other-treatments-jump")).toBeHidden();
  await expect(page.getByRole("heading", { name: "Regioner", exact: true })).toBeHidden();
  // The next step and the history are content: they print.
  await expect(page.getByRole("heading", { name: "Hvis du selv vil vælge sygehus" }).first()).toBeVisible();
  await expect(page.getByTestId("region-history")).toBeVisible();
});

// Funnel pass 25.11.2026 j: the treatment page's "Andre behandlinger" now carries the country's figures, so it prints.
test("treatment page on paper keeps the other-treatment figures and their source line, drops the region link list", async ({ page }) => {
  await page.goto("/speciale/brok");
  await page.emulateMedia({ media: "print" });
  const others = page.getByTestId("other-treatments");
  await expect(others.getByRole("heading", { name: "Andre behandlinger", exact: true })).toBeVisible();
  await expect(others.getByTestId("other-treatment-figure")).toHaveCount(specialties.groups.length - 1);
  await expect(others.getByTestId("source")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Regioner", exact: true })).toBeHidden();
});

test("an opened municipality list prints: the reader asked for it", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  await page.getByTestId("region-help").locator("summary").click();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByTestId("region-help")).toBeVisible();
});

test("home on paper: the choice, the answer and the list with bars print; links, share and 'Mangler din behandling?' do not", async ({ page }) => {
  await page.goto("/#behandling=kunstig-hofte&region=syddanmark");
  await expect(page.getByTestId("share")).toBeVisible();
  await expect(page.getByTestId("home-other-treatments")).toBeVisible();
  await page.emulateMedia({ media: "print" });
  expect(new Set(await marksPrintExact(page))).toEqual(new Set(["exact"]));
  for (const id of ["share", "home-other-treatments", "not-listed-link", "region-help"]) await expect(page.getByTestId(id), id).toBeHidden();
  const mine = byId.get(`kunstig-hofte|syddanmark|${waits.latestQuarter}`)!;
  await expect(page.getByTestId("my-region").getByText(daDays(mine.waitDays!))).toBeVisible();
  await expect(page.getByTestId("wait-row")).toHaveCount(REGIONS.length);
});

test("on screen nothing is hidden by the print rules", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  for (const sel of ['[data-testid="share"]', '[data-testid="history-jump"]', '[data-testid="other-treatments-jump"]', '[data-testid="region-help"]', 'nav[aria-label="Hovedmenu"]'])
    await expect(page.locator(sel).first(), sel).toBeVisible();
  const marks = await page.evaluate(() => getComputedStyle(document.querySelector(".bar-fill")!).backgroundColor);
  expect(marks).not.toBe("rgba(0, 0, 0, 0)");
});
