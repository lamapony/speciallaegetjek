// Pins funnel pass 25.11.2026 a: the note under the result is short paragraphs, one point each, with the same words.
// Each earlier pass added a sentence to one muted paragraph, which grew to 15 to 24 lines on a phone.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ResultNote } from "@/components/InfoBlocks";

const text = (html: string) => html.replace(/<\/p>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const paragraphs = (html: string) => [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]));

// The note's words before the split (funnel pass 24.11.2026 r), joined: nothing may be dropped or reworded.
const BEFORE =
  "Regionen er patientens bopælsregion, ikke sygehusets, og tallet er afsluttet ventetid, ikke en forventning til, hvor " +
  "længe du skal vente. Tallet gælder planlagte, ikke akutte forløb, som det offentlige betaler. Forløb med mere end 2 " +
  "års ventetid er ikke med. Ventetiden regnes fra, at patienten er færdigudredt, til behandlingen begynder, så tiden " +
  "fra henvisning til endt udredning er ikke med. Gennemsnittet omfatter også forløb med 0 dages ventetid, typisk " +
  "patienter, der udredes og begynder behandling samme dag. Regionerne registrerer de forløb forskelligt, så " +
  "Sundhedsdatastyrelsen opfordrer til ekstra varsomhed ved sammenligning mellem regioner. Sådan er tallene opgjort.";

describe("the result note in short paragraphs", () => {
  it("keeps every word of the one-paragraph note, in the same order", () => {
    expect(text(renderToStaticMarkup(<ResultNote />))).toBe(BEFORE);
  });

  it("splits it in three: where and what, which courses and when the clock runs, the caution with the /metode link", () => {
    const html = renderToStaticMarkup(<ResultNote />);
    const ps = paragraphs(html);
    expect(ps).toHaveLength(3);
    expect(ps[0]).toMatch(/^Regionen er patientens bopælsregion.*skal vente\.$/);
    expect(ps[1]).toMatch(/^Tallet gælder planlagte.*endt udredning er ikke med\.$/);
    expect(ps[2]).toMatch(/^Gennemsnittet omfatter også.*Sådan er tallene opgjort\.$/);
    expect(html).toContain('<a href="/metode">Sådan er tallene opgjort</a>');
    expect(html).toMatch(/^<div [^>]*data-testid="result-note"/);
  });

  it("puts a lead in its own first paragraph, and prints no empty paragraph without one", () => {
    const withLead = renderToStaticMarkup(<ResultNote lead={<>Tallet er et gennemsnit for mange slags forløb.</>} />);
    expect(paragraphs(withLead)[0]).toBe("Tallet er et gennemsnit for mange slags forløb.");
    expect(paragraphs(withLead)).toHaveLength(4);
    const both = renderToStaticMarkup(<ResultNote lead={<>Gloss.</>} mix={<>Mix.</>} />);
    expect(paragraphs(both).slice(0, 2)).toEqual(["Gloss.", "Mix."]);
    const without = renderToStaticMarkup(<ResultNote />);
    expect(without).not.toContain("result-note-lead");
    expect(without).not.toContain("result-note-mix");
    expect(without).not.toMatch(/<p[^>]*><\/p>/);
  });
});
