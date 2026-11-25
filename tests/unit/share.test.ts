// Funnel pass 23.11.2026 (g): "Send tallene til en anden" sends the result page with the text its preview shows.
import { describe, expect, it } from "vitest";
import { DATA, latestRecords, nationalRecord, placeRegions } from "@/lib/data";
import { groupMeta, groupPath, regionMeta, regionPath } from "@/lib/seo";
import { pageMeta } from "@/lib/share";
import { isStale } from "@/lib/stale";

const period = DATA.source.period.latestLabel;
const stale = isStale(DATA.source.period.latestEnd, new Date(DATA.source.fetchedAt));

describe("pageMeta", () => {
  it("is the treatment page's own address, title and description for no region or 'hele-landet'", () => {
    for (const g of DATA.groups) {
      const want = { path: groupPath(g), ...groupMeta(g, period, { national: nationalRecord(g.slug), regions: latestRecords(g.slug), stale }) };
      expect(pageMeta(g.slug)).toEqual(want);
      expect(pageMeta(g.slug, "hele-landet")).toEqual(want);
    }
  });

  it("is the region page's own address, title and description for every treatment and region", () => {
    for (const g of DATA.groups) {
      for (const r of placeRegions()) {
        const mine = latestRecords(g.slug).find((x) => x.region === r.slug);
        expect(pageMeta(g.slug, r.slug)).toEqual({ path: regionPath(g, r), ...regionMeta(g, r, period, { national: nationalRecord(g.slug), mine, stale }) });
      }
    }
  });

  it("returns null for an unknown treatment or region instead of a guess", () => {
    expect(pageMeta("findes-ikke")).toBeNull();
    expect(pageMeta(DATA.groups[0].slug, "aalborg")).toBeNull();
  });
});
