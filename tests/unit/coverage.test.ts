import { describe, expect, it } from "vitest";
import { buildClientData } from "../../scripts/build-client-data.mjs";
import { assertFullCoverage, missingSlots, quarterRange } from "../../scripts/coverage.mjs";

type R = { group: string; region: string; quarter: string; periodLabel: string; periodStart: string; periodEnd: string; waitDays: number | null; courses: number | null; within30?: number | null; published: string };
const Q = {
  "4K25": ["4. kvartal 2025", "2025-10-01", "2025-12-31"],
  "1K26": ["1. kvartal 2026", "2026-01-01", "2026-03-31"],
  "2K26": ["2. kvartal 2026", "2026-04-01", "2026-06-30"],
} as const;
const r = (region: string, quarter: keyof typeof Q, waitDays: number | null): R => ({
  group: "g", region, quarter, periodLabel: Q[quarter][0], periodStart: Q[quarter][1], periodEnd: Q[quarter][2],
  waitDays, courses: waitDays === null ? null : 10, within30: waitDays === null ? null : 7, published: "2026-09-11",
});
const regions = [{ slug: "hele-landet", name: "Hele landet" }, { slug: "a", name: "Region A" }];
const fixture = (records: R[]) => ({
  manifest: { sample: false, sources: [{ id: "x", period: { first: "4K25", latest: "2K26" } }] },
  waits: { regions, records },
  specialties: { groups: [{ slug: "g", label: "G", short: "G", seoTerm: "g", note: "", showNote: false, official: { sheet: "s", title: "t" } }] },
});
const full = () => (Object.keys(Q) as (keyof typeof Q)[]).flatMap((q) => [r("hele-landet", q, 30), r("a", q, 20)]);

describe("record grid coverage", () => {
  it.each([20, 99, null])("rejects a duplicate slot with waitDays %s instead of overwriting its figure", (waitDays) => {
    const records = [...full(), r("a", "2K26", waitDays)];
    expect(() => buildClientData(fixture(records))).toThrow(/duplicate.*g\|a\|2K26/);
    // The fetcher calls this same gate before writing either normalised file.
    expect(() => assertFullCoverage({ records, groups: ["g"], regions: ["hele-landet", "a"], first: "4K25", latest: "2K26" }, "fetch-waits"))
      .toThrow(/fetch-waits:.*duplicate.*g\|a\|2K26/);
  });

  it("quarter range crosses years", () => {
    expect(quarterRange("3K25", "2K26")).toEqual(["3K25", "4K25", "1K26", "2K26"]);
    expect(quarterRange("2K26", "2K26")).toEqual(["2K26"]);
    expect(() => quarterRange("2026Q2", "2K26")).toThrow();
  });

  it("a present row with a blank cell passes and stays null (Ikke offentliggjort)", () => {
    const records = full().map((x) => (x.region === "a" && x.quarter === "1K26" ? { ...x, waitDays: null, courses: null, within30: null } : x));
    const out = buildClientData(fixture(records));
    // [waitDays, courses, within30]: the "0-30 dage" count is copied unchanged (funnel pass 23.11.2026 k).
    expect((out.values as Record<string, Record<string, unknown>>).g.a).toEqual([[20, 10, 7], [null, null, null], [20, 10, 7]]);
  });

  it("an absent historical row fails the build instead of becoming Ikke offentliggjort", () => {
    const records = full().filter((x) => !(x.region === "a" && x.quarter === "1K26"));
    expect(missingSlots({ records, groups: ["g"], regions: ["hele-landet", "a"], first: "4K25", latest: "2K26" })).toEqual(["g|a|1K26"]);
    expect(() => buildClientData(fixture(records))).toThrow(/g\|a\|1K26/);
  });

  it("a whole missing quarter in the middle fails too", () => {
    const records = full().filter((x) => x.quarter !== "1K26");
    expect(() => buildClientData(fixture(records))).toThrow(/2 record\(s\) absent/);
  });
});
