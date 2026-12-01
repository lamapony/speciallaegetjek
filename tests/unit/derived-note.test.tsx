// Pins polish pass 30.11.2026 c: every answer page whose source line begins "Egne beregninger" says in its own note
// which figures are our own calculations (the 30-day share, and on treatment pages the median) vs Sundhedsdatastyrelsen's
// published waits, and clarifies that the 30-day share does not measure compliance with udvidet frit sygehusvalg.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DerivedFiguresNote, derivedKind, MeaningBox, ResultNote } from "@/components/InfoBlocks";
import { DATA } from "@/lib/data";

const text = (html: string) => html.replace(/<\/p>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const paragraphs = (html: string) => [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]));

const SHARE_NOTE =
  "Andelen med højst 30 dages ventetid er vores egen beregning ud fra Sundhedsdatastyrelsens tal for »0-30 dage«; " +
  "ventetiderne er gengivet, som de er offentliggjort. Andelen viser ikke, om fristen i udvidet frit sygehusvalg blev overholdt.";
const SHARE_AND_MEDIAN_NOTE =
  "Andelen med højst 30 dages ventetid og medianen er vores egne beregninger ud fra Sundhedsdatastyrelsens tal; " +
  "ventetiderne er gengivet, som de er offentliggjort. Andelen viser ikke, om fristen i udvidet frit sygehusvalg blev overholdt.";
const MEDIAN_NOTE =
  "Medianen er vores egen beregning ud fra regionernes gennemsnit; ventetiderne er gengivet, som de er offentliggjort.";

describe("derivedKind", () => {
  it("picks the exact combination of derived figures shown in the block", () => {
    expect(derivedKind(true, true)).toBe("share-and-median");
    expect(derivedKind(true, false)).toBe("share");
    expect(derivedKind(true)).toBe("share");
    expect(derivedKind(false, true)).toBe("median");
    expect(derivedKind(false, false)).toBeUndefined();
    expect(derivedKind(false)).toBeUndefined();
  });
});

describe("DerivedFiguresNote", () => {
  it("renders the share note with keep-together spans and plain Danish quotes", () => {
    const html = renderToStaticMarkup(<DerivedFiguresNote kind="share" />);
    expect(text(html)).toBe(SHARE_NOTE);
    expect(html).toContain('<span class="keep">30 dages</span>');
    expect(html).toContain('<span class="keep">»0-30 dage«</span>');
    expect(html).not.toMatch(/offentlig\w*\s+sygehus/i);
  });

  it("renders the share-and-median note for treatment pages", () => {
    const html = renderToStaticMarkup(<DerivedFiguresNote kind="share-and-median" />);
    expect(text(html)).toBe(SHARE_AND_MEDIAN_NOTE);
    expect(html).toContain('<span class="keep">30 dages</span>');
    expect(html).not.toMatch(/offentlig\w*\s+sygehus/i);
  });

  it("renders the median-only fallback without mentioning an absent 30-day share", () => {
    const html = renderToStaticMarkup(<DerivedFiguresNote kind="median" />);
    expect(text(html)).toBe(MEDIAN_NOTE);
    expect(html).not.toContain("30 dages");
  });
});

describe("ResultNote with derived", () => {
  it("omits derived-note when no derived figure is shown", () => {
    const html = renderToStaticMarkup(<ResultNote />);
    expect(html).not.toContain('data-testid="derived-note"');
    expect(paragraphs(html)).toHaveLength(3);
  });

  it("places the share note as its own short paragraph between clock definition and 0-day caution on region pages", () => {
    const html = renderToStaticMarkup(<ResultNote derived="share" />);
    const ps = paragraphs(html);
    expect(ps).toHaveLength(4);
    expect(ps[1]).toMatch(/^Tallet gælder planlagte.*endt udredning er ikke med\.$/);
    expect(ps[2]).toBe(SHARE_NOTE);
    expect(ps[3]).toMatch(/^Gennemsnittet omfatter også.*Sådan er tallene opgjort\.$/);
    expect(html).toContain('<p data-testid="derived-note">');
  });

  it("names both the 30-day share and the median on treatment pages", () => {
    const html = renderToStaticMarkup(<ResultNote lead={<>Gloss.</>} derived="share-and-median" />);
    const ps = paragraphs(html);
    expect(ps).toHaveLength(5);
    expect(ps[3]).toBe(SHARE_AND_MEDIAN_NOTE);
  });
});

describe("MeaningBox on home", () => {
  it("explains the 30-day share and links /metode ('Sådan er tallene opgjort')", () => {
    const html = renderToStaticMarkup(<MeaningBox source={DATA.source} />);
    expect(html).toContain('<p data-testid="derived-note">');
    expect(text(html)).toContain(SHARE_NOTE);
    expect(html).toContain('<a href="/metode">Sådan er tallene opgjort</a>');
    const t = text(html);
    expect(t.indexOf(SHARE_NOTE)).toBeGreaterThan(t.indexOf("Ventetiden regnes fra"));
    expect(t.indexOf(SHARE_NOTE)).toBeLessThan(t.indexOf("Regionen er den region"));
  });

  it("omits derived-note when showDerived is false", () => {
    const html = renderToStaticMarkup(<MeaningBox source={DATA.source} showDerived={false} />);
    expect(html).not.toContain('data-testid="derived-note"');
    expect(html).toContain('<a href="/metode">Sådan er tallene opgjort</a>');
  });
});
