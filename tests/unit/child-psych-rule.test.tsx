// Funnel pass 24.11.2026 (e): børne- og ungdomspsykiatri has its own deadlines since 1 January 2026 (lov nr. 1762 af
// 29. december 2025, sundhedsloven § 82 b, stk. 3, and § 87, stk. 6). Its pages print that rule, not the 30 days.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HomeExtendedChoiceRule } from "@/components/HomeExtendedChoiceRule";
import { ExtendedChoiceRule, RightsBox } from "@/components/InfoBlocks";
import { CHILD_PSYCH_DEADLINES, CONSTANTS, EXTENDED_CHOICE_DAYS, LINKS } from "@/lib/constants";
import { DATA } from "@/lib/data";

const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
const CHILD = "boerne-og-ungdomspsykiatri";

describe("CHILD_PSYCH_DEADLINES", () => {
  it("is the law's 1 and 2 months for referrals from 1 January 2026, for a group the data has", () => {
    expect(CHILD_PSYCH_DEADLINES.value).toEqual({ group: CHILD, startMonths: 1, treatMonths: 2, referredFrom: "2026-01-01" });
    expect(DATA.groups.map((g) => g.slug)).toContain(CHILD_PSYCH_DEADLINES.value.group);
  });

  it("links the law on retsinformation and is listed with its date, so /metode shows it", () => {
    expect(CHILD_PSYCH_DEADLINES.sourceUrl).toBe(LINKS.childPsychRight);
    expect(LINKS.childPsychRight).toBe("https://www.retsinformation.dk/eli/lta/2025/1762");
    expect(CHILD_PSYCH_DEADLINES.source).toContain("Lov nr. 1762 af 29. december 2025");
    expect(CONSTANTS).toContain(CHILD_PSYCH_DEADLINES);
    expect(CHILD_PSYCH_DEADLINES.verifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("ExtendedChoiceRule by treatment", () => {
  it("børne- og ungdomspsykiatri: the child rule from the referral, the reader's own course, the law as source; no 30 days", () => {
    const html = renderToStaticMarkup(<ExtendedChoiceRule group={CHILD} />);
    const t = text(html);
    expect(t).toContain("Er dit barn henvist til børne- og ungdomspsykiatrien, gælder andre frister.");
    expect(t).toContain("Kan regionen ikke begynde udredningen inden for 1 måned, eller ikke udrede færdigt og begynde behandlingen inden for 2 måneder efter henvisningen, kan I vælge et privathospital, som regionerne har aftale med.");
    expect(t).toContain("Det hedder udvidet frit sygehusvalg.");
    expect(t).toContain("Fristerne regnes fra henvisningen og gælder dit barns eget forløb, ikke regionens gennemsnit.");
    expect(t).toContain("De gælder for henvisninger fra 1. januar 2026.");
    expect(html).toContain(`href="${LINKS.childPsychRight}"`);
    expect(t).not.toContain(`${EXTENDED_CHOICE_DAYS.value} dage`);
    expect(html).not.toContain(`href="${LINKS.extendedHospitalChoice}"`);
    expect(html).not.toContain("child-psych-rule");
  });

  it("every other treatment keeps the 30-day rule and adds nothing", () => {
    for (const g of DATA.groups.filter((x) => x.slug !== CHILD)) {
      const html = renderToStaticMarkup(<ExtendedChoiceRule group={g.slug} />);
      expect(text(html), g.slug).toContain(`inden for ${EXTENDED_CHOICE_DAYS.value} dage, kan du vælge et privathospital`);
      expect(html, g.slug).not.toContain("børne- og ungdomspsykiatrien");
      expect(html, g.slug).not.toContain(LINKS.childPsychRight);
    }
  });

  it("no treatment (home's static HTML, default somatik): the 30 days only, no child line", () => {
    const html = renderToStaticMarkup(<ExtendedChoiceRule />);
    expect(text(html)).toContain(`inden for ${EXTENDED_CHOICE_DAYS.value} dage, kan du vælge et privathospital`);
    expect(html).toContain('data-rule="general"');
    expect(html).not.toContain("børne- og ungdomspsykiatrien");
    expect(html).not.toContain(LINKS.childPsychRight);
    expect(html.match(/data-testid="extended-choice"/g)).toHaveLength(1);
  });

  it("RightsBox passes its treatment on: the child page's next step has the child rule only", () => {
    const child = text(renderToStaticMarkup(<RightsBox group={CHILD} />));
    expect(child).toContain("Er dit barn henvist til børne- og ungdomspsykiatrien");
    expect(child).not.toContain(`${EXTENDED_CHOICE_DAYS.value} dage`);
    const knee = text(renderToStaticMarkup(<RightsBox group="kunstigt-knae" />));
    expect(knee).not.toContain("børne- og ungdomspsykiatrien");
  });
});

// Funnel pass 24.11.2026 (p): home printed the 30 days and the child line for every choice. Its next step now takes the
// picker's treatment, so it prints one rule, the chosen treatment's.
describe("home's next step follows the treatment picker", () => {
  it("RightsBox takes an extendedRule in place of its own", () => {
    const html = renderToStaticMarkup(<RightsBox extendedRule={<p data-testid="slot" />} />);
    expect(html).toContain('data-testid="slot"');
    expect(html).not.toContain('data-testid="extended-choice"');
    expect(html.indexOf('data-testid="free-choice"')).toBeLessThan(html.indexOf('data-testid="slot"'));
  });

  it("home's static HTML (before the picker has a choice) prints the 30 days and nothing about child psychiatry", () => {
    const html = renderToStaticMarkup(<RightsBox extendedRule={<HomeExtendedChoiceRule />} />);
    expect(html.match(/data-testid="extended-choice"/g)).toHaveLength(1);
    expect(html).toContain('data-rule="general"');
    expect(html).not.toContain("børne- og ungdomspsykiatrien");
  });
});
