import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SampleBanner } from "@/components/SampleBanner";
import { WaitList } from "@/components/WaitList";
import { rankRecords } from "@/lib/rank";
import type { WaitRecord } from "@/lib/types";

const rec = (region: string, regionName: string, waitDays: number | null): WaitRecord => ({
  id: `g|${region}|2K26`, group: "g", region, regionName, placeName: `Patienter bosat i ${regionName}`, placeType: "bopaelsregion",
  quarter: "2K26", periodLabel: "2. kvartal 2026", periodEnd: "2026-06-30", waitDays, courses: waitDays === null ? null : 10,
  unit: "dage", published: "2026-09-11", url: "https://sundhedsdatabank.dk/x",
});

describe("SampleBanner", () => {
  it("renders the Danish banner when the manifest says sample", () => {
    expect(renderToStaticMarkup(<SampleBanner sample />)).toContain("Eksempeldata, ikke rigtige tal");
  });
  it("renders nothing for real data", () => {
    expect(renderToStaticMarkup(<SampleBanner sample={false} />)).toBe("");
  });
});

describe("WaitList", () => {
  it("missing figures are shown as words at the end, never as 0, and each row has date and link", () => {
    const ranked = rankRecords([rec("a", "Region A", null), rec("b", "Region B", 12), rec("c", "Region C", 0)]);
    const html = renderToStaticMarkup(<WaitList ranked={ranked} national={rec("hele-landet", "Hele landet", 10)} label="x" />);
    const order = [...html.matchAll(/data-record-id="g\|(\w+)\|/g)].map((m) => m[1]);
    expect(order).toEqual(["c", "b", "a"]);
    expect(html).toContain("Ikke offentliggjort");
    expect(html).toContain(">0 dage<");
    expect(html.match(/data-figure="wait"/g)).toHaveLength(2);
    expect(html.match(/Oplyst 11\. september 2026/g)).toHaveLength(3);
    expect(html.match(/href="https:\/\/sundhedsdatabank\.dk\/x"/g)).toHaveLength(3);
  });
});
