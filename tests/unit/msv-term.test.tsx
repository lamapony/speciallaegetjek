// Funnel pass 23.11.2026 (n): under the Mit Sygehusvalg link, a treatment's own pages name what to search for there.
// Mit Sygehusvalg has no address per treatment, and "Galdestensoperation" and "Brokoperation" find nothing in its search.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HomeMsvSearchTerm } from "@/components/HomeMsvSearchTerm";
import { MsvSearchTerm, RightsBox } from "@/components/InfoBlocks";
import { getHomeGroup, getServerHomeGroup, publishHomeGroup, subscribeHomeGroup } from "@/lib/home-choice";
import { CONSTANTS, LINKS, MSV_SEARCH_TERMS } from "@/lib/constants";
import specialties from "../../data/specialties.json";

const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const slugs = specialties.groups.map((g) => g.slug);

describe("MSV_SEARCH_TERMS", () => {
  it("keys are real group slugs, and only the five single-treatment groups have names", () => {
    expect(Object.keys(MSV_SEARCH_TERMS.value).sort()).toEqual(["brok", "galdesten", "kunstig-hofte", "kunstigt-knae", "menisk"]);
    for (const k of Object.keys(MSV_SEARCH_TERMS.value)) expect(slugs).toContain(k);
  });

  it("holds Mit Sygehusvalg's own names, not ours where they differ", () => {
    expect(MSV_SEARCH_TERMS.value.galdesten).toEqual(["Galdesten"]);
    expect(MSV_SEARCH_TERMS.value.brok).toEqual(["Lyskebrok", "Navlebrok"]);
    const ours = specialties.groups.map((g) => g.label);
    expect(ours).toContain("Galdestensoperation");
    expect(Object.values(MSV_SEARCH_TERMS.value).flat()).not.toContain("Galdestensoperation");
    expect(Object.values(MSV_SEARCH_TERMS.value).flat()).not.toContain("Brokoperation");
  });

  it("is a listed constant with source, link and date, so /metode shows it", () => {
    expect(CONSTANTS).toContain(MSV_SEARCH_TERMS);
    expect(MSV_SEARCH_TERMS.sourceUrl).toBe(LINKS.mitSygehusvalg);
    expect(MSV_SEARCH_TERMS.verifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("MsvSearchTerm", () => {
  it("one name: 'Søg der på »…«.'", () => {
    expect(text(renderToStaticMarkup(<MsvSearchTerm group="kunstig-hofte" />))).toBe("Søg der på »Kunstig hofte«.");
    expect(text(renderToStaticMarkup(<MsvSearchTerm group="galdesten" />))).toBe("Søg der på »Galdesten«.");
  });

  it("several names: 'fx' and 'eller', each name kept on one line", () => {
    const html = renderToStaticMarkup(<MsvSearchTerm group="brok" />);
    expect(text(html)).toBe("Søg der på fx »Lyskebrok« eller »Navlebrok«.");
    expect(html).toContain('<span class="keep">»Lyskebrok«</span>');
  });

  it("nothing for mixed groups, an unknown slug or no group", () => {
    for (const g of ["somatik", "psykiatri-voksne", "boerne-og-ungdomspsykiatri", "alle-operationer", "knogler-muskler-led", "nope", undefined]) {
      expect(renderToStaticMarkup(<MsvSearchTerm group={g} />)).toBe("");
    }
  });
});

describe("RightsBox with a group", () => {
  it("prints the name right after the Mit Sygehusvalg link, in the same list item", () => {
    const html = renderToStaticMarkup(<RightsBox group="menisk" />);
    const link = html.indexOf(`href="${LINKS.mitSygehusvalg}"`);
    const term = html.indexOf('data-testid="msv-term"');
    expect(link).toBeGreaterThan(-1);
    expect(term).toBeGreaterThan(link);
    expect(html.slice(link, term)).not.toContain("<li");
    expect(text(renderToStaticMarkup(<RightsBox group="menisk" rule={false} />))).toContain("Søg der på »Meniskoperation«.");
  });

  it("a box with no group and no search term names nothing", () => {
    expect(renderToStaticMarkup(<RightsBox />)).not.toContain("msv-term");
  });
});

// Funnel pass 24.11.2026 (l): home passes a search term that follows the treatment picker.
describe("RightsBox searchTerm (home)", () => {
  it("takes the place of the group's line, right after the Mit Sygehusvalg link", () => {
    const html = renderToStaticMarkup(<RightsBox group="menisk" searchTerm={<i data-testid="slot">x</i>} />);
    expect(html).not.toContain("msv-term");
    const link = html.indexOf(`href="${LINKS.mitSygehusvalg}"`);
    const slot = html.indexOf('data-testid="slot"');
    expect(slot).toBeGreaterThan(link);
    expect(html.slice(link, slot)).not.toContain("<li");
  });

  it("home's static HTML names nothing: the default treatment mixes many", () => {
    expect(renderToStaticMarkup(<RightsBox searchTerm={<HomeMsvSearchTerm />} />)).not.toContain("msv-term");
  });
});

describe("home choice store", () => {
  it("passes the picker's treatment to subscribers, once per change", () => {
    const seen: (string | null)[] = [];
    const off = subscribeHomeGroup(() => seen.push(getHomeGroup()));
    publishHomeGroup("galdesten");
    publishHomeGroup("galdesten");
    publishHomeGroup("somatik");
    off();
    publishHomeGroup("brok");
    expect(seen).toEqual(["galdesten", "somatik"]);
    expect(getHomeGroup()).toBe("brok");
    expect(getServerHomeGroup()).toBeNull();
  });
});
