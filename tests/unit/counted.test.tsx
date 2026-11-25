// Pins funnel pass 24.11.2026 r: the answer says which courses it counts. Sundhedsdatastyrelsen counts "et planlagt
// (ikke-akut) og offentligt finansieret behandlingsforløb" and leaves out "forløb over 730 kalenderdage (2 år)" (Excel,
// "Dokumentation"). Only /metode said so; the result note on 60 pages and home's "Hvad betyder tallet?" did not.
import { readFileSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MeaningBox, ResultNote, CountedCourses } from "@/components/InfoBlocks";
import { DATA } from "@/lib/data";

const root = path.resolve(__dirname, "../..");
const manifest = JSON.parse(readFileSync(path.join(root, "data/manifest.json"), "utf8"));
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const SCOPE = "Tallet gælder planlagte, ikke akutte forløb, som det offentlige betaler. Forløb med mere end 2 års ventetid er ikke med.";

describe("which courses the figure counts", () => {
  it("rests on the publisher's two sentences in the committed edition", () => {
    const def = manifest.sources[0].definition;
    expect(def.planned).toContain("planlagt (ikke-akut) og offentligt finansieret");
    expect(def.scope).toContain("ekskl. forløb over 730 kalenderdage (2 år)");
  });
  it("is two plain sentences, with '2 års' kept together", () => {
    const html = renderToStaticMarkup(<CountedCourses />);
    expect(text(html)).toBe(SCOPE);
    expect(html).toContain('<span class="keep">2 års</span>');
  });
  it("the result note says it right after 'not your expected wait', before when the clock runs", () => {
    // The note is short paragraphs since funnel pass 25.11.2026 a; a paragraph break reads as a space.
    const t = text(renderToStaticMarkup(<ResultNote />).replace(/<\/p>/g, " "));
    expect(t).toContain(`ikke en forventning til, hvor længe du skal vente. ${SCOPE} Ventetiden regnes fra`);
    expect(t.split("planlagte").length - 1).toBe(1);
  });
  it("home's 'Hvad betyder tallet?' says it in its own paragraph after the first", () => {
    const html = renderToStaticMarkup(<MeaningBox source={DATA.source} />);
    expect(html).toMatch(/<p data-testid="counted">/);
    const t = text(html);
    expect(t.indexOf(SCOPE)).toBeGreaterThan(t.indexOf("ikke en forventning til, hvor længe du skal vente."));
    expect(t.indexOf(SCOPE)).toBeLessThan(t.indexOf("Ventetiden regnes fra"));
  });
});
