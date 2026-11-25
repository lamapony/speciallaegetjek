// yearBefore: the same quarter one year before the latest, or null when the data does not reach that far back.
import { describe, expect, it } from "vitest";
import { DATA, yearBefore } from "@/lib/data";
import type { ClientData } from "@/lib/types";

const q = (code: string) => ({ code, label: `${code[0]}. kvartal 20${code.slice(2)}`, start: "", end: "" });

function data(codes: string[], cells: [number | null, number | null][]): ClientData {
  return { ...DATA, quarters: codes.map(q), values: { g: { r: cells } }, regions: [{ slug: "r", name: "Region R" }] };
}

describe("yearBefore", () => {
  it("returns the same quarter one year back, not the previous quarter", () => {
    const d = data(["2K25", "3K25", "4K25", "1K26", "2K26"], [[44, 10], [54, 11], [51, 12], [59, 13], [53, 14]]);
    const rec = yearBefore("g", "r", d)!;
    expect(rec.quarter).toBe("2K25");
    expect(rec.periodLabel).toBe("2. kvartal 2025");
    expect(rec.waitDays).toBe(44);
  });
  it("keeps the two-digit year when it steps back across a decade (1K10 -> 1K09)", () => {
    const d = data(["1K09", "2K09", "3K09", "4K09", "1K10"], [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5]]);
    expect(yearBefore("g", "r", d)!.quarter).toBe("1K09");
  });
  it("is null when the data starts less than a year before the latest quarter", () => {
    const d = data(["3K25", "4K25", "1K26", "2K26"], [[1, 1], [2, 2], [3, 3], [4, 4]]);
    expect(yearBefore("g", "r", d)).toBeNull();
  });
  it("keeps a missing year-old figure as null, never 0", () => {
    const d = data(["2K25", "3K25", "4K25", "1K26", "2K26"], [[null, null], [1, 1], [2, 2], [3, 3], [4, 4]]);
    const rec = yearBefore("g", "r", d)!;
    expect(rec.waitDays).toBeNull();
    expect(rec.courses).toBeNull();
  });
  it("the real data reaches a year back for every group and place", () => {
    for (const g of DATA.groups) for (const r of DATA.regions) expect(yearBefore(g.slug, r.slug), `${g.slug}/${r.slug}`).not.toBeNull();
  });
});
