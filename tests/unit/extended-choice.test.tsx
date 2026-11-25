// Funnel pass 23.11.2026 (c): the next-step block names the 30-day rule for udvidet frit sygehusvalg, with its source.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RightsBox } from "@/components/InfoBlocks";
import { CONSTANTS, EXTENDED_CHOICE_DAYS, LINKS } from "@/lib/constants";

const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

describe("RightsBox: udvidet frit sygehusvalg", () => {
  const html = renderToStaticMarkup(<RightsBox />);

  it("says the deadline from the constant, that it is about the reader's own course, and links the ministry", () => {
    const t = text(html);
    expect(t).toContain(`inden for ${EXTENDED_CHOICE_DAYS.value} dage, kan du vælge et privathospital, som regionerne har aftale med`);
    expect(t).toContain("Det hedder udvidet frit sygehusvalg.");
    expect(t).toContain("Fristen gælder dit eget forløb, ikke regionens gennemsnit.");
    expect(html).toContain(`href="${LINKS.extendedHospitalChoice}"`);
    expect(LINKS.extendedHospitalChoice).toMatch(/^https:\/\/www\.skim\.dk\//);
  });

  it("keeps both existing links (borger.dk and Mit Sygehusvalg)", () => {
    expect(html).toContain(`href="${LINKS.fritSygehusvalg}"`);
    expect(html).toContain(`href="${LINKS.mitSygehusvalg}"`);
  });

  it("the deadline is a listed constant with source and date, so /metode shows it", () => {
    expect(CONSTANTS).toContain(EXTENDED_CHOICE_DAYS);
    expect(EXTENDED_CHOICE_DAYS.value).toBe(30);
    expect(EXTENDED_CHOICE_DAYS.verifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
