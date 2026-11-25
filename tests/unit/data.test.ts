// The built client file must reproduce every committed record exactly, and the mapping must be complete.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DATA, makeRecord } from "@/lib/data";
import { cellNumber, normalise, parseQuarter } from "../../scripts/fetch-waits.mjs";
import { diffManifests, summary } from "../../scripts/data-changes.mjs";

const root = path.resolve(__dirname, "../..");
const read = (f: string) => JSON.parse(readFileSync(path.join(root, f), "utf8"));
const waits = read("data/waits.json");
const manifest = read("data/manifest.json");
const specialties = read("data/specialties.json");

describe("committed data", () => {
  it("every committed record is reachable unchanged in the client file", () => {
    for (const r of waits.records) {
      const qi = DATA.quarters.findIndex((q) => q.code === r.quarter);
      const m = makeRecord(DATA, r.group, r.region, qi);
      expect([m.waitDays, m.courses, m.placeName, m.published, m.url, m.periodLabel], r.id).toEqual([
        r.waitDays, r.courses, r.placeName, r.published, r.url, r.periodLabel,
      ]);
    }
  });
  it("mapping: each group traces to exactly one official label, nothing unmapped", () => {
    expect(manifest.unmappedLabels).toEqual([]);
    const keys = specialties.groups.map((g: { official: { sheet: string; label: string | null } }) => `${g.official.sheet}|${g.official.label}`);
    expect(new Set(keys).size).toBe(keys.length);
    expect(specialties.groups.length).toBeGreaterThanOrEqual(10);
    for (const g of specialties.groups) {
      const rows = waits.records.filter((r: { group: string }) => r.group === g.slug);
      expect(rows.length, g.slug).toBeGreaterThan(0);
      for (const r of rows) expect(r.officialLabel).toBe(g.official.label);
    }
  });
  it("missing cells stay missing", () => {
    const missing = waits.records.filter((r: { waitDays: number | null }) => r.waitDays === null);
    expect(missing.length).toBe(manifest.sources[0].rows.missing);
    expect(missing.every((r: { courses: number | null }) => r.courses === null)).toBe(true);
  });
});

describe("fetcher helpers", () => {
  it("parses quarter codes", () => {
    expect(parseQuarter("2K26")).toMatchObject({ year: 2026, quarter: 2, start: "2026-04-01", end: "2026-06-30", label: "2. kvartal 2026" });
    expect(parseQuarter("1K24").end).toBe("2024-03-31");
    expect(() => parseQuarter("2026Q2")).toThrow();
  });
  it("blank and non-numeric cells are null, never 0", () => {
    expect(cellNumber(undefined)).toBeNull();
    expect(cellNumber("")).toBeNull();
    expect(cellNumber(".")).toBeNull();
    expect(cellNumber("0")).toBe(0);
    expect(cellNumber("42")).toBe(42);
  });
  it("normalise maps rows, lists unknown labels and fails on a changed header", () => {
    const head = { A: "Aar", B: "Kvartal", C: "REGION", D: "Operationsgruppe", E: "Antal", F: "Gns_ventetid" };
    const sheetRows = {
      "Data - somatik": [{ A: "Aar", B: "Kvartal", C: "Region", D: "ANTAL", E: "Gns_ventetid" }, { A: "2026", B: "2K26", C: "Hele landet", D: "10", E: "29" }],
      "Data - psykiatri": [{ A: "Aar", B: "Kvartal", C: "Region", D: "Aldersgruppe", E: "antal_ny", F: "Gns_ventetid_ny" }, { A: "2020", B: "1K20", C: "Region Sjælland", D: "Børn og unge" }],
      "Data - kirurgi (kap)": [{ ...head, D: "Operationskapitel" }],
      "Data - kirurgi (grp)": [head, { A: "2026", B: "2K26", C: "Region Syddanmark", D: "Ny gruppe", E: "5", F: "9" }],
    };
    const { records, unmappedLabels } = normalise({ sheetRows, groups: specialties.groups, published: "2026-09-11" });
    expect(records.map((r: { id: string; waitDays: number | null }) => [r.id, r.waitDays])).toEqual([
      ["boerne-og-ungdomspsykiatri|sjaelland|1K20", null],
      ["somatik|hele-landet|2K26", 29],
    ]);
    expect(unmappedLabels).toEqual([{ sheet: "Data - kirurgi (grp)", label: "Ny gruppe" }]);
    const broken = { ...sheetRows, "Data - somatik": [{ A: "Aar", B: "Kvartal", C: "Region", D: "ANTAL", E: "Median" }] };
    expect(() => normalise({ sheetRows: broken, groups: specialties.groups, published: "2026-09-11" })).toThrow(/header changed/);
  });
});

describe("data-changes", () => {
  it("detects a new edition and ignores fetch time", () => {
    const a = { sources: [{ id: "x", sha256: "1", period: { latest: "2K26" }, published: "2026-09-11", edition: "E2", rows: { total: 1 }, fetchedAt: "a" }] };
    const same = { sources: [{ ...a.sources[0], fetchedAt: "b" }] };
    expect(diffManifests(a, same)).toEqual([]);
    const next = { sources: [{ ...a.sources[0], sha256: "2", period: { latest: "3K26" }, published: "2026-12-11", edition: "E3" }] };
    const d = diffManifests(a, next);
    expect(d[0].kind).toBe("changed");
    expect(summary(d)).toContain("3K26");
  });
});
