// Funnel pass 24.11.2026 (s), TASKS.md T8: "Hvis din behandling ikke står på listen" said "Alle operationer" was the
// closest group for every operation. A shoulder, back or foot operation sits in "Operationer på knogler, muskler og led"
// (operationskapitel KN), which is on the list. The block names that group first, with the classification as source.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NOT_LISTED_EXAMPLES, NotListedBox } from "@/components/InfoBlocks";
import { CONSTANTS, LINKS, MUSCULOSKELETAL_REGIONS } from "@/lib/constants";
import specialties from "../../data/specialties.json";

const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

describe("MUSCULOSKELETAL_REGIONS", () => {
  it("holds chapter KN's eight subchapters in the classification's words, KNA to KNH", () => {
    expect(MUSCULOSKELETAL_REGIONS.value).toEqual([
      "ryg og hals",
      "skulder og overarm",
      "albue og underarm",
      "håndled og hånd",
      "bækken",
      "hofte og lår",
      "knæ og underben",
      "ankel og fod",
    ]);
  });

  it("is a listed constant whose source is the classification /metode already links, so /metode shows it", () => {
    expect(CONSTANTS).toContain(MUSCULOSKELETAL_REGIONS);
    expect(MUSCULOSKELETAL_REGIONS.sourceUrl).toBe(LINKS.sksOperationClassification);
    expect(MUSCULOSKELETAL_REGIONS.verifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(MUSCULOSKELETAL_REGIONS.label).toBe(
      "Operationer på knogler, muskler og led (operationskapitel KN): operationer på ryg og hals, skulder og overarm, albue og underarm, håndled og hånd, bækken, hofte og lår, knæ og underben samt ankel og fod",
    );
  });

  it("belongs to the group that maps chapter KN", () => {
    const g = specialties.groups.find((x) => x.slug === "knogler-muskler-led")!;
    expect(g.label).toBe("Operationer på knogler, muskler og led");
    expect(g.official.label).toMatch(/^KN\b/);
  });
});

describe("NotListedBox", () => {
  const html = renderToStaticMarkup(<NotListedBox />);
  const closest = text(html.match(/<p[^>]*data-testid="not-listed-closest"[^>]*>([\s\S]*?)<\/p>/)![1]);

  it("every example body part is inside one of KN's subchapters", () => {
    for (const part of NOT_LISTED_EXAMPLES) {
      expect(MUSCULOSKELETAL_REGIONS.value.some((r) => r.split(/,? og | /).includes(part)), part).toBe(true);
    }
  });

  it("names the musculoskeletal group first, then all operations, then somatik, with the source", () => {
    expect(closest).toBe(
      "Skal du opereres i knogler, muskler eller led, for eksempel i ryg, skulder, hånd, hofte, knæ eller fod, kommer " +
        "Operationer på knogler, muskler og led nærmest. Ved andre operationer er det Alle operationer, og ellers Alle " +
        "behandlinger på sygehus (somatik). Alle tre er gennemsnit for mange slags forløb. De viser niveauet i " +
        "regionerne, ikke ventetiden på netop din behandling. Kilde: Sundhedsdatastyrelsens klassifikation af operationer.",
    );
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    const i = (h: string) => hrefs.indexOf(h);
    expect(i("/speciale/knogler-muskler-led")).toBeGreaterThan(-1);
    expect(i("/speciale/knogler-muskler-led")).toBeLessThan(i("/speciale/alle-operationer"));
    expect(i("/speciale/alle-operationer")).toBeLessThan(i("/speciale/somatik"));
    expect(hrefs).toContain(LINKS.sksOperationClassification);
  });

  it("no longer says all operations is closest for any operation", () => {
    expect(text(html)).not.toContain("Skal du opereres, kommer Alle operationer nærmest");
  });
});

// These links change treatment, so the reader should not lose the region already chosen on home.
describe("NotListedBox region links", () => {
  for (const region of ["hovedstaden", "midtjylland", "nordjylland", "sjaelland", "syddanmark", "hele-landet", undefined, "unknown"]) {
    it(`keeps the region for each closest group: ${region}`, () => {
      const html = renderToStaticMarkup(<NotListedBox region={region} />);
      const links = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]).filter((href) => href.startsWith("/speciale/"));
      const suffix = region && region !== "hele-landet" && region !== "unknown" ? `/${region}` : "";
      expect(links).toEqual(["knogler-muskler-led", "alle-operationer", "somatik"].map((g) => `/speciale/${g}${suffix}`));
      expect(text(html)).toBe(text(renderToStaticMarkup(<NotListedBox />)));
    });
  }
});
