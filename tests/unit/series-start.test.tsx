// Funnel pass 23.11.2026 (o): a group whose published series starts after the source period's first quarter says where
// its figures start, under its history table and on /metode, instead of a table that just stops in 2024.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HistoryBlock, seriesStart } from "@/components/History";
import { DATA, history, lateSeries } from "@/lib/data";
import type { ClientData, WaitRecord } from "@/lib/types";

const rec = (i: number, waitDays: number | null): WaitRecord => ({
  id: `g|r|${i}`, group: "g", region: "r", regionName: "Region R", placeName: "Region R", placeType: "bopaelsregion",
  quarter: `${i}`, periodLabel: `kvartal ${i}`, periodEnd: "2026-06-30", waitDays, courses: null, within30: null, unit: "dage", published: "", url: "",
});
const rows = (days: (number | null)[]) => days.map((d, i) => rec(i, d));
const all = DATA.quarters.length;
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

describe("seriesStart", () => {
  it("names the oldest quarter with a figure when older quarters are empty", () => {
    expect(seriesStart(rows([1, 2, 3, null, null]))?.periodLabel).toBe("kvartal 2");
  });
  it("is null when the oldest quarter passed in has a figure", () => {
    expect(seriesStart(rows([1, null, 3]))).toBeNull();
  });
  it("counts the region column too", () => {
    expect(seriesStart(rows([1, null, null]), rows([1, null, 30]))).toBeNull();
    expect(seriesStart(rows([1, 2, null]), rows([1, null, null]))?.periodLabel).toBe("kvartal 1");
  });
  it("is null for a series with no figure at all", () => {
    expect(seriesStart(rows([null, null]))).toBeNull();
  });
});

describe("lateSeries", () => {
  it("in the committed data: børne- og ungdomspsykiatri starts late, and its empty rows are within /metode's 'ikke offentliggjort'", () => {
    const late = lateSeries().filter((l) => l.group.slug === "boerne-og-ungdomspsykiatri");
    expect(late).toHaveLength(1);
    const first = DATA.quarters.findIndex((q) => q.code === late[0].first.code);
    expect(first).toBeGreaterThan(0);
    // Every place is empty before the first quarter and the first quarter has a figure somewhere.
    for (const cells of Object.values(DATA.values["boerne-og-ungdomspsykiatri"])) {
      expect(cells.slice(0, first).every((c) => c[0] === null)).toBe(true);
    }
    expect(late[0].emptyRows).toBe(first * DATA.regions.length);
    expect(late[0].emptyRows).toBeLessThanOrEqual(DATA.source.rows.missing);
  });
  it("leaves out a group whose series reaches the first quarter, and one with no figure at all", () => {
    const data = {
      ...DATA,
      groups: [{ ...DATA.groups[0], slug: "a" }, { ...DATA.groups[0], slug: "b" }, { ...DATA.groups[0], slug: "c" }],
      quarters: DATA.quarters.slice(0, 3),
      values: { a: { x: [[1, 1], [2, 2], [3, 3]] }, b: { x: [[null, null], [null, null], [5, 5]], y: [[null, null], [4, 4], [5, 5]] }, c: { x: [[null, null], [null, null], [null, null]] } },
    } as unknown as ClientData;
    expect(lateSeries(data).map((l) => [l.group.slug, l.first.code, l.emptyRows])).toEqual([["b", DATA.quarters[1].code, 2]]);
  });
});

describe("HistoryBlock says where the figures start", () => {
  it("børne- og ungdomspsykiatri, treatment and region page: one line, with the first quarter", () => {
    const first = lateSeries().find((l) => l.group.slug === "boerne-og-ungdomspsykiatri")!.first.label;
    for (const region of [undefined, { name: "Region Hovedstaden", rows: history("boerne-og-ungdomspsykiatri", "hovedstaden", all) }]) {
      const html = renderToStaticMarkup(<HistoryBlock national={history("boerne-og-ungdomspsykiatri", "hele-landet", all)} region={region} headingId="h" testId="t" />);
      expect(html.match(/data-testid="history-start"/g)).toHaveLength(1);
      expect(text(html)).toContain(`Ingen ældre tal: Sundhedsdatastyrelsen har ikke offentliggjort tal for denne behandling før ${first}.`);
    }
  });
  it("no line where the series reaches the source period's first quarter", () => {
    const html = renderToStaticMarkup(
      <HistoryBlock national={history("kunstig-hofte", "hele-landet", all)} region={{ name: "Region Syddanmark", rows: history("kunstig-hofte", "syddanmark", all) }} headingId="h" testId="t" />,
    );
    expect(html).not.toContain("history-start");
  });
});
