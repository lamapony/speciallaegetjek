// Pins funnel pass 24.11.2026 b: the answer says when the clock runs. Sundhedsdatastyrelsen measures the wait "fra
// patienten er endeligt udredt på sygehus til behandling påbegyndes" (Excel, "Dokumentation"), so the examinations
// after the referral are not in the figure. No page said so; "53 dage" read like the whole way from the GP.
import { readFileSync } from "node:fs";
import path from "node:path";
import { strToU8, zipSync } from "fflate";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AnswerFigure } from "@/components/AnswerFigure";
import { MeaningBox, ResultNote } from "@/components/InfoBlocks";
import { DATA, latestRecords } from "@/lib/data";
import { DEFINITION_STARTS, findDefinition } from "../../scripts/fetch-waits.mjs";
import { readWorkbook } from "../../scripts/xlsx.mjs";

const root = path.resolve(__dirname, "../..");
const manifest = JSON.parse(readFileSync(path.join(root, "data/manifest.json"), "utf8"));
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

// The paragraphs as the edition of 11.09.2026 writes them (read 24.11.2026), with the abbreviations that must not end a sentence.
const DOC = [
  "2. Indhold og afgrænsning",
  "Statistikken omfatter patienter, der har et gyldigt cpr-nummer og har bopæl i Danmark. Desuden skal der være tale om et planlagt (ikke-akut) og offentligt finansieret behandlingsforløb. Der tages højde for ...",
  "Indikatorerne omfatter antal venteforløb afsluttet i det pågældende kvartal, dog ekskl. forløb over 730 kalenderdage (2 år). Indikatorerne opgøres som gennemsnitlig ventetid i dage.",
  "",
  "Ventetiden måles fra patienten er endeligt udredt på sygehus til behandling påbegyndes. NB: Dette kan potentielt omfatte patientens betænkningstid. Såfremt patientens udredning ikke er foregået på sygehus, løber ventetiden fra, at patientens henvisning til behandling er modtaget på sygehus, til behandling påbegyndes. Der fratrækkes perioder, hvor patienten er ikke-ventende grundet patientens eget ønske (f.eks. pga. ferie) eller kliniske forhold. Dvs. disse perioder regnes ikke som aktiv ventetid.",
].join("\n");

describe("findDefinition (scripts/fetch-waits.mjs)", () => {
  it("takes each whole sentence, past 'ekskl.' and 'f.eks. pga.'", () => {
    expect(findDefinition(DOC)).toEqual({
      measure: "Ventetiden måles fra patienten er endeligt udredt på sygehus til behandling påbegyndes.",
      referral: "Såfremt patientens udredning ikke er foregået på sygehus, løber ventetiden fra, at patientens henvisning til behandling er modtaget på sygehus, til behandling påbegyndes.",
      paused: "Der fratrækkes perioder, hvor patienten er ikke-ventende grundet patientens eget ønske (f.eks. pga. ferie) eller kliniske forhold.",
      scope: "Indikatorerne omfatter antal venteforløb afsluttet i det pågældende kvartal, dog ekskl. forløb over 730 kalenderdage (2 år).",
      planned: "Desuden skal der være tale om et planlagt (ikke-akut) og offentligt finansieret behandlingsforløb.",
    });
  });
  it("says null for a sentence that is gone, never a guess", () => {
    const d = findDefinition("Ventetiden opgøres fra henvisningen modtages.");
    expect(Object.keys(d)).toEqual(Object.keys(DEFINITION_STARTS));
    expect(Object.values(d).every((v) => v === null)).toBe(true);
  });
});

describe("readWorkbook().drawingText (scripts/xlsx.mjs)", () => {
  it("reads the text boxes, one paragraph per line, drawings in number order", () => {
    const para = (...runs: string[]) => `<a:p>${runs.map((r) => `<a:r><a:t>${r}</a:t></a:r>`).join("")}</a:p>`;
    const drawing = (body: string) => `<xdr:wsDr><xdr:sp><xdr:txBody>${body}</xdr:txBody></xdr:sp></xdr:wsDr>`;
    const zip = zipSync({
      "xl/workbook.xml": strToU8("<workbook><sheets></sheets></workbook>"),
      "xl/_rels/workbook.xml.rels": strToU8("<Relationships></Relationships>"),
      "xl/drawings/drawing10.xml": strToU8(drawing(para("Tiende"))),
      "xl/drawings/drawing2.xml": strToU8(drawing(para("Ventetiden måles ", "fra &amp; til.") + para("Anden linje"))),
    });
    expect(readWorkbook(zip).drawingText()).toBe("Ventetiden måles fra & til.\nAnden linje\nTiende");
  });
});

describe("the committed data carries the definition the pages paraphrase", () => {
  const def = manifest.sources[0].definition;
  it("every sentence was found in the edition's 'Dokumentation'", () => {
    expect(def.measure).toContain("endeligt udredt på sygehus til behandling påbegyndes");
    expect(def.referral).toContain("henvisning til behandling er modtaget på sygehus");
    expect(def.paused).toContain("eget ønske");
    expect(def.scope).toContain("730 kalenderdage");
    expect(def.planned).toContain("planlagt (ikke-akut)");
  });
  it("the client data quotes the same sentence /metode prints", () => {
    expect(DATA.source.measure).toBe(def.measure);
  });
});

describe("the pages say when the clock runs", () => {
  it("the answer figure: 'fra endt udredning til behandling'", () => {
    const rec = latestRecords("kunstig-hofte").find((r) => r.region === "syddanmark")!;
    expect(text(renderToStaticMarkup(<AnswerFigure record={rec} who="patienter bosat i regionen" />))).toContain(
      "gennemsnitlig ventetid fra endt udredning til behandling for patienter bosat i regionen, beregnet ud fra",
    );
  });
  it("a missing figure keeps its own sentence, with no definition for a number that is not there", () => {
    const rec = { ...latestRecords("kunstig-hofte")[0], waitDays: null, courses: null };
    const t = text(renderToStaticMarkup(<AnswerFigure record={rec} who="patienter i hele landet" />));
    expect(t).toContain("har ikke offentliggjort en gennemsnitlig ventetid for patienter i hele landet");
    expect(t).not.toContain("udredning");
  });
  it("the result note on treatment and region pages", () => {
    expect(text(renderToStaticMarkup(<ResultNote />))).toContain(
      "Ventetiden regnes fra, at patienten er færdigudredt, til behandlingen begynder, så tiden fra henvisning til endt udredning er ikke med.",
    );
  });
  it("home's 'Hvad betyder tallet?', with the start for a patient assessed elsewhere", () => {
    const t = text(renderToStaticMarkup(<MeaningBox source={DATA.source} />));
    expect(t).toContain("Ventetiden regnes fra, at patienten er færdigudredt på sygehuset, til behandlingen begynder.");
    expect(t).toContain("regnes den fra, at sygehuset har modtaget henvisningen.");
  });
});
