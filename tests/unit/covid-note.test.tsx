// Pins funnel pass 24.11.2026 d: the history's older quarters carry the publisher's caveat that the wait "i flere af
// kvartalerne kan være påvirket af sygehusenes prioritering af COVID-19" (Excel, "Dokumentation", section "Forbehold ved
// fortolkning", 11.09.2026). Before, the quarters from 1. kvartal 2020 were on every page and no page said it.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CovidNote, HistoryBlock } from "@/components/History";
import { DATA, history } from "@/lib/data";
import { findCovidNote } from "../../scripts/fetch-waits.mjs";

const all = DATA.quarters.length;
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
const COVID = "Der gøres desuden opmærksom på, ventetiden i flere af kvartalerne kan være påvirket af sygehusenes prioritering af COVID-19.";

// The section as the edition of 11.09.2026 writes it (read 24.11.2026), paragraph per line, as drawingText() joins them.
const DOC = [
  "4. Forbehold ved fortolkning",
  "Der er tale om et relativt nyt indberetningsområde for regionerne, som fortsat er under validering og ensretning.",
  "Der gøres i den forbindelse særligt opmærksom på, at der er konstateret en varierende registreringspraksis på tværs af regioner.",
  COVID,
  "",
  "Efter overgang til ny elektronisk patientjournal (EPJ) i Region Nordjylland (ultimo marts 2022), er tallene for Region Nordjylland for særligt 2.-4. kvartal 2022 væsentligt påvirket af fejl og mangler i registrering og indberetning.",
].join("\n");

describe("findCovidNote (scripts/fetch-waits.mjs)", () => {
  it("takes the COVID-19 sentence whole, and nothing from the paragraphs around it", () => {
    expect(findCovidNote(DOC)).toBe(COVID);
  });
  it("takes only the sentence that names covid when the paragraph holds more than one", () => {
    expect(findCovidNote(`Første sætning om noget andet. ${COVID} Endnu en sætning.`)).toBe(COVID);
  });
  it("is null when the file no longer has such a sentence", () => {
    expect(findCovidNote("Dokumentation\nIngen bemærkninger.")).toBeNull();
  });
});

describe("the committed data", () => {
  it("carries the publisher's sentence as written", () => {
    expect(DATA.source.covidNote).toBe(COVID);
  });
});

describe("HistoryBlock quotes it once, under the older quarters only", () => {
  const block = (group: string, region?: { slug: string; name: string }) =>
    renderToStaticMarkup(
      <HistoryBlock
        national={history(group, "hele-landet", all)}
        region={region && { name: region.name, rows: history(group, region.slug, all) }}
        headingId="h"
        testId="t"
      />,
    );

  it("region page: inside 'Ældre kvartaler', after the older table, quoted", () => {
    const html = block("kunstig-hofte", { slug: "syddanmark", name: "Region Syddanmark" });
    expect(html.match(/data-testid="covid-note"/g)).toHaveLength(1);
    const details = html.slice(html.indexOf("<details"), html.indexOf("</details>"));
    expect(details).toContain('data-testid="covid-note"');
    expect(details.indexOf('data-testid="covid-note"')).toBeGreaterThan(details.indexOf("history-row-older"));
    expect(text(html)).toContain(`Covid-19: Sundhedsdatastyrelsen skriver: »${COVID}«`);
  });

  it("treatment page (national column only): the same", () => {
    const html = block("brok");
    expect(html.match(/data-testid="covid-note"/g)).toHaveLength(1);
    expect(html.slice(html.indexOf("<details"), html.indexOf("</details>"))).toContain('data-testid="covid-note"');
  });

  it("no older quarters (børne- og ungdomspsykiatri starts 3. kvartal 2024): no note", () => {
    expect(block("boerne-og-ungdomspsykiatri", { slug: "nordjylland", name: "Region Nordjylland" })).not.toContain("covid-note");
    expect(block("boerne-og-ungdomspsykiatri")).not.toContain("covid-note");
  });

  it("marks no cell: no figure is called affected", () => {
    const html = block("kunstig-hofte", { slug: "hovedstaden", name: "Region Hovedstaden" });
    expect(text(html).match(/COVID-19/g)).toHaveLength(1);
  });
});

describe("CovidNote", () => {
  it("prints nothing without a sentence", () => {
    expect(renderToStaticMarkup(<CovidNote note={null} />)).toBe("");
  });
});
