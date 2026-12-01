// Funnel pass 23.11.2026 (f): the history shows every quarter the data has. The table keeps the last eight; older
// quarters sit in a closed disclosure, cut where no column has a figure any more.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HistoryBlock, RECENT_QUARTERS, olderRows } from "@/components/History";
import { DATA, history } from "@/lib/data";
import type { WaitRecord } from "@/lib/types";

const rec = (i: number, waitDays: number | null): WaitRecord => ({
  id: `g|r|${i}`, group: "g", region: "r", regionName: "Region R", placeName: "Region R", placeType: "bopaelsregion",
  quarter: `${i}`, periodLabel: `kvartal ${i}`, periodEnd: "2026-06-30", waitDays, courses: null, within30: null, unit: "dage", published: "", url: "",
});
const rows = (days: (number | null)[]) => days.map((d, i) => rec(i, d));
const all = DATA.quarters.length;

describe("olderRows", () => {
  it("returns the quarters after the recent eight, newest first", () => {
    const n = rows([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(olderRows(n).national.map((r) => r.waitDays)).toEqual([9, 10, 11]);
  });
  it("cuts the oldest quarters while no column has a figure, but keeps a gap inside the series", () => {
    const n = rows([1, 2, 3, 4, 5, 6, 7, 8, 9, null, 11, null, null]);
    expect(olderRows(n).national.map((r) => r.waitDays)).toEqual([9, null, 11]);
  });
  it("keeps a quarter where only the region column has a figure", () => {
    const n = rows([1, 2, 3, 4, 5, 6, 7, 8, null, null]);
    const r = rows([1, 2, 3, 4, 5, 6, 7, 8, null, 40]);
    const o = olderRows(n, r);
    expect(o.national).toHaveLength(2);
    expect(o.region?.map((x) => x.waitDays)).toEqual([null, 40]);
  });
  it("is empty with eight quarters or fewer", () => {
    expect(olderRows(rows([1, 2, 3])).national).toEqual([]);
  });
});

describe("HistoryBlock with the committed data", () => {
  it("region page: eight rows in the table, every older quarter in a closed disclosure named by its first and last quarter", () => {
    const html = renderToStaticMarkup(
      <HistoryBlock national={history("kunstig-hofte", "hele-landet", all)} region={{ name: "Region Syddanmark", rows: history("kunstig-hofte", "syddanmark", all) }} headingId="h" testId="t" />,
    );
    expect(html.match(/data-testid="history-row"/g)).toHaveLength(RECENT_QUARTERS);
    expect(html.match(/data-testid="history-row-older"/g)).toHaveLength(all - RECENT_QUARTERS);
    expect(html).toContain('<details class="mt-1" data-testid="history-older">');
    expect(html).not.toMatch(/<details[^>]*\sopen/);
    const summary = html.match(/<summary[^>]*>([\s\S]*?)<\/summary>/)![1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
    expect(summary).toBe(`Ældre kvartaler: ${DATA.quarters[0].label} til ${DATA.quarters[all - 1 - RECENT_QUARTERS].label}`);
    // The oldest committed figure is on the page.
    expect(html).toContain(`data-record-id="kunstig-hofte|syddanmark|${DATA.quarters[0].code}"`);
  });
  it("no disclosure where the publisher's series is no longer than the table (børne- og ungdomspsykiatri)", () => {
    const html = renderToStaticMarkup(<HistoryBlock national={history("boerne-og-ungdomspsykiatri", "hele-landet", all)} headingId="h" testId="t" />);
    expect(html.match(/data-testid="history-row"/g)).toHaveLength(RECENT_QUARTERS);
    expect(html).not.toContain("history-older");
    expect(html).not.toContain("Ikke offentliggjort");
  });
});
