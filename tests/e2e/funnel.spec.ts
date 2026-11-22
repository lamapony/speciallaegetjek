// Pins the funnel pass of 21.11.2026: the region page, where a search lands (TASKS.md T3), says what its figure is not,
// as the treatment page and the home tool already did.
import { expect, test } from "@playwright/test";
import { REGIONS, groups } from "./helpers";

const NOT_EXPECTED = "afsluttet ventetid, ikke en forventning til, hvor længe du skal vente";
const COMPARE = "ekstra varsomhed ved sammenligning mellem regioner";

test("every region page says the figure is not the reader's expected wait, warns about comparing regions and links the method", async ({ request }) => {
  for (const g of groups) {
    for (const r of REGIONS) {
      const html = await (await request.get(`/speciale/${g.slug}/${r}`)).text();
      const note = html.match(/<p[^>]*data-testid="result-note"[^>]*>([\s\S]*?)<\/p>/);
      expect(note, `${g.slug}/${r}`).not.toBeNull();
      const text = note![1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
      expect(text, `${g.slug}/${r}`).toContain(NOT_EXPECTED);
      expect(text, `${g.slug}/${r}`).toContain(COMPARE);
      expect(note![1], `${g.slug}/${r}`).toContain('href="/metode"');
    }
  }
});

test("region page: the note follows the result and comes before the next step on a phone", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  const note = page.getByTestId("result-note");
  await expect(note).toContainText(NOT_EXPECTED);
  await expect(note.getByRole("link", { name: "Sådan er tallene opgjort" })).toHaveAttribute("href", "/metode");
  const panel = (await page.getByTestId("region-latest").boundingBox())!;
  const box = (await note.boundingBox())!;
  const rights = (await page.getByTestId("rights").first().boundingBox())!;
  expect(box.y).toBeGreaterThan(panel.y + panel.height);
  expect(box.y + box.height).toBeLessThan(rights.y);
  // The jump to the region-keeping treatment links still follows the note (v2 r2).
  const jump = (await page.getByTestId("other-treatments-jump").boundingBox())!;
  expect(jump.y).toBeGreaterThan(box.y + box.height);
});

test("treatment and region pages carry the same note, the treatment page adds the group name", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte");
  const treatment = page.getByTestId("result-note");
  await expect(treatment).toContainText("Tallene gælder Sundhedsdatastyrelsens gruppe »Kunstig hofte«.");
  await expect(treatment).toContainText(NOT_EXPECTED);
  await expect(treatment).toContainText(COMPARE);
  // A group with a plain gloss keeps it first on both pages.
  await page.goto("/speciale/psykiatri-voksne/sjaelland");
  await expect(page.getByTestId("result-note")).toContainText(/^Behandling i psykiatrien for voksne \(19 år og ældre\)\. Regionen er/);
});

// Funnel pass 22.11.2026: the caution says what varies between regions. Sundhedsdatastyrelsen's table title reads "inkl.
// forløb med 0 dages ventetid", and its note names those courses as the registration that differs.
const ZERO_DAY = "Gennemsnittet omfatter også forløb med 0 dages ventetid, typisk patienter, der udredes og begynder behandling samme dag.";
const VARIES = "Regionerne registrerer de forløb forskelligt";

test("every treatment and region page names the 0-day courses before the caution on comparing regions", async ({ request }) => {
  for (const g of groups) {
    for (const path of [`/speciale/${g.slug}`, ...REGIONS.map((r) => `/speciale/${g.slug}/${r}`)]) {
      const html = await (await request.get(path)).text();
      const note = html.match(/<p[^>]*data-testid="result-note"[^>]*>([\s\S]*?)<\/p>/);
      expect(note, path).not.toBeNull();
      const text = note![1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
      expect(text, path).toContain(ZERO_DAY);
      expect(text, path).toContain(VARIES);
      expect(text.indexOf(VARIES), path).toBeLessThan(text.indexOf(COMPARE));
    }
  }
});

test("home: 'Hvad betyder tallet?' names the 0-day courses the regions register differently", async ({ page }) => {
  await page.goto("/");
  const meaning = page.locator("section[aria-labelledby='betydning']");
  await expect(meaning).toContainText(ZERO_DAY);
  await expect(meaning).toContainText("regionerne registrerer de forløb forskelligt");
});

// Funnel pass 22.11.2026 (m): the count next to a figure says the mean is taken over it, so "761 forløb" does not read
// as 761 people waiting. /metode names the publisher's term and says it is not a waiting list.
test("the count of courses reads as the basis of the mean on home, treatment and region pages, and /metode explains it", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  await expect(page.getByTestId("region-latest")).toContainText(/regionen, beregnet ud fra [\d.]+ forløb\./);
  await expect(page.getByTestId("national-row").first()).toContainText(/Hele landet: [\d.]+ dage \(ud fra [\d.]+ forløb\)/);
  await page.goto("/speciale/kunstig-hofte");
  await expect(page.getByText(/^gennemsnitlig ventetid for patienter i hele landet, beregnet ud fra [\d.]+ forløb\.$/)).toBeVisible();
  await page.goto("/#behandling=kunstig-hofte&region=nordjylland");
  await expect(page.getByTestId("my-region")).toContainText(/patienter bosat i Region Nordjylland, beregnet ud fra [\d.]+ forløb\./);
  await page.goto("/metode");
  await expect(page.locator("section[aria-labelledby='definition']")).toContainText(
    "Antallet af forløb ved hvert tal er Sundhedsdatastyrelsens »Antal forløb i alt«: de forløb, gennemsnittet er beregnet ud fra. Det er ikke antallet af patienter på venteliste.",
  );
});

// Funnel pass 22.11.2026 (d): a search result or a shared link carries the answer the page leads with, dated by its
// quarter, instead of promising "ventetid ... udvikling og hele landet" without a number.
test("every region and treatment page's description carries the page's own figure, the national figure and the quarter", async ({ request }) => {
  const attr = (html: string, sel: string) => html.match(new RegExp(`<meta ${sel} content="([^"]*)"`))?.[1] ?? "";
  const figure = (html: string, testid: string) =>
    html.match(new RegExp(`data-testid="${testid}"[\\s\\S]*?data-figure="wait">([^<]+)<`))?.[1];
  let checked = 0;
  for (const g of groups) {
    const page = await (await request.get(`/speciale/${g.slug}`)).text();
    const quarter = page.match(/id="landet"[^>]*>Hele landet, (?:<!-- -->)?([^<]+)</)![1];
    const national = figure(page, "national-figure");
    const d = attr(page, 'name="description"');
    expect(d, g.slug).toContain(quarter);
    if (national) expect(d, g.slug).toContain(`hele landet ${national}`);
    expect(attr(page, 'property="og:description"'), g.slug).toBe(d);
    for (const r of REGIONS) {
      const html = await (await request.get(`/speciale/${g.slug}/${r}`)).text();
      const mine = figure(html, "my-region");
      const rd = attr(html, 'name="description"');
      expect(rd, `${g.slug}/${r}`).toContain(quarter);
      if (mine) expect(rd, `${g.slug}/${r}`).toContain(`${quarter}: ${mine} i gennemsnit`);
      if (mine && national) {
        expect(rd, `${g.slug}/${r}`).toContain(`hele landet ${national}`);
        checked++;
      }
      expect(attr(html, 'property="og:description"'), `${g.slug}/${r}`).toBe(rd);
    }
  }
  // The pin must not pass by finding no figure at all (a later edition may leave single cells unpublished).
  expect(checked).toBeGreaterThan(0);
});

// Funnel pass 22.11.2026 (e): the next step links borger.dk's patient adviser page; the closing line no longer says
// "regionens patientvejledning", which on a region page read as the region on screen, not where the reader lives.
const ADVISER = "https://www.borger.dk/sundhed-og-sygdom/dine-rettigheder-som-patient/Patientvejledere";

test("every result page's next step links the patient adviser and never says 'regionens'", async ({ request }) => {
  const paths = ["/", ...groups.flatMap((g) => [`/speciale/${g.slug}`, ...REGIONS.map((r) => `/speciale/${g.slug}/${r}`)])];
  for (const path of paths) {
    const html = await (await request.get(path)).text();
    const blocks = [...html.matchAll(/<section[^>]*data-testid="rights"[^>]*>([\s\S]*?)<\/section>/g)];
    expect(blocks.length, path).toBeGreaterThan(0);
    for (const b of blocks) {
      expect(b[1], path).toContain(`href="${ADVISER}"`);
      const text = b[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
      expect(text, path).toContain("Råd om sygehusvalg og ventetider: patientvejledere på borger.dk");
      expect(text, path).not.toContain("regionens");
    }
  }
});

test("region page, phone: the adviser link is a full-size target in the next-step block", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  const link = page.getByTestId("rights").getByRole("link", { name: /patientvejledere på borger\.dk/ });
  await expect(link).toBeVisible();
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});
