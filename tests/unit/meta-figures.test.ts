// Funnel pass 22.11.2026 (d): search results and shared links carry the answer, dated by its quarter.
import { describe, expect, it } from "vitest";
import { DATA, latestRecords, makeRecord, nationalRecord, placeRegions } from "@/lib/data";
import { formatDays } from "@/lib/format";
import { groupMeta, regionMeta } from "@/lib/seo";

const period = DATA.source.period.latestLabel;
const blank = (r: ReturnType<typeof nationalRecord>) => ({ ...r, waitDays: null, courses: null });

describe("region page description", () => {
  it("names the region's figure and the national figure from the data, with the quarter", () => {
    for (const g of DATA.groups) {
      const national = nationalRecord(g.slug);
      for (const mine of latestRecords(g.slug)) {
        const r = placeRegions().find((x) => x.slug === mine.region)!;
        const d = regionMeta(g, r, period, { national, mine }).description;
        if (mine.waitDays === null) continue;
        expect(d, mine.id).toContain(`${r.name}, ${period}: ${formatDays(mine.waitDays)} i gennemsnit`);
        if (national.waitDays !== null) expect(d, mine.id).toContain(`hele landet ${formatDays(national.waitDays)}`);
        expect(d, mine.id).toMatch(/Kilde: Sundhedsdatastyrelsen\.$/);
        // v2 r2 cut 195-211 to about 150. The figure comes before the source, so even the longest (170, child and
        // adolescent psychiatry in the three longest region names) keeps the number if a result trims the end.
        expect(d.length, `${mine.id}: ${d}`).toBeLessThanOrEqual(170);
      }
    }
  });

  it("a missing figure is never written as a number; the old wording stays", () => {
    const g = DATA.groups[0];
    const r = placeRegions()[0];
    const mine = blank(makeRecord(DATA, g.slug, r.slug, DATA.quarters.length - 1));
    const d = regionMeta(g, r, period, { national: nationalRecord(g.slug), mine }).description;
    expect(d).toBe(regionMeta(g, r, period).description);
    expect(d).not.toMatch(/\d+ dag/);
    // A missing national figure drops only the national part.
    const d2 = regionMeta(g, r, period, { national: blank(nationalRecord(g.slug)), mine: latestRecords(g.slug)[0] }).description;
    expect(d2).not.toContain("hele landet");
    expect(d2).toMatch(/\d+ dage i gennemsnit\. Kilde/);
  });

  it("says 'ældre tal' when the static page carries the flag", () => {
    const g = DATA.groups[0];
    const r = placeRegions()[0];
    const d = regionMeta(g, r, period, { national: nationalRecord(g.slug), mine: latestRecords(g.slug)[0], stale: true }).description;
    expect(d).toContain(`${period} (ældre tal):`);
  });
});

describe("treatment page description", () => {
  it("names the national figure and the regional range from the data", () => {
    for (const g of DATA.groups) {
      const national = nationalRecord(g.slug);
      const regions = latestRecords(g.slug);
      const d = groupMeta(g, period, { national, regions }).description;
      const vals = regions.map((r) => r.waitDays).filter((v): v is number => v !== null);
      if (national.waitDays !== null) expect(d, g.slug).toContain(`hele landet ${formatDays(national.waitDays)}`);
      if (vals.length > 1) expect(d, g.slug).toContain(`regionerne fra ${Math.min(...vals)} til ${formatDays(Math.max(...vals))}`);
      expect(d, g.slug).toContain(period);
      expect(d, g.slug).not.toMatch(/sygehus på sygehus/);
      expect(d.length, `${g.slug}: ${d}`).toBeLessThanOrEqual(170);
    }
  });

  it("equal regional figures read as one figure, not 'fra 30 til 30 dage'", () => {
    const g = DATA.groups[0];
    const regions = latestRecords(g.slug).map((r) => ({ ...r, waitDays: 30 }));
    const d = groupMeta(g, period, { national: nationalRecord(g.slug), regions }).description;
    expect(d).toContain("alle regioner 30 dage");
    expect(d).not.toContain("fra 30 til");
  });

  it("with no published figure at all, keeps the old wording", () => {
    const g = DATA.groups[0];
    const d = groupMeta(g, period, { national: blank(nationalRecord(g.slug)), regions: latestRecords(g.slug).map(blank) }).description;
    expect(d).toBe(groupMeta(g, period).description);
  });
});
