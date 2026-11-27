// Funnel pass 24.11.2026 (f): /metode's schema.org Dataset names this site as the page's creator and publisher, and
// credits Sundhedsdatastyrelsen on the dataset it is based on; the description marks our own figures.
import { describe, expect, it } from "vitest";
import manifest from "../../data/manifest.json";
import { DATA } from "@/lib/data";
import { datasetLd } from "@/lib/seo";

const src = manifest.sources[0];
const site = "https://example.dk";
const ld = datasetLd(src, DATA.quarters[0].start, site);

describe("datasetLd", () => {
  it("is this site's reproduction: the site is creator and publisher, not the agency", () => {
    for (const who of [ld.creator, ld.publisher]) {
      expect(who).toEqual({ "@type": "Organization", name: "Speciallægetjek", url: "https://example.dk/" });
    }
    expect(JSON.stringify([ld.creator, ld.publisher])).not.toContain(src.publisher);
    expect(ld.url).toBe("https://example.dk/metode");
    expect(ld.name).not.toBe(src.dataset);
    expect(ld.name).toContain("Speciallægetjek");
  });

  it("credits Sundhedsdatastyrelsen on the source dataset, with its page, file, date and terms", () => {
    const agency = { "@type": "GovernmentOrganization", name: "Sundhedsdatastyrelsen" };
    expect(ld.isBasedOn).toMatchObject({
      "@type": "Dataset",
      name: src.dataset,
      version: src.edition,
      url: src.pageUrl,
      creator: agency,
      publisher: agency,
      datePublished: src.published,
      license: src.termsUrls[0],
    });
    expect(ld.isBasedOn.distribution.contentUrl).toBe(src.fileUrl);
    expect(ld.isBasedOn.distribution.contentUrl).toMatch(/^https:\/\/cdn1\.gopublic\.dk\/sundhedsdatastyrelsen\/.+\.xlsx$/);
  });

  it("marks the processed figures with the terms' wording and says the site is independent", () => {
    expect(ld.description).toContain("egne beregninger baseret på tal fra Sundhedsdatastyrelsen");
    expect(ld.description).toContain("højst 30 dages ventetid");
    expect(ld.description).toContain("medianen");
    expect(ld.description).toContain("uafhængigt værktøj");
    expect(ld.description).not.toMatch(/\d+ dage\b|\d+ %/); // no figures, so the markup never goes stale between editions
    expect(ld.variableMeasured).toContain("Andel af forløbene med højst 30 dages ventetid (egen beregning)");
  });

  it("keeps the period, place and fetch date from the data", () => {
    expect(ld.temporalCoverage).toBe(`${DATA.quarters[0].start}/${src.period.latestEnd}`);
    expect(ld.spatialCoverage).toEqual({ "@type": "Place", name: "Danmark" });
    expect(ld.dateModified).toBe(src.fetchedAt.slice(0, 10));
    expect(ld.version).toBe(src.edition);
  });
});
