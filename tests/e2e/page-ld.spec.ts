// Pins the polish pass of 01.12.2026: home carries schema.org WebSite JSON-LD, and all 60 treatment and region pages
// carry schema.org WebPage JSON-LD alongside their BreadcrumbList, with accurate spatial/temporal coverage and source
// attribution. The 404 carries no JSON-LD; `/metode` keeps its Dataset + BreadcrumbList.
import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { REGIONS, manifest, readJson } from "./helpers";

const out = path.resolve(__dirname, "../../out");
const src = manifest.sources[0];
const groups: { slug: string; label: string; official: { title: string } }[] = readJson("data/specialties.json").groups;

type Ld = Record<string, unknown>;
const lds = (html: string): Ld[] =>
  [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([^<]*)<\/script>/g)].map((m) => JSON.parse(m[1]));

const decodeHtml = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const metaContent = (html: string, attr: string, name: string) =>
  decodeHtml(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`).exec(html)![1]);
const canonical = (html: string) => /<link rel="canonical" href="([^"]+)"/.exec(html)![1];

test("home carries one WebSite JSON-LD linked to /metode and crediting Sundhedsdatastyrelsen on isBasedOn", () => {
  const html = readFileSync(path.join(out, "index.html"), "utf8");
  const all = lds(html);
  expect(all).toHaveLength(1);
  const site = all[0];
  const origin = new URL(canonical(html)).origin;
  expect(site).toMatchObject({
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${origin}/#website`,
    name: "Speciallægetjek",
    url: `${origin}/`,
    description: metaContent(html, "name", "description"),
    inLanguage: "da",
    dateModified: src.fetchedAt.slice(0, 10),
    publisher: { "@type": "Organization", name: "Speciallægetjek", url: `${origin}/` },
    publishingPrinciples: `${origin}/metode`,
    isBasedOn: {
      "@type": "Dataset",
      name: src.dataset,
      version: src.edition,
      url: src.pageUrl,
      creator: { "@type": "GovernmentOrganization", name: src.publisher },
      publisher: { "@type": "GovernmentOrganization", name: src.publisher },
      datePublished: src.published,
    },
  });
  expect("potentialAction" in site).toBe(false);
});

test("all 60 treatment and region pages carry one WebPage JSON-LD matching page metadata, scope and published period", () => {
  const homeHtml = readFileSync(path.join(out, "index.html"), "utf8");
  const websiteId = lds(homeHtml)[0]["@id"];
  let checked = 0;

  for (const g of groups) {
    for (const r of [null, ...REGIONS]) {
      const file = r ? `speciale/${g.slug}/${r}.html` : `speciale/${g.slug}.html`;
      const html = readFileSync(path.join(out, file), "utf8");
      const pages = lds(html).filter((l) => l["@type"] === "WebPage");
      expect(pages, file).toHaveLength(1);
      const wp = pages[0];
      const url = canonical(html);
      const origin = new URL(url).origin;

      expect(wp["@context"], file).toBe("https://schema.org");
      expect(wp["@id"], file).toBe(`${url}#webpage`);
      expect(wp.url, file).toBe(url);
      expect(String(wp.url), file).not.toContain("#");
      expect(wp.name, file).toBe(metaContent(html, "property", "og:title"));
      expect(wp.description, file).toBe(metaContent(html, "name", "description"));
      expect(wp.inLanguage, file).toBe("da");
      expect(wp.dateModified, file).toBe(src.fetchedAt.slice(0, 10));
      expect(wp.isPartOf, file).toEqual({ "@type": "WebSite", "@id": websiteId, name: "Speciallægetjek", url: `${origin}/` });
      expect(wp.publisher, file).toEqual({ "@type": "Organization", name: "Speciallægetjek", url: `${origin}/` });
      expect(wp.about, file).toEqual({ "@type": "Thing", name: g.label, description: g.official.title });
      expect(wp.primaryImageOfPage, file).toEqual({
        "@type": "ImageObject",
        url: metaContent(html, "property", "og:image"),
        width: 1200,
        height: 630,
        caption: metaContent(html, "property", "og:image:alt"),
      });
      expect(wp.isBasedOn, file).toMatchObject({
        "@type": "Dataset",
        name: src.dataset,
        url: src.pageUrl,
        creator: { "@type": "GovernmentOrganization", name: src.publisher },
        publisher: { "@type": "GovernmentOrganization", name: src.publisher },
        datePublished: src.published,
      });

      if (r) {
        expect(wp.spatialCoverage, file).toMatchObject({
          "@type": "AdministrativeArea",
          containedInPlace: { "@type": "Country", name: "Danmark" },
        });
      } else {
        expect(wp.spatialCoverage, file).toEqual({ "@type": "Country", name: "Danmark" });
      }

      const expectedStart = g.slug === "boerne-og-ungdomspsykiatri" ? "2024-07-01" : "2020-01-01";
      expect(wp.temporalCoverage, file).toBe(`${expectedStart}/${src.period.latestEnd}`);
      checked++;
    }
  }
  expect(checked).toBe(60);
});

test("404 carries no JSON-LD, and live JSON-LD scripts add no visible box", async ({ page }) => {
  const notFoundHtml = readFileSync(path.join(out, "404.html"), "utf8");
  expect(lds(notFoundHtml)).toHaveLength(0);

  await page.goto("/");
  expect(await page.getByTestId("website-ld").boundingBox()).toBeNull();
  expect(JSON.parse((await page.getByTestId("website-ld").textContent())!)["@type"]).toBe("WebSite");

  for (const p of ["/speciale/kunstig-hofte", "/speciale/kunstig-hofte/syddanmark"]) {
    await page.goto(p);
    expect(await page.getByTestId("webpage-ld").boundingBox(), p).toBeNull();
    expect(JSON.parse((await page.getByTestId("webpage-ld").textContent())!)["@type"], p).toBe("WebPage");
  }
});
