// Polish pass 01.12.2026: WebSite JSON-LD on `/` and WebPage JSON-LD on all 60 result pages, keeping
// Speciallægetjek as publisher of this site's pages and Sundhedsdatastyrelsen on the source dataset in `isBasedOn`.
import { describe, expect, it } from "vitest";
import manifest from "../../data/manifest.json";
import { DATA, findGroup, findRegion, publishedPeriod } from "@/lib/data";
import { HOME_DESCRIPTION, resultPageLd, websiteLd } from "@/lib/seo";
import { pageMeta, resultOgImages } from "@/lib/share";

const src = manifest.sources[0];
const site = "https://example.dk";

describe("websiteLd", () => {
  const ld = websiteLd(src, site);

  it("describes the site in Danish, links /metode and has no SearchAction", () => {
    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("WebSite");
    expect(ld["@id"]).toBe("https://example.dk/#website");
    expect(ld.name).toBe("Speciallægetjek");
    expect(ld.url).toBe("https://example.dk/");
    expect(ld.description).toBe(HOME_DESCRIPTION);
    expect(ld.inLanguage).toBe("da");
    expect(ld.dateModified).toBe(src.fetchedAt.slice(0, 10));
    expect(ld.publishingPrinciples).toBe("https://example.dk/metode");
    expect("potentialAction" in ld).toBe(false);
  });

  it("names Speciallægetjek as publisher and credits Sundhedsdatastyrelsen on isBasedOn", () => {
    expect(ld.publisher).toEqual({ "@type": "Organization", name: "Speciallægetjek", url: "https://example.dk/" });
    expect(JSON.stringify(ld.publisher)).not.toContain(src.publisher);
    const agency = { "@type": "GovernmentOrganization", name: src.publisher };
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
    expect(ld.isBasedOn.distribution?.contentUrl).toBe(src.fileUrl);
  });

  it("omits distribution when fileUrl is absent", () => {
    const withoutFile = websiteLd({ ...src, fileUrl: undefined }, site);
    expect("distribution" in withoutFile.isBasedOn).toBe(false);
  });
});

describe("resultPageLd", () => {
  const hip = findGroup("kunstig-hofte")!;
  const syd = findRegion("syddanmark")!;
  const siteLd = websiteLd(src, site);

  it("describes a treatment page with Denmark coverage and links WebSite via @id", () => {
    const meta = pageMeta(hip.slug)!;
    const ld = resultPageLd({
      ...meta,
      group: hip,
      image: resultOgImages(hip.slug)[0],
      temporalCoverage: publishedPeriod(hip.slug),
      src: DATA.source,
      siteUrl: site,
    });
    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("WebPage");
    expect(ld["@id"]).toBe("https://example.dk/speciale/kunstig-hofte#webpage");
    expect(ld.url).toBe("https://example.dk/speciale/kunstig-hofte");
    expect(ld.name).toBe(meta.title);
    expect(ld.description).toBe(meta.description);
    expect(ld.inLanguage).toBe("da");
    expect(ld.isPartOf).toEqual({ "@type": "WebSite", "@id": siteLd["@id"], name: "Speciallægetjek", url: "https://example.dk/" });
    expect(ld.publisher).toEqual({ "@type": "Organization", name: "Speciallægetjek", url: "https://example.dk/" });
    expect(ld.about).toEqual({ "@type": "Thing", name: hip.label, description: hip.official.title });
    expect(ld.spatialCoverage).toEqual({ "@type": "Country", name: "Danmark" });
    expect(ld.temporalCoverage).toBe(`${DATA.quarters[0].start}/${src.period.latestEnd}`);
    expect(ld.primaryImageOfPage).toEqual({
      "@type": "ImageObject",
      url: "https://example.dk/og/kunstig-hofte.png",
      width: 1200,
      height: 630,
      caption: resultOgImages(hip.slug)[0].alt,
    });
    expect(ld.isBasedOn.creator).toEqual({ "@type": "GovernmentOrganization", name: "Sundhedsdatastyrelsen" });
  });

  it("describes a region page with AdministrativeArea coverage inside Denmark", () => {
    const meta = pageMeta(hip.slug, syd.slug)!;
    const ld = resultPageLd({
      ...meta,
      group: hip,
      region: syd,
      image: resultOgImages(hip.slug, syd.slug)[0],
      temporalCoverage: publishedPeriod(hip.slug, syd.slug),
      src: DATA.source,
      siteUrl: site,
    });
    expect(ld["@id"]).toBe("https://example.dk/speciale/kunstig-hofte/syddanmark#webpage");
    expect(ld.url).toBe("https://example.dk/speciale/kunstig-hofte/syddanmark");
    expect(ld.spatialCoverage).toEqual({
      "@type": "AdministrativeArea",
      name: "Region Syddanmark",
      containedInPlace: { "@type": "Country", name: "Danmark" },
    });
    expect(ld.primaryImageOfPage.url).toBe("https://example.dk/og/kunstig-hofte/syddanmark.png");
  });

  it("omits temporalCoverage when no quarter has a published figure", () => {
    const meta = pageMeta(hip.slug)!;
    const ld = resultPageLd({
      ...meta,
      group: hip,
      image: resultOgImages(hip.slug)[0],
      temporalCoverage: null,
      src: DATA.source,
      siteUrl: site,
    });
    expect("temporalCoverage" in ld).toBe(false);
  });
});

describe("publishedPeriod", () => {
  it("uses the group's first published quarter, so late-starting series never claim earlier years", () => {
    expect(publishedPeriod("somatik")).toBe(`2020-01-01/${src.period.latestEnd}`);
    expect(publishedPeriod("kunstig-hofte", "syddanmark")).toBe(`2020-01-01/${src.period.latestEnd}`);
    expect(publishedPeriod("boerne-og-ungdomspsykiatri")).toBe(`2024-07-01/${src.period.latestEnd}`);
    expect(publishedPeriod("boerne-og-ungdomspsykiatri", "syddanmark")).toBe(`2024-07-01/${src.period.latestEnd}`);
  });

  it("returns null for unknown groups, unknown regions or all-missing series", () => {
    expect(publishedPeriod("findes-ikke")).toBeNull();
    expect(publishedPeriod("somatik", "findes-ikke")).toBeNull();
    const empty = {
      ...DATA,
      values: { somatik: { syddanmark: DATA.quarters.map(() => [null, null, null] as [null, null, null]) } },
    };
    expect(publishedPeriod("somatik", "syddanmark", empty)).toBeNull();
  });
});
