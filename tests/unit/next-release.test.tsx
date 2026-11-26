// Pins funnel pass 24.11.2026 a: the next planned edition is read from Sundhedsdatabankens udgivelseskalender with the
// data, not kept by hand in constants.ts, so the source line's "Næste udgivelse" cue survives the December edition.
import { readFileSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PLANNED, releaseState } from "@/components/NextRelease";
import { SourceLine } from "@/components/SourceLine";
import { CONSTANTS } from "@/lib/constants";
import { DATA } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { diffManifests, summary } from "../../scripts/data-changes.mjs";
import { findNextRelease, keepNextRelease } from "../../scripts/fetch-waits.mjs";

const root = path.resolve(__dirname, "../..");
const config = JSON.parse(readFileSync(path.join(root, "config/sources.json"), "utf8")).fetch.realisedWaits;
const manifest = JSON.parse(readFileSync(path.join(root, "data/manifest.json"), "utf8"));
const OPTS = { pageUrl: config.pageUrl as string, dataset: config.dataset as string, after: "2026-09-11" };

// Rows in the calendar's own markup (checked live on 24.11.2026): cells carry data-header, the link cell does not.
const row = (date: string, title: string, period: string, href: string) =>
  `<tr><td data-header='Udgivelsesdato'><span>${date}</span></td><td data-header='Opgørelse'><span>${title}</span></td>` +
  `<td data-header='Opdateret til og med'><span>${period}</span></td><td><a href="${href}">${href.replace(/^https:\/\//, "")}</a></td></tr>`;
const calendar = (...rows: string[]) =>
  `<table class="tableModule"><thead><tr><th data-column-key='Udgivelsesdato'>Udgivelsesdato</th><th>Opgørelse</th></tr></thead><tbody>${rows.join("")}</tbody></table>`;
const OTHER = "https://sundhedsdatabank.dk/behandling-og-pleje/udredningsret-menu/udredningsret-paa-sygehus";

describe("findNextRelease (scripts/fetch-waits.mjs)", () => {
  it("takes this dataset's row by its link, not another dataset's row on the same day", () => {
    const html = calendar(
      row("11-12-2026", "Overholdelse af udredningsret på sygehuse", "3. kvartal 2026", OTHER),
      row("11-12-2026", "Ventetid til behandling på sygehus", "3. kvartal 2026", config.pageUrl),
    );
    expect(findNextRelease(html, OPTS)).toEqual({ date: "2026-12-11", period: "3. kvartal 2026" });
  });
  it("also knows the row by the dataset's name when the link moved (Digital Sundhed Danmark, 1 December 2026)", () => {
    const html = calendar(row("12-03-2027", "Ventetid til behandling på sygehus", "4. kvartal 2026", "https://digitalsundhed.example/ventetid"));
    expect(findNextRelease(html, OPTS)).toEqual({ date: "2027-03-12", period: "4. kvartal 2026" });
  });
  it("skips an edition that is not after the one just fetched, and picks the earliest one after it", () => {
    const html = calendar(
      row("12-03-2027", "Ventetid til behandling på sygehus", "4. kvartal 2026", config.pageUrl),
      row("11-09-2026", "Ventetid til behandling på sygehus", "2. kvartal 2026", config.pageUrl),
      row("11-12-2026", "Ventetid til behandling på sygehus", "3. kvartal 2026", `${config.pageUrl}/`),
    );
    expect(findNextRelease(html, OPTS)?.date).toBe("2026-12-11");
    expect(findNextRelease(html, { ...OPTS, after: "2026-12-11" })?.date).toBe("2027-03-12");
  });
  it("returns null when the calendar lists nothing for the dataset, never a guess", () => {
    expect(findNextRelease(calendar(row("11-12-2026", "Medicinprisindeks", "oktober 2026", OTHER)), OPTS)).toBeNull();
    expect(findNextRelease(calendar(row("snart", "Ventetid til behandling på sygehus", "", config.pageUrl)), OPTS)).toBeNull();
  });
  it("fails loudly when the calendar table is gone, so a new layout is not read as 'nothing planned'", () => {
    expect(() => findNextRelease("<html><body>Siden er flyttet</body></html>", OPTS)).toThrow(/Udgivelsesdato/);
  });
  it("keeps the committed date when the calendar cannot be read, only while it is still ahead of the edition", () => {
    const prev = { date: "2026-12-11", period: "3. kvartal 2026", checkedAt: "2026-11-24T00:00:00Z" };
    expect(keepNextRelease(prev, "2026-09-11")).toBe(prev);
    expect(keepNextRelease(prev, "2026-12-11")).toBeNull();
    expect(keepNextRelease(null, "2026-09-11")).toBeNull();
  });
});

describe("the weekly refresh opens a PR when the planned date changes", () => {
  const base = { id: "x", sha256: "1", period: { latest: "2K26" }, published: "2026-09-11", edition: "E2", rows: { total: 1 } };
  it("a moved or newly announced date is a change; a new check time alone is not", () => {
    const a = { sources: [{ ...base, nextRelease: { date: "2026-12-11", checkedAt: "a" } }] };
    expect(diffManifests(a, { sources: [{ ...base, nextRelease: { date: "2026-12-11", checkedAt: "b" } }] })).toEqual([]);
    const moved = diffManifests(a, { sources: [{ ...base, nextRelease: { date: "2026-12-18", checkedAt: "b" } }] });
    expect(moved[0].kind).toBe("changed");
    expect(summary(moved)).toContain("næste udgivelse 2026-12-18");
    const dropped = diffManifests(a, { sources: [{ ...base, nextRelease: null }] });
    expect(summary(dropped)).toContain("næste udgivelse ikke annonceret");
  });
});

describe("committed data and the pages", () => {
  it("the manifest carries the calendar's date, after the edition, and the client data passes it on unchanged", () => {
    const next = manifest.sources[0].nextRelease;
    expect(next).not.toBeUndefined();
    if (next === null) return;
    expect(next.date > manifest.sources[0].published).toBe(true);
    expect(next.calendarUrl).toBe(config.calendarUrl);
    expect(DATA.source.nextRelease).toEqual({ date: next.date, period: next.period, checkedAt: next.checkedAt });
    expect(PLANNED).toBe(next.date);
  });
  it("the source line prints the calendar's date; with no date it says nothing about a next edition", () => {
    const html = renderToStaticMarkup(<SourceLine source={DATA.source} />);
    if (PLANNED) expect(html).toContain(formatDate(PLANNED));
    expect(releaseState("2026-09-11", new Date("2026-12-01T09:00:00Z"), null)).toBe("none");
  });
  it("is no longer a hand-kept constant on /metode's list", () => {
    expect(CONSTANTS.some((c) => /udgivelse/i.test(c.label))).toBe(false);
  });
});
