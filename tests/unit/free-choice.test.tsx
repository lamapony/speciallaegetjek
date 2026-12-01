// Funnel pass 23.11.2026 (i): the next step says a referred patient may choose any of the regions' hospitals, in another region
// too (frit sygehusvalg), before the 30-day private-hospital rule.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FreeChoiceRule, RightsBox } from "@/components/InfoBlocks";
import { LINKS } from "@/lib/constants";

const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

describe("FreeChoiceRule: frit sygehusvalg", () => {
  const html = renderToStaticMarkup(<FreeChoiceRule />);
  const t = text(html);

  it("says the reader may choose a public hospital in another region, and how", () => {
    expect(t).toContain("Når du er henvist, kan du som udgangspunkt vælge mellem regionernes sygehuse i hele landet, også i en anden region.");
    expect(t).toContain("Det hedder frit sygehusvalg.");
    expect(t).toContain("Bed din læge om at henvise dig til det sygehus, du vælger.");
    expect(t).toContain("Transporten betaler du som hovedregel selv.");
  });

  it("names its sources: the ministry and borger.dk", () => {
    expect(html).toContain(`href="${LINKS.extendedHospitalChoice}"`);
    expect(html).toContain(`href="${LINKS.fritSygehusvalg}"`);
    expect(t).toContain("Kilde: Sundheds- og Kirkeministeriet og borger.dk.");
  });

  it("prints no number: the rule has no deadline, and the region figures are not hospital waits", () => {
    expect(t).not.toMatch(/\d/);
  });
});

describe("RightsBox order", () => {
  it("free choice comes before the 30-day rule; the side-column variant has neither", () => {
    const html = renderToStaticMarkup(<RightsBox />);
    expect(html.indexOf('data-testid="free-choice"')).toBeGreaterThan(-1);
    expect(html.indexOf('data-testid="free-choice"')).toBeLessThan(html.indexOf('data-testid="extended-choice"'));
    const rail = renderToStaticMarkup(<RightsBox rule={false} />);
    expect(rail).not.toContain('data-testid="free-choice"');
    expect(rail).not.toContain('data-testid="extended-choice"');
  });
});
