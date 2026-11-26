// Funnel pass 24.11.2026 (h): a shared result page previews with its own figure, not the generic question.
import { describe, expect, it } from "vitest";
import { DATA, latestRecords, nationalRecord, placeRegions } from "@/lib/data";
import { formatDays } from "@/lib/format";
import { ogCard } from "@/lib/og-card";
import { OG_IMAGES } from "@/lib/seo";
import { resultOgImages } from "@/lib/share";

const period = DATA.source.period.latestLabel;
const plain = (s: string) => s.replace(/ /g, " ");

describe("result page preview card", () => {
  it("region cards print the region's figure, the country's and the quarter, from the committed data", () => {
    for (const g of DATA.groups) {
      const national = nationalRecord(g.slug);
      for (const mine of latestRecords(g.slug)) {
        const r = placeRegions().find((x) => x.slug === mine.region)!;
        const card = ogCard(g.slug, r.slug);
        if (mine.waitDays === null) {
          expect(card, mine.id).toBeNull();
          continue;
        }
        expect(card!.path).toBe(`/og/${g.slug}/${r.slug}.png`);
        expect(card!.figure).toBe(formatDays(mine.waitDays));
        expect(plain(card!.context)).toBe(`${g.label}, ${r.name}, ${period}`);
        expect(card!.what).toBe("gennemsnitlig ventetid fra endt udredning til behandling for patienter bosat i regionen");
        expect(card!.compare).toBe(national.waitDays === null ? null : `Hele landet: ${formatDays(national.waitDays)}`);
        expect(card!.alt).toContain(`${r.name}, ${period}: ${formatDays(mine.waitDays)} i gennemsnit`);
        expect(card!.alt).toMatch(/Kilde: Sundhedsdatastyrelsen\.$/);
      }
    }
  });

  it("treatment cards print the national figure and the regions' range", () => {
    for (const g of DATA.groups) {
      const national = nationalRecord(g.slug);
      const card = ogCard(g.slug);
      if (national.waitDays === null) {
        expect(card).toBeNull();
        continue;
      }
      const waits = latestRecords(g.slug).map((r) => r.waitDays).filter((w): w is number => w !== null);
      expect(card!.path).toBe(`/og/${g.slug}.png`);
      expect(card!.figure).toBe(formatDays(national.waitDays));
      expect(plain(card!.context)).toBe(`${g.label}, hele landet, ${period}`);
      expect(card!.compare).toBe(`Regionerne: fra ${Math.min(...waits)} til ${formatDays(Math.max(...waits))}`);
      expect(ogCard(g.slug, "hele-landet")).toEqual(card);
    }
  });

  it("the quarter never splits across lines on the card", () => {
    const card = ogCard(DATA.groups[0].slug)!;
    expect(card.context.endsWith(period.replace(/ /g, " "))).toBe(true);
    expect(card.alt).not.toContain(" ");
  });

  it("an unknown page has no card, and the page metadata falls back to the generic image", () => {
    expect(ogCard("findes-ikke")).toBeNull();
    expect(ogCard(DATA.groups[0].slug, "aalborg")).toBeNull();
    expect(resultOgImages("findes-ikke")).toBe(OG_IMAGES);
    const g = DATA.groups[0];
    expect(resultOgImages(g.slug)).toEqual([{ url: `/og/${g.slug}.png`, width: 1200, height: 630, alt: ogCard(g.slug)!.alt }]);
  });
});
