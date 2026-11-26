// Pins the funnel pass of 21.11.2026: the region page, where a search lands (TASKS.md T3), says what its figure is not,
// as the treatment page and the home tool already did.
import { expect, test } from "@playwright/test";
import { REGIONS, byId, daDate, daDays, groups, manifest, sourcePublished, waits } from "./helpers";
import { STALE_AFTER_DAYS } from "../../src/lib/constants";

const NOT_EXPECTED = "afsluttet ventetid, ikke en forventning til, hvor længe du skal vente";
const COMPARE = "ekstra varsomhed ved sammenligning mellem regioner";

test("every region page says the figure is not the reader's expected wait, warns about comparing regions and links the method", async ({ request }) => {
  for (const g of groups) {
    for (const r of REGIONS) {
      const html = await (await request.get(`/speciale/${g.slug}/${r}`)).text();
      const note = html.match(/<div[^>]*data-testid="result-note"[^>]*>([\s\S]*?)<\/div>/);
      expect(note, `${g.slug}/${r}`).not.toBeNull();
      const text = note![1].replace(/<\/p>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
      expect(text, `${g.slug}/${r}`).toContain(NOT_EXPECTED);
      expect(text, `${g.slug}/${r}`).toContain(COMPARE);
      // Funnel pass 25.11.2026 m: the link carries the page's choice in its hash, already in the static HTML.
      expect(note![1], `${g.slug}/${r}`).toContain(`href="/metode#behandling=${g.slug}&amp;region=${r}"`);
    }
  }
});

test("region page: the note follows the result and comes before the next step on a phone", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  const note = page.getByTestId("result-note");
  await expect(note).toContainText(NOT_EXPECTED);
  await expect(note.getByRole("link", { name: "Sådan er tallene opgjort" })).toHaveAttribute("href", "/metode#behandling=kunstig-hofte&region=syddanmark");
  const panel = (await page.getByTestId("region-latest").boundingBox())!;
  const box = (await note.boundingBox())!;
  const rights = (await page.getByTestId("rights").first().boundingBox())!;
  expect(box.y).toBeGreaterThan(panel.y + panel.height);
  expect(box.y + box.height).toBeLessThan(rights.y);
  // The jump to the region-keeping treatment links sits in the answer panel, above the note (funnel pass 26.11.2026 b).
  const jump = (await page.getByTestId("other-treatments-jump").boundingBox())!;
  expect(jump.y).toBeGreaterThan(panel.y);
  expect(jump.y + jump.height).toBeLessThan(box.y);
});

test("treatment and region pages carry the same note, the treatment page adds the group name", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte");
  const treatment = page.getByTestId("result-note");
  await expect(treatment).toContainText("Tallene gælder Sundhedsdatastyrelsens gruppe »Kunstig hofte«.");
  await expect(treatment).toContainText(NOT_EXPECTED);
  await expect(treatment).toContainText(COMPARE);
  // A group with a plain gloss keeps it first on both pages; a mixed group says it is a mix right after (funnel pass 24.11.2026 t).
  await page.goto("/speciale/psykiatri-voksne/sjaelland");
  // Since funnel pass 25.11.2026 a each is its own short paragraph: gloss, mix, then "Regionen er ...".
  const paragraphs = page.getByTestId("result-note").locator("p");
  await expect(paragraphs.nth(0)).toHaveText("Behandling i psykiatrien for voksne (19 år og ældre).");
  await expect(paragraphs.nth(1)).toHaveText(/^Tallet er et gennemsnit for mange slags forløb\. Det viser niveauet, ikke ventetiden på netop din behandling\.$/);
  await expect(paragraphs.nth(2)).toHaveText(/^Regionen er/);
});

// Funnel pass 22.11.2026: the caution says what varies between regions. Sundhedsdatastyrelsen's table title reads "inkl.
// forløb med 0 dages ventetid", and its note names those courses as the registration that differs.
const ZERO_DAY = "Gennemsnittet omfatter også forløb med 0 dages ventetid, typisk patienter, der udredes og begynder behandling samme dag.";
const VARIES = "Regionerne registrerer de forløb forskelligt";

test("every treatment and region page names the 0-day courses before the caution on comparing regions", async ({ request }) => {
  for (const g of groups) {
    for (const path of [`/speciale/${g.slug}`, ...REGIONS.map((r) => `/speciale/${g.slug}/${r}`)]) {
      const html = await (await request.get(path)).text();
      const note = html.match(/<div[^>]*data-testid="result-note"[^>]*>([\s\S]*?)<\/div>/);
      expect(note, path).not.toBeNull();
      const text = note![1].replace(/<\/p>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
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
  await expect(page.getByText(/^gennemsnitlig ventetid fra endt udredning til behandling for patienter i hele landet, beregnet ud fra [\d.]+ forløb\.$/)).toBeVisible();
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

// Funnel pass 22.11.2026 (f): the national history. The treatment page had none, and home with "Hele landet" (the
// default) linked to none, so "is the wait getting longer in the country?" had only a region page's second column.
test("every treatment page carries the national history: 8 quarters from data/, newest first, caution and source line", async ({ page }) => {
  for (const g of groups) {
    await page.goto(`/speciale/${g.slug}`);
    const block = page.getByTestId("national-history");
    await expect(block.getByRole("heading", { level: 2 }), g.slug).toHaveText("Udvikling i hele landet, seneste 8 kvartaler");
    const rows = block.getByTestId("history-row");
    await expect(rows, g.slug).toHaveCount(8);
    const ids = await rows.evaluateAll((els) => els.map((e) => e.getAttribute("data-record-id")!));
    const quarters = ids.map((id) => id.split("|")[2]);
    // Newest first, ending with the latest quarter of the edition, and all national records.
    expect(quarters[0], g.slug).toBe(waits.latestQuarter);
    for (const [i, id] of ids.entries()) {
      expect(id, g.slug).toBe(`${g.slug}|hele-landet|${quarters[i]}`);
      const rec = byId.get(id);
      const cell = rows.nth(i).locator("td");
      await expect(cell, id).toHaveCount(1);
      await expect(cell, id).toHaveText(rec?.waitDays != null ? daDays(rec.waitDays) : "Ikke offentliggjort");
    }
    await expect(block).toContainText("ekstra varsomhed ved sammenligning over tid");
    await expect(block.getByTestId("source")).toContainText(`Udgivet ${daDate(sourcePublished)}`);
  }
});

test("treatment page on a phone: the history follows the next step; region page unchanged", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte");
  const rights = (await page.getByTestId("rights").first().boundingBox())!;
  const hist = (await page.getByTestId("national-history").boundingBox())!;
  expect(hist.y).toBeGreaterThan(rights.y + rights.height);
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  await expect(page.getByTestId("national-history")).toHaveCount(0);
  await expect(page.getByTestId("region-history").getByRole("heading", { level: 2 })).toHaveText("Udvikling, seneste 8 kvartaler");
  await expect(page.getByTestId("region-history").locator("table").first().locator("thead th")).toHaveCount(3);
});

test("home links the history it names: the national table with Hele landet, the region page's table with a region", async ({ page }) => {
  await page.goto("/#behandling=kunstig-hofte&region=hele-landet");
  const national = page.getByRole("link", { name: "Udvikling over tid i hele landet" });
  await expect(national).toHaveAttribute("href", "/speciale/kunstig-hofte#udvikling");
  expect((await national.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.getByLabel("Din region").selectOption("nordjylland");
  await expect(page.getByRole("link", { name: "Udvikling over tid i hele landet" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Udvikling over tid i Region Nordjylland" })).toHaveAttribute("href", "/speciale/kunstig-hofte/nordjylland#udvikling");
  await page.getByLabel("Din region").selectOption("hele-landet");
  await page.getByRole("link", { name: "Udvikling over tid i hele landet" }).click();
  await expect(page).toHaveURL(/\/speciale\/kunstig-hofte#udvikling$/);
  await expect(page.getByRole("heading", { name: "Udvikling i hele landet, seneste 8 kvartaler" })).toBeInViewport();
});

// Funnel pass 22.11.2026 h (TASKS.md T3): the history sat 1.5 screens down at 1440 and 2.2 at 375, and nothing in the
// first screen said it was there. One link under the answer, in home's words, lands on the table.
test("treatment and region pages link the history from the answer, in the first screen, and land on the table", async ({ page }) => {
  for (const [w, h] of [[375, 812], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h });
    for (const [url, name, heading] of [
      ["/speciale/kunstig-hofte/syddanmark", "Udvikling over tid i Region Syddanmark", "Udvikling, seneste 8 kvartaler"],
      ["/speciale/kunstig-hofte", "Udvikling over tid i hele landet", "Udvikling i hele landet, seneste 8 kvartaler"],
    ]) {
      await page.goto(url);
      const link = page.getByTestId("history-jump");
      await expect(link, `${url} ${w}`).toHaveCount(1);
      await expect(link).toHaveAccessibleName(name);
      await expect(link).toHaveAttribute("href", "#udvikling");
      // Inside the answer block, after the figure, and on the first screen.
      const block = url.includes("syddanmark") ? page.getByTestId("region-latest") : page.getByTestId("result");
      await expect(block.getByTestId("history-jump")).toHaveCount(1);
      await expect(link).toBeInViewport();
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${url}#udvikling$`));
      await expect(page.getByRole("heading", { level: 2, name: heading })).toBeInViewport();
    }
  }
});

// Funnel pass 22.11.2026 g (TASKS.md T8): a reader whose treatment is not one of the ten groups had no word on what to
// pick. The treatment select's label line links the explanation, without moving the selects, and the choices survive.
test("home: 'Mangler din behandling?' sits on the label line, keeps the choices and lands on the explanation", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/#behandling=kunstig-hofte&region=nordjylland");
  const link = page.getByRole("link", { name: "Mangler din behandling?" });
  await expect(link).toHaveAttribute("href", "#ikke-paa-listen");
  // Not part of the select's name or description.
  await expect(page.getByLabel("Behandling", { exact: true })).not.toHaveAccessibleDescription(/Mangler/);
  // The label line keeps its height: the link's box is the label's line, its 44 px target is a pseudo-element that
  // stops above the select, and the two selects line up side by side from 48rem as before.
  const geo = await link.evaluate((a) => {
    const box = a.getBoundingClientRect();
    const after = getComputedStyle(a, "::after");
    const top = box.top + parseFloat(after.top);
    const bottom = box.bottom - parseFloat(after.bottom);
    const select = document.querySelector("select")!.getBoundingClientRect();
    const hit = (y: number) => document.elementFromPoint(box.left + 4, y);
    return { target: bottom - top, gap: select.top - bottom, topHit: hit(top + 1) === a, bottomHit: hit(bottom - 1) === a };
  });
  expect(geo.target).toBeGreaterThanOrEqual(44);
  expect(geo.gap).toBeGreaterThan(0);
  expect(geo.topHit && geo.bottomHit).toBe(true);
  await page.setViewportSize({ width: 768, height: 900 });
  const [a, b] = await page.locator("select").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
  expect(a).toBe(b);
  await page.setViewportSize({ width: 375, height: 812 });

  await link.click();
  await expect(page.getByRole("heading", { name: "Hvis din behandling ikke står på listen" })).toBeInViewport();
  await expect(page).toHaveURL(/#behandling=kunstig-hofte&region=nordjylland$/);
  await expect(page.getByLabel("Din region")).toHaveValue("nordjylland");
  const box = page.getByTestId("not-listed");
  // Since funnel pass 25.11.2026 g the closest groups keep the chosen region.
  await expect(box.getByRole("link", { name: "Alle operationer" })).toHaveAttribute("href", "/speciale/alle-operationer/nordjylland");
  await expect(box.getByRole("link", { name: "Alle behandlinger på sygehus (somatik)" })).toHaveAttribute("href", "/speciale/somatik/nordjylland");
  await expect(box).toContainText("ikke ventetiden på netop din behandling");
  await expect(box.getByRole("link", { name: /Mit Sygehusvalg$/ })).toHaveAttribute("href", "https://www.esundhed.dk/Emner/Patienter-og-sygehuse/MitSygehusvalg");
  // Before the practising specialists, so both "not what I came for" blocks sit together.
  const order = await page.evaluate(() => {
    const n = document.querySelector('[data-testid="not-listed"]')!;
    return {
      afterMeaning: !!(document.getElementById("betydning")!.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING),
      beforeSpecialists: !!(n.compareDocumentPosition(document.getElementById("speciallaeger")!) & Node.DOCUMENT_POSITION_FOLLOWING),
    };
  });
  expect(order).toEqual({ afterMeaning: true, beforeSpecialists: true });
});

// Funnel pass 22.11.2026 (k): comparing two treatments in one region (TASKS.md T6) needs no tap. Every other treatment
// in the region page's side list carries its own figure for the same region and quarter, read from data/waits.json.
test("region pages: each other treatment shows its figure for the same region and quarter, with a source line", async ({ request }) => {
  for (const g of groups) {
    for (const r of REGIONS) {
      const html = await (await request.get(`/speciale/${g.slug}/${r}`)).text();
      const block = html.match(/<section[^>]*data-testid="other-treatments"[^>]*>([\s\S]*?)<\/section>/);
      expect(block, `${g.slug}/${r}`).not.toBeNull();
      const body = block![1];
      const text = body.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
      const quarter = waits.records.find((x) => x.quarter === waits.latestQuarter)!.periodLabel;
      expect(text, `${g.slug}/${r}`).toContain(`Gennemsnitlig ventetid for patienter bosat i regionen, ${quarter}`);
      expect(body, `${g.slug}/${r}`).toContain('data-testid="source"');
      const rows = [...body.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
      expect(rows, `${g.slug}/${r}`).toHaveLength(groups.length - 1);
      for (const o of groups.filter((x) => x.slug !== g.slug)) {
        const row = rows.find((x) => x.includes(`href="/speciale/${o.slug}/${r}"`));
        expect(row, `${g.slug}/${r} -> ${o.slug}`).toBeDefined();
        const rec = byId.get(`${o.slug}|${r}|${waits.latestQuarter}`)!;
        const shown = row!.match(/data-testid="other-treatment-figure"[^>]*>([^<]+)</)![1];
        expect(shown, `${g.slug}/${r} -> ${o.slug}`).toBe(rec.waitDays === null ? "Ikke offentliggjort" : daDays(rec.waitDays));
      }
    }
  }
});

test("region page at 1440: the other treatments' figures sit beside their links in the side column, no sideways scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/speciale/galdesten/sjaelland");
  const block = page.getByTestId("other-treatments");
  const link = block.getByRole("link", { name: "Brokoperation" });
  const fig = link.locator("xpath=..").getByTestId("other-treatment-figure");
  const rec = byId.get(`brok|sjaelland|${waits.latestQuarter}`)!;
  await expect(fig).toHaveText(daDays(rec.waitDays!));
  const [l, f] = [(await link.boundingBox())!, (await fig.boundingBox())!];
  expect(f.x).toBeGreaterThan(l.x + l.width);
  // Funnel pass 25.11.2026 b: the figure is the first of two lines (the country's figure under it), so it sits in the
  // link's 44 px box, from its top, instead of on its centre line.
  expect(f.y).toBeGreaterThanOrEqual(l.y - 1);
  expect(f.y + f.height).toBeLessThanOrEqual(l.y + l.height / 2 + 4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1440);
});

test("region page: old figures in the other-treatments list carry the 'Ældre tal' flag once, under its quarter", async ({ page }) => {
  const old = Date.parse(`${manifest.sources[0].period.latestEnd}T12:00:00Z`) + (STALE_AFTER_DAYS.value + 1) * 86_400_000;
  await page.clock.setFixedTime(new Date(old));
  await page.goto("/speciale/galdesten/sjaelland");
  await expect(page.getByTestId("other-treatments").getByTestId("stale-flag")).toHaveCount(1);
  await expect(page.getByTestId("other-treatments").getByTestId("stale-flag")).toContainText("Ældre tal");
});

// Funnel pass 23.11.2026 (c): T2's decision needs the rule, not only a link to it.
for (const width of [375, 1440]) {
  test(`home, treatment and region pages at ${width}: the 30-day rule is printed once, with its source`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/speciale/kunstigt-knae", "/speciale/kunstigt-knae/syddanmark"]) {
      await page.goto(path);
      const rule = page.locator('[data-testid="extended-choice"]:visible');
      await expect(rule, path).toHaveCount(1);
      // Inside the next-step block, except in a result page's side column at 1440, where it would push T6's links below
      // the first screen: there it follows the result note in the reading column.
      if (width < 1024 || path === "/") {
        await expect(page.locator('[data-testid="rights"]:visible').getByTestId("extended-choice"), path).toHaveCount(1);
      } else {
        expect((await rule.boundingBox())!.y, path).toBeGreaterThan((await page.getByTestId("result-note").boundingBox())!.y);
      }
      await expect(rule).toContainText("inden for 30 dage, kan du vælge et privathospital");
      await expect(rule).toContainText("ikke regionens gennemsnit");
      await expect(rule.getByRole("link", { name: "Sundheds- og Kirkeministeriet" })).toHaveAttribute("href", /skim\.dk/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(width);
    }
  });
}
