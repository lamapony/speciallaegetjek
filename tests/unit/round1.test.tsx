// Pins the round 1 redesign fixes (docs/redesign/ROUNDS.md).
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Breadcrumb } from "@/components/Breadcrumb";
import { nextReleaseAhead, releaseState } from "@/components/NextRelease";
import { SourceLine } from "@/components/SourceLine";
import { TickLegend } from "@/components/WaitList";
import { NEXT_RELEASE } from "@/lib/constants";
import { DATA, nationalRecord } from "@/lib/data";
import { groupMeta, regionMeta } from "@/lib/seo";
import { quarterRange } from "../../scripts/coverage.mjs";

describe("titles read as Danish sentences, not keyword strings", () => {
  it("every treatment and region page", () => {
    for (const g of DATA.groups) {
      expect(groupMeta(g, "2. kvartal 2026").title).toMatch(/^Ventetid på .+ i alle regioner$/);
      for (const r of DATA.regions.filter((x) => x.slug !== "hele-landet")) {
        expect(regionMeta(g, r, "2. kvartal 2026").title).toBe(`Ventetid på ${g.seoTerm} i ${r.name}`);
      }
    }
  });
});

describe("next release cue", () => {
  it("shows only while the planned date is ahead of the edition and of today", () => {
    expect(nextReleaseAhead("2026-09-11", null, "2026-12-11")).toBe(true);
    expect(nextReleaseAhead("2026-09-11", new Date("2026-12-10T12:00:00Z"), "2026-12-11")).toBe(true);
    // The publisher posts during the planned day: the cue stays until that day ends in Danish time (v2 r2).
    expect(nextReleaseAhead("2026-09-11", new Date("2026-12-11T00:00:00Z"), "2026-12-11")).toBe(true);
    expect(nextReleaseAhead("2026-09-11", new Date("2026-12-11T22:30:00Z"), "2026-12-11")).toBe(true);
    expect(nextReleaseAhead("2026-09-11", new Date("2026-12-11T23:30:00Z"), "2026-12-11")).toBe(false);
    // Data already refreshed to (or past) the planned edition: never announce it.
    expect(nextReleaseAhead("2026-12-11", null, "2026-12-11")).toBe(false);
  });
  it("says the planned edition is overdue once its day has passed, instead of falling silent", () => {
    expect(releaseState("2026-09-11", new Date("2026-12-12T09:00:00Z"), "2026-12-11")).toBe("overdue");
    expect(releaseState("2026-09-11", new Date("2026-12-01T09:00:00Z"), "2026-12-11")).toBe("ahead");
    expect(releaseState("2026-12-11", new Date("2027-01-01T09:00:00Z"), "2026-12-11")).toBe("none");
  });
  it("is part of the source line at build time when the constant is ahead of the data", () => {
    const html = renderToStaticMarkup(<SourceLine source={DATA.source} />);
    if (NEXT_RELEASE.value > DATA.source.published) expect(html).toContain("Næste udgivelse er planlagt til");
    else expect(html).not.toContain("Næste udgivelse");
  });
});

describe("breadcrumb", () => {
  it("is a labelled nav with links up and the current page as text", () => {
    const html = renderToStaticMarkup(<Breadcrumb items={[{ label: "Forside", href: "/" }, { label: "Kunstig hofte", href: "/speciale/kunstig-hofte" }, { label: "Region Sjælland" }]} />);
    expect(html).toContain('aria-label="Brødkrumme"');
    expect(html.match(/<a /g)).toHaveLength(2);
    expect(html).toMatch(/aria-current="page"[^>]*>Region Sjælland</);
  });
});

describe("tick legend", () => {
  it("full form carries the national figure and courses; short form prints no figure", () => {
    const nat = nationalRecord("somatik");
    expect(renderToStaticMarkup(<TickLegend national={nat} />)).toContain('data-figure="courses"');
    const short = renderToStaticMarkup(<TickLegend national={nat} short />);
    expect(short).not.toContain("data-figure");
    expect(short).toContain("hele landet");
  });
});

describe("coverage range", () => {
  it("an inverted quarter range fails instead of passing vacuously", () => {
    expect(() => quarterRange("2K26", "4K25")).toThrow(/inverted/);
    expect(quarterRange("4K25", "1K26")).toEqual(["4K25", "1K26"]);
  });
});
