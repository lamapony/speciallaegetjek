// Funnel pass 23.11.2026 k: the share of courses that waited at most 30 days, from the publisher's own "0-30 dage"
// interval count over the same courses as the mean.
import { readFileSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Within30Line, hasWithin30 } from "@/components/Within30";
import { makeRecord, latestIndex, nationalRecord, DATA } from "@/lib/data";
import { formatShare } from "@/lib/format";
import { intervalSheetName, normalise, readIntervals, within30Of } from "../../scripts/fetch-waits.mjs";

const root = path.resolve(__dirname, "../..");
const waits = JSON.parse(readFileSync(path.join(root, "data/waits.json"), "utf8"));
const { groups } = JSON.parse(readFileSync(path.join(root, "data/specialties.json"), "utf8"));
const text = (html: string) => html.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

const SOM = { A: "Aar", B: "Kvartal", C: "Region", D: "ANTAL", E: "Gns_ventetid" };
const SOM_IV = { A: "Aar", B: "Kvartal", C: "Region", D: "antal_dage_interval", E: "Antal" };
const GRP = { A: "Aar", B: "Kvartal", C: "REGION", D: "Operationsgruppe", E: "Antal", F: "Gns_ventetid" };
const GRP_IV = { A: "Aar", B: "Kvartal", C: "REGION", D: "Operationsgruppe", E: "antal_dage_interval", F: "Antal" };
const som = (region: string, label: string, n: string) => ({ A: "2026", B: "2K26", C: region, D: label, E: n });
const grp = (region: string, group: string, label: string, n?: string) => ({ A: "2026", B: "2K26", C: region, D: group, E: label, ...(n === undefined ? {} : { F: n }) });

function sheets() {
  return {
    "Data - somatik": [SOM, { A: "2026", B: "2K26", C: "Hele landet", D: "10", E: "29" }, { A: "2026", B: "2K26", C: "Region Sjælland", D: "8", E: "31" }],
    "Data - somatik, interval": [
      SOM_IV,
      som("Hele landet", "0-30 dage", "6"), som("Hele landet", "31-60 dage", "2"), som("Hele landet", "61-90 dage", "1"), som("Hele landet", "90+ dage", "1"),
      // Sjælland: the intervals add up to 9, not the 8 courses of the main row, so no share is stored.
      som("Region Sjælland", "0-30 dage", "5"), som("Region Sjælland", "31-60 dage", "2"), som("Region Sjælland", "61-90 dage", "1"), som("Region Sjælland", "90+ dage", "1"),
    ],
    "Data - psykiatri": [{ A: "Aar", B: "Kvartal", C: "Region", D: "Aldersgruppe", E: "antal_ny", F: "Gns_ventetid_ny" }],
    "Data - kirurgi (kap)": [{ ...GRP, D: "Operationskapitel" }],
    "Data - kirurgi (grp)": [
      GRP,
      { A: "2026", B: "2K26", C: "Region Nordjylland", D: "Menisk", E: "93", F: "20" },
      { A: "2026", B: "2K26", C: "Region Midtjylland", D: "Menisk", E: "10", F: "40" },
    ],
    "Data - kirurgi (grp), interval": [
      GRP_IV,
      // As published for 2K26: no "90+ dage" row where no course waited that long; the rest add up to the 93 courses.
      grp("Region Nordjylland", "Menisk", "0-30 dage", "75"), grp("Region Nordjylland", "Menisk", "31-60 dage", "16"), grp("Region Nordjylland", "Menisk", "61-90 dage", "2"),
      // A blank "0-30 dage" cell is not published: null, never 0.
      grp("Region Midtjylland", "Menisk", "0-30 dage"), grp("Region Midtjylland", "Menisk", "31-60 dage", "10"),
    ],
  };
}

describe("interval sheets in the fetcher", () => {
  it("stores the published 0-30 dage count only where the intervals add up to the row's courses", () => {
    const { records } = normalise({ sheetRows: sheets(), groups, published: "2026-09-11" });
    const got = Object.fromEntries(records.map((r: { id: string; within30: number | null }) => [r.id, r.within30]));
    expect(got).toEqual({
      "somatik|hele-landet|2K26": 6,
      "somatik|sjaelland|2K26": null,
      "menisk|nordjylland|2K26": 75,
      "menisk|midtjylland|2K26": null,
    });
  });

  it("without the interval sheet a fixture still parses, every share null (main() always reads the sheet)", () => {
    const rest: Record<string, unknown> = sheets();
    delete rest["Data - somatik, interval"];
    const { records } = normalise({ sheetRows: rest, groups, published: "2026-09-11" });
    expect(records.find((r: { id: string }) => r.id === "somatik|hele-landet|2K26")?.within30).toBeNull();
  });

  it("fails loudly on a changed interval header or an unknown interval", () => {
    expect(() => readIntervals("Data - somatik", [{ ...SOM_IV, E: "antal" }])).toThrow(/interval: header changed/);
    expect(() => readIntervals("Data - somatik", [SOM_IV, som("Hele landet", "0-29 dage", "1")])).toThrow(/unknown interval "0-29 dage"/);
  });

  it("finds the interval sheet under the publisher's spelling, including 'interal', and fails when it is gone", () => {
    expect(intervalSheetName("Data - kirurgi (kap)", ["Data - kirurgi (kap) ", "Data - kirurgi (kap), interal"])).toBe("Data - kirurgi (kap), interal");
    expect(intervalSheetName("Data - kirurgi (kap)", ["Data - kirurgi (kap), interval"])).toBe("Data - kirurgi (kap), interval");
    expect(() => intervalSheetName("Data - somatik", ["Data - somatik"])).toThrow(/interval sheet not found/);
  });

  it("within30Of: no courses, no count, or a count above the courses gives null", () => {
    expect(within30Of(undefined, 10)).toBeNull();
    expect(within30Of({ "0-30 dage": 3, "31-60 dage": 7 }, null)).toBeNull();
    expect(within30Of({ "31-60 dage": 10 }, 10)).toBeNull();
    expect(within30Of({ "0-30 dage": 0, "31-60 dage": 10 }, 10)).toBe(0);
    expect(within30Of({ "0-30 dage": 10 }, 10)).toBe(10);
  });
});

describe("committed data", () => {
  it("every published mean in the edition has its 0-30 dage count, within its courses", () => {
    const withMean = waits.records.filter((r: { waitDays: number | null }) => r.waitDays !== null);
    expect(withMean.length).toBeGreaterThan(0);
    for (const r of withMean) {
      expect(Number.isInteger(r.within30), r.id).toBe(true);
      expect(r.within30, r.id).toBeLessThanOrEqual(r.courses);
    }
  });
  it("the client file carries the count unchanged (kunstig hofte, Region Syddanmark, 2. kvartal 2026)", () => {
    const rec = waits.records.find((r: { id: string }) => r.id === "kunstig-hofte|syddanmark|2K26");
    expect([rec.courses, rec.within30]).toEqual([761, 274]);
    const client = makeRecord(DATA, "kunstig-hofte", "syddanmark", latestIndex());
    expect([client.courses, client.within30]).toEqual([761, 274]);
  });
});

describe("formatShare", () => {
  it("whole percent with a no-break space, never 0 % or 100 % by rounding", () => {
    expect(formatShare(274, 761)).toBe("36 %");
    expect(formatShare(1, 1000)).toBe("under 1 %");
    expect(formatShare(999, 1000)).toBe("over 99 %");
    expect(formatShare(0, 10)).toBe("0 %");
    expect(formatShare(10, 10)).toBe("100 %");
  });
  it("is null for a missing count, no courses or an impossible count", () => {
    expect(formatShare(null, 10)).toBeNull();
    expect(formatShare(5, null)).toBeNull();
    expect(formatShare(0, 0)).toBeNull();
    expect(formatShare(11, 10)).toBeNull();
  });
});

describe("Within30Line", () => {
  const mine = makeRecord(DATA, "kunstig-hofte", "syddanmark", latestIndex());
  const nat = nationalRecord("kunstig-hofte");
  const pct = (r: { within30: number | null; courses: number | null }) => `${Math.round((r.within30! / r.courses!) * 100)} %`;

  it("region answer: the region's share, the country's in brackets", () => {
    const html = renderToStaticMarkup(<Within30Line record={mine} national={nat} />);
    expect(text(html).replace(/ /g, " ")).toBe(`Højst 30 dages ventetid: ${pct(mine)} af forløbene (hele landet ${pct(nat)})`);
    expect(text(html).replace(/ /g, " ")).toBe("Højst 30 dages ventetid: 36 % af forløbene (hele landet 52 %)");
    expect(html.match(/data-figure="share"/g)).toHaveLength(2);
    expect(html).toContain(`data-record-id="${mine.id}"`);
  });

  it("national answer: one share, no brackets", () => {
    expect(text(renderToStaticMarkup(<Within30Line record={nat} />)).replace(/ /g, " ")).toBe(`Højst 30 dages ventetid: ${pct(nat)} af forløbene`);
  });

  it("prints nothing without a published count, and drops only the national part when that is missing", () => {
    const blank = { ...mine, within30: null };
    expect(renderToStaticMarkup(<Within30Line record={blank} national={nat} />)).toBe("");
    expect(hasWithin30(blank)).toBe(false);
    expect(hasWithin30(mine)).toBe(true);
    const html = renderToStaticMarkup(<Within30Line record={mine} national={{ ...nat, within30: null }} />);
    expect(html).not.toContain("hele landet");
    expect(html.match(/data-figure="share"/g)).toHaveLength(1);
  });
});
