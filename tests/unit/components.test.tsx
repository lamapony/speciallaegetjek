import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SampleBanner } from "@/components/SampleBanner";
import { WaitList } from "@/components/WaitList";
import { rankRecords } from "@/lib/rank";
import type { WaitRecord } from "@/lib/types";

const rec = (region: string, regionName: string, waitDays: number | null): WaitRecord => ({
  id: `g|${region}|2K26`, group: "g", region, regionName, placeName: `Patienter bosat i ${regionName}`, placeType: "bopaelsregion",
  quarter: "2K26", periodLabel: "2. kvartal 2026", periodEnd: "2026-06-30", waitDays, courses: waitDays === null ? null : 10,
  within30: null, unit: "dage", published: "2026-09-11", url: "https://sundhedsdatabank.dk/x",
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
  it("missing figures are shown as words at the end, never as 0, and each row has its source link", () => {
    const ranked = rankRecords([rec("a", "Region A", null), rec("b", "Region B", 12), rec("c", "Region C", 0)]);
    const html = renderToStaticMarkup(<WaitList ranked={ranked} national={rec("hele-landet", "Hele landet", 10)} sourcePublished="2026-09-11" label="x" />);
    const order = [...html.matchAll(/data-record-id="g\|(\w+)\|/g)].map((m) => m[1]);
    expect(order).toEqual(["c", "b", "a"]);
    expect(html).toContain("Ikke offentliggjort");
    expect(html).toContain(">0 dage<");
    expect(html.match(/data-figure="wait"/g)).toHaveLength(2);
    expect(html.match(/href="https:\/\/sundhedsdatabank\.dk\/x"/g)).toHaveLength(3);
    expect(html.match(/data-testid="row-link"/g)).toHaveLength(3);
  });

  it("a row whose date equals the source line's date prints no 'Oplyst {dato}', but keeps its source link", () => {
    const ranked = rankRecords([rec("a", "Region A", 5), rec("b", "Region B", 12)]);
    const html = renderToStaticMarkup(<WaitList ranked={ranked} national={rec("hele-landet", "Hele landet", 10)} sourcePublished="2026-09-11" label="x" />);
    expect(html).not.toContain("Oplyst");
    expect(html).not.toContain('data-testid="row-date"');
    expect(html.match(/data-testid="row-link"/g)).toHaveLength(2);
  });

  it("a row whose date differs from the source line's date prints 'Oplyst {dato}' next to its source link", () => {
    const ranked = rankRecords([{ ...rec("a", "Region A", 5), published: "2026-08-14" }, rec("b", "Region B", 12)]);
    const html = renderToStaticMarkup(<WaitList ranked={ranked} national={rec("hele-landet", "Hele landet", 10)} sourcePublished="2026-09-11" label="x" />);
    expect(html.match(/data-testid="row-date"/g)).toHaveLength(1);
    expect(html).toContain("Oplyst 14. aug. 2026");
    expect(html).not.toContain("Oplyst 11. sep. 2026");
    const rowA = /data-record-id="g\|a\|2K26"[\s\S]*?<\/li>/.exec(html)![0];
    expect(rowA).toContain("Oplyst 14. aug. 2026");
    expect(rowA).toContain('data-testid="row-link"');
    expect(html.match(/data-testid="row-link"/g)).toHaveLength(2);
  });
});

describe("SpecialistsLater referral list", () => {
  it("lists every § 7, stk. 2 exception and never states a blanket referral rule", async () => {
    const { SpecialistsLater } = await import("@/components/InfoBlocks");
    const html = renderToStaticMarkup(<SpecialistsLater />);
    const list = /data-testid="referral">([\s\S]*?)<\/ul>/.exec(html)![1];
    const items = [...list.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1].replace(/\s+/g, " ").trim());
    expect(items).toEqual([
      "Øjenlæge: kræver ikke henvisning fra egen læge.",
      "Ørelæge: kræver ikke henvisning fra egen læge.",
      "Gynækolog ved svangerskabsafbrydelse inden udgangen af 12. uge: kræver ikke henvisning fra egen læge.",
      "Andre praktiserende speciallæger: kræver som udgangspunkt henvisning fra egen læge. Bekendtgørelsen har flere undtagelser, så spørg din læge, hvis du er i tvivl.",
    ]);
    expect(html).not.toMatch(/: kræver henvisning\./);
    expect(html).toContain("§ 7</span></a>");
  });
});

describe("WaitList bar width", () => {
  it("a published zero gets no bar, a small positive value stays visible, missing gets none", async () => {
    const { barWidth } = await import("@/components/WaitList");
    expect(barWidth(0, 50)).toBe(0);
    expect(barWidth(null, 50)).toBe(0);
    expect(barWidth(0.1, 50)).toBe(1.5);
    expect(barWidth(25, 50)).toBe(50);
    const ranked = rankRecords([rec("a", "Region A", 0), rec("b", "Region B", 12)]);
    const html = renderToStaticMarkup(<WaitList ranked={ranked} national={rec("hele-landet", "Hele landet", 10)} sourcePublished="2026-09-11" label="x" />);
    expect(html).toContain("width:0%");
    expect(html).toContain(">0 dage<");
  });
});
