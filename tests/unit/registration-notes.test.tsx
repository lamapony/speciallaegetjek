// Pins funnel pass 24.11.2026 c: the history marks the quarters Sundhedsdatastyrelsen names as wrong for one region after
// a new patient record system (EPJ): Region Nordjylland 2.-4. kvartal 2022, Region Syddanmark 4. kvartal 2021 and 2022
// (Excel, "Dokumentation", 11.09.2026). Before, those figures read like any other year.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HistoryBlock } from "@/components/History";
import { DATA, history, registrationNote } from "@/lib/data";
import { findRegistrationNotes, noteQuarters } from "../../scripts/fetch-waits.mjs";

const all = DATA.quarters.length;
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

// The two paragraphs as the edition of 11.09.2026 writes them (read 24.11.2026), between their neighbours.
const NORD = "Efter overgang til ny elektronisk patientjournal (EPJ) i Region Nordjylland (ultimo marts 2022), er tallene for Region Nordjylland for særligt 2.-4. kvartal 2022 væsentligt påvirket af fejl og mangler i registrering og indberetning.";
const SYD = "Efter overgang til ny elektronisk patientjournal (EPJ) i Region Syddanmark (primo oktober 2021), er Region Syddanmarks tal for 4. kvartal 2021 og hele 2022 påvirket af fejl og mangler i registrering og indberetning.";
const DOC = [
  "Der gøres desuden opmærksom på, ventetiden i flere af kvartalerne kan være påvirket af sygehusenes prioritering af COVID-19.",
  "",
  NORD,
  "",
  SYD,
  "",
  "Bemærkning for data for hentet i perioden december 2023 - marts 2023:",
  "Der blev i februar 2024 konstateret en fejl i Region Nordjyllands tal for 3. kvartal 2023 for følgende områder:",
].join("\n");

describe("noteQuarters (scripts/fetch-waits.mjs)", () => {
  it("reads 'N. kvartal YYYY', 'N.-M. kvartal YYYY' and 'hele YYYY', not months", () => {
    expect(noteQuarters(NORD)).toEqual(["2K22", "3K22", "4K22"]);
    expect(noteQuarters(SYD)).toEqual(["4K21", "1K22", "2K22", "3K22", "4K22"]);
    expect(noteQuarters("primo oktober 2021, ultimo marts 2022")).toEqual([]);
  });
});

describe("findRegistrationNotes (scripts/fetch-waits.mjs)", () => {
  it("takes the two EPJ sentences whole, each with its one region, and not the corrected 3. kvartal 2023 note", () => {
    expect(findRegistrationNotes(DOC)).toEqual([
      { region: "nordjylland", quarters: ["2K22", "3K22", "4K22"], text: NORD },
      { region: "syddanmark", quarters: ["4K21", "1K22", "2K22", "3K22", "4K22"], text: SYD },
    ]);
  });
  it("keeps a sentence it cannot place, with region null, so data:check stops the refresh", () => {
    expect(findRegistrationNotes("Efter overgang til ny elektronisk patientjournal (EPJ) i flere regioner er tallene påvirket af fejl.")[0].region).toBeNull();
  });
  it("finds nothing in a text without the notes", () => {
    expect(findRegistrationNotes("Dokumentation. Ingen bemærkninger.")).toEqual([]);
  });
});

describe("registrationNote, in the committed data", () => {
  it("names exactly the publisher's quarters for each region, never the national figure", () => {
    const flagged = DATA.regions.flatMap((r) => DATA.quarters.filter((q) => registrationNote({ region: r.slug, quarter: q.code })).map((q) => `${r.slug} ${q.code}`));
    expect(flagged).toEqual(["nordjylland 2K22", "nordjylland 3K22", "nordjylland 4K22", "syddanmark 4K21", "syddanmark 1K22", "syddanmark 2K22", "syddanmark 3K22", "syddanmark 4K22"]);
  });
});

describe("HistoryBlock marks the cells and quotes the sentence", () => {
  const block = (region: string, name: string) =>
    renderToStaticMarkup(<HistoryBlock national={history("kunstig-hofte", "hele-landet", all)} region={{ name, rows: history("kunstig-hofte", region, all) }} headingId="h" testId="t" />);

  it("Region Syddanmark: five 'Påvirket af fejl' cells and its sentence once, in the older quarters", () => {
    const html = block("syddanmark", "Region Syddanmark");
    expect(html.match(/data-testid="registration-flag"/g)).toHaveLength(5);
    const notes = [...html.matchAll(/data-testid="registration-note"[^>]*>([\s\S]*?)<\/p>/g)];
    expect(notes).toHaveLength(1);
    expect(text(notes[0][1])).toBe(`Påvirket af fejl: Sundhedsdatastyrelsen skriver: »${SYD}«`);
    // Inside the closed "Ældre kvartaler" disclosure, after its table.
    const older = html.slice(html.indexOf('data-testid="history-older"'));
    expect(older.indexOf('data-testid="registration-note"')).toBeGreaterThan(older.indexOf("</table>"));
    expect(older.indexOf('data-testid="registration-note"')).toBeLessThan(older.indexOf("</details>"));
  });

  it("Region Nordjylland: three cells; Region Hovedstaden and the treatment page: none", () => {
    expect(block("nordjylland", "Region Nordjylland").match(/data-testid="registration-flag"/g)).toHaveLength(3);
    expect(block("hovedstaden", "Region Hovedstaden")).not.toContain("registration-");
    const national = renderToStaticMarkup(<HistoryBlock national={history("kunstig-hofte", "hele-landet", all)} headingId="h" testId="t" />);
    expect(national).not.toContain("registration-");
  });

  it("only the region's column is marked: the flag sits in the cell after the row header, not in the national cell", () => {
    const html = block("syddanmark", "Region Syddanmark");
    for (const row of html.match(/<tr[^>]*data-record-id="kunstig-hofte\|syddanmark\|[1-4]K2[12]"[\s\S]*?<\/tr>/g) ?? []) {
      const cells = row.match(/<td[\s\S]*?<\/td>/g)!;
      expect(cells[1]).not.toContain("registration-flag");
    }
  });
});
