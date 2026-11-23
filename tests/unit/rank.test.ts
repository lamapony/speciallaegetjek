import { describe, expect, it } from "vitest";
import { DATA, latestRecords, makeRecord, nationalRecord } from "@/lib/data";
import { filterRecords, rankRecords, spread } from "@/lib/rank";
import type { WaitRecord } from "@/lib/types";

const rec = (region: string, regionName: string, waitDays: number | null): WaitRecord => ({
  id: `g|${region}|2K26`, group: "g", region, regionName, placeName: `Patienter bosat i ${regionName}`, placeType: "bopaelsregion",
  quarter: "2K26", periodLabel: "2. kvartal 2026", periodEnd: "2026-06-30", waitDays, courses: waitDays === null ? null : 10,
  within30: null, unit: "dage", published: "2026-09-11", url: "https://example.org",
});

describe("ranking", () => {
  it("shortest first, ties share a rank and sort by name, missing last and unranked", () => {
    const out = rankRecords([
      rec("sj", "Region Sjælland", 40),
      rec("ho", "Region Hovedstaden", null),
      rec("sy", "Region Syddanmark", 25),
      rec("mi", "Region Midtjylland", 40),
      rec("no", "Region Nordjylland", 0),
    ]);
    expect(out.map((r) => [r.record.region, r.rank])).toEqual([
      ["no", 1], ["sy", 2], ["mi", 3], ["sj", 3], ["ho", null],
    ]);
  });
  it("zero is a real value, null is not zero", () => {
    const out = rankRecords([rec("a", "A", null), rec("b", "B", 0)]);
    expect(out[0].record.region).toBe("b");
    expect(out[1].rank).toBeNull();
  });
  it("stable: input order does not matter", () => {
    const xs = [rec("a", "Region A", 5), rec("b", "Region B", 5), rec("c", "Region C", null), rec("d", "Region D", 1)];
    const ids = rankRecords(xs).map((r) => r.record.id);
    expect(rankRecords([...xs].reverse()).map((r) => r.record.id)).toEqual(ids);
  });
  it("filters by group and region, never returns the national row", () => {
    const all = [...latestRecords("kunstig-hofte"), nationalRecord("kunstig-hofte"), ...latestRecords("brok")];
    expect(filterRecords(all, { group: "kunstig-hofte", region: "hele-landet" })).toHaveLength(5);
    const one = filterRecords(all, { group: "kunstig-hofte", region: "syddanmark" });
    expect(one.map((r) => r.region)).toEqual(["syddanmark"]);
  });
  it("spread on a pinned fixture: Q2 2026 kunstig hofte as published 11 Sep 2026", () => {
    // Copied from data/waits.json (edition "Ventetid til behandling 2 kvartal 2026"), so a new quarter does not move it.
    const q2 = [
      rec("hovedstaden", "Region Hovedstaden", 44),
      rec("midtjylland", "Region Midtjylland", 37),
      rec("nordjylland", "Region Nordjylland", 20),
      rec("sjaelland", "Region Sjælland", 39),
      rec("syddanmark", "Region Syddanmark", 53),
    ];
    const s = spread(q2);
    expect(s.n).toBe(5);
    expect(s.shortest?.region).toBe("nordjylland");
    expect(s.shortest?.waitDays).toBe(20);
    expect(s.longest?.region).toBe("syddanmark");
    expect(s.longest?.waitDays).toBe(53);
    expect(s.median).toBe(39);
    expect(spread([rec("a", "A", 1), rec("b", "B", 2)]).median).toBe(1.5);
    expect(spread([rec("a", "A", null)])).toEqual({ n: 0, shortest: null, longest: null, median: null });
  });
  it("spread on the latest real quarter is consistent with the records, whatever the quarter", () => {
    const latest = latestRecords("kunstig-hofte");
    const values = latest.map((r) => r.waitDays).filter((v): v is number => v !== null);
    const s = spread(latest);
    expect(s.n).toBe(values.length);
    if (values.length) {
      expect(s.shortest?.waitDays).toBe(Math.min(...values));
      expect(s.longest?.waitDays).toBe(Math.max(...values));
    }
  });
  it("records carry place, date and official link", () => {
    const r = makeRecord(DATA, "somatik", "hovedstaden", DATA.quarters.length - 1);
    expect(r).toMatchObject({ placeName: "Patienter bosat i Region Hovedstaden", unit: "dage", published: DATA.source.published });
    expect(r.url).toBe(DATA.source.pageUrl);
  });
});
