import { formatDays, formatNumber } from "./format";
import type { Group, Region, WaitRecord } from "./types";

export const OG_IMAGES = [{ url: "/og.png", width: 1200, height: 630, alt: "Speciallægetjek: ventetid til behandling, efter region" }];

/**
 * Fields every page's Open Graph tags share. A page that sets its own `openGraph` replaces the layout's object
 * entirely, so each page spreads this in (v2 r2: treatment and region pages had lost site name, locale and type).
 */
export const OG_BASE = { type: "website" as const, locale: "da_DK", siteName: "Speciallægetjek", images: OG_IMAGES };

export const groupPath = (g: Pick<Group, "slug">) => `/speciale/${g.slug}`;
export const regionPath = (g: Pick<Group, "slug">, r: Pick<Region, "slug">) => `/speciale/${g.slug}/${r.slug}`;
/** Every region's page for one treatment, keyed by region slug: the municipality list's links (funnel pass 24.11.2026 g). */
export const regionLinks = (g: Pick<Group, "slug">, regions: Pick<Region, "slug">[]) =>
  Object.fromEntries(regions.map((r) => [r.slug, regionPath(g, r)]));
/**
 * The site name every page title ends with: the layout's title template, and home's title for a chosen treatment and
 * region (`choiceTitle` in share.ts), so the tab names the choice in the same words as the result page's own title.
 */
export const withSiteName = (title: string) => `${title} | Speciallægetjek`;
/** Page titles, shared with the 404's "Mente du" link (funnel pass 23.11.2026 e), so it names the page it opens. */
export const groupTitle = (g: Pick<Group, "seoTerm">) => `Ventetid på ${g.seoTerm} i alle regioner`;
export const regionTitle = (g: Pick<Group, "seoTerm">, r: Pick<Region, "name">) => `Ventetid på ${g.seoTerm} i ${r.name}`;

/**
 * The figures a search result or a shared link can carry (funnel pass 22.11.2026, d). Search lands on these pages
 * (TASKS.md T3) and a relative sends the link (T1); before, the snippet promised "ventetid ... udvikling og hele landet"
 * without a number, so the reader had to open the page to learn whether it was 20 or 80 days. The figure is dated by
 * its quarter in the same sentence, so a cached preview stays a true statement after the next release. `stale` is the
 * static page's own flag (the quarter was already old when the data was fetched): the description then says so too.
 * A missing figure is left out, never written as 0; with no figure to give, the description keeps its old wording.
 */
export type MetaFigures = { national: WaitRecord; regions?: WaitRecord[]; mine?: WaitRecord; stale?: boolean };

const when = (periodLabel: string, stale = false) => `${periodLabel}${stale ? " (ældre tal)" : ""}`;
const hasWait = (r: WaitRecord | undefined): r is WaitRecord & { waitDays: number } => r !== undefined && r.waitDays !== null;

export function groupMeta(g: Group, periodLabel: string, figures?: MetaFigures) {
  const where = `${g.seoTerm}${g.seoTerm.includes("sygehus") ? "" : " på sygehus"}`;
  const title = groupTitle(g);
  const regions = (figures?.regions ?? []).filter(hasWait).map((r) => r.waitDays);
  if (figures && (hasWait(figures.national) || regions.length)) {
    const parts = [
      hasWait(figures.national) ? `hele landet ${formatDays(figures.national.waitDays)}` : null,
      regions.length > 1
        ? Math.min(...regions) === Math.max(...regions)
          ? `alle regioner ${formatDays(regions[0])}`
          : `regionerne fra ${formatNumber(Math.min(...regions))} til ${formatDays(Math.max(...regions))}`
        : null,
    ].filter(Boolean);
    if (parts.length) {
      return { title, description: `Gennemsnitlig ventetid til ${where} i ${when(periodLabel, figures.stale)}: ${parts.join(", ")}. Kilde: Sundhedsdatastyrelsen.` };
    }
  }
  return {
    title,
    description: `Gennemsnitlig ventetid til ${where} i ${periodLabel}, for hver region og hele landet. Officielle tal fra Sundhedsdatastyrelsen med dato og kilde.`,
  };
}

export function regionMeta(g: Group, r: Region, periodLabel: string, figures?: MetaFigures) {
  const title = regionTitle(g, r);
  // v2 r2 cut 195-211 characters to about 150. With the figure 148-170 (tests/unit/meta-figures.test.ts); the figure
  // comes before the source, so a result that trims the end still shows the number.
  if (figures && hasWait(figures.mine)) {
    const national = hasWait(figures.national) ? `, hele landet ${formatDays(figures.national.waitDays)}` : "";
    return {
      title,
      description: `Ventetid på ${g.seoTerm} for patienter bosat i ${r.name}, ${when(periodLabel, figures.stale)}: ${formatDays(figures.mine.waitDays)} i gennemsnit${national}. Kilde: Sundhedsdatastyrelsen.`,
    };
  }
  return {
    title,
    // About 150 characters, so search results keep the source at the end (v2 r2: 195-211 were cut).
    description: `Ventetid på ${g.seoTerm} for patienter bosat i ${r.name}, ${periodLabel}: udvikling og hele landet. Kilde: Sundhedsdatastyrelsen.`,
  };
}

export const HOME_DESCRIPTION =
  "Se den gennemsnitlige ventetid til behandling på sygehus i din region, sammenlignet med resten af landet. Officielle tal fra Sundhedsdatastyrelsen, med dato og kilde.";
export const HOME_OG = { ...OG_BASE, title: "Hvor længe venter man på behandling?", description: HOME_DESCRIPTION };

/** The source fields structured data needs, as `data/manifest.json` stores them. */
export type DatasetSource = {
  publisher: string;
  dataset: string;
  edition: string;
  pageUrl: string;
  fileUrl: string;
  termsUrls: string[];
  published: string;
  fetchedAt: string;
  period: { latestLabel: string; latestEnd: string };
};

/** Like `DatasetSource`, allowing an optional `fileUrl` as in `DATA.source`. */
export type SourceDataset = Omit<DatasetSource, "fileUrl"> & { fileUrl?: string };

const siteOrg = (siteUrl: string) => ({ "@type": "Organization" as const, name: "Speciallægetjek", url: `${siteUrl}/` });
const websiteId = (siteUrl: string) => `${siteUrl}/#website`;

const downloadOf = (fileUrl: string) => ({
  "@type": "DataDownload" as const,
  encodingFormat: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  contentUrl: fileUrl,
});

/** The official source dataset inside `isBasedOn`: credits Sundhedsdatastyrelsen as creator and publisher of its own dataset. */
function sourceDataset(src: SourceDataset) {
  const agency = { "@type": "GovernmentOrganization" as const, name: src.publisher };
  return {
    "@type": "Dataset" as const,
    name: src.dataset,
    version: src.edition,
    url: src.pageUrl,
    creator: agency,
    publisher: agency,
    datePublished: src.published,
    ...(src.termsUrls[0] ? { license: src.termsUrls[0] } : {}),
    ...(src.fileUrl ? { distribution: downloadOf(src.fileUrl) } : {}),
  };
}

/**
 * schema.org Dataset for `/metode`: facts from the manifest, no figures. The page is this site's reproduction, so the
 * site is its creator and publisher, and Sundhedsdatastyrelsen is credited where it belongs: as creator and publisher of
 * the dataset it is based on, with that dataset's page, file, date and terms. Before funnel pass 24.11.2026 f the page
 * itself named Sundhedsdatastyrelsen as creator and publisher, under the official dataset's own name, and called it
 * "gengivet" while it also carries two figures of our own (the 30-day share and the median). The publisher's terms ask
 * that processed figures say so ("Kilde: Egne beregninger baseret på tal fra Sundhedsdatastyrelsen"), and a search
 * result built from this markup would have shown the agency as the source of an independent site's page.
 */
export function datasetLd(src: DatasetSource, firstQuarterStart: string, siteUrl: string) {
  const site = siteOrg(siteUrl);
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `${src.dataset} efter bopælsregion, gengivet af Speciallægetjek`,
    description:
      `Gennemsnitlig ventetid i dage til behandling på sygehus, efter patientens bopælsregion og behandlingsgruppe, pr. kvartal, med antal forløb. Tallene er gengivet fra ${src.publisher}. Andelen af forløb med højst 30 dages ventetid og medianen af regionernes gennemsnit er egne beregninger baseret på tal fra ${src.publisher}. Speciallægetjek er et uafhængigt værktøj og ikke en del af sundhedsvæsenet.`,
    url: `${siteUrl}/metode`,
    version: src.edition,
    creator: site,
    publisher: site,
    inLanguage: "da",
    dateModified: src.fetchedAt.slice(0, 10),
    temporalCoverage: `${firstQuarterStart}/${src.period.latestEnd}`,
    spatialCoverage: { "@type": "Place", name: "Danmark" },
    variableMeasured: [
      "Gennemsnitlig ventetid til behandling i dage",
      "Antal forløb",
      "Andel af forløbene med højst 30 dages ventetid (egen beregning)",
    ],
    isBasedOn: { ...sourceDataset(src), distribution: downloadOf(src.fileUrl) },
  };
}

/**
 * schema.org WebSite for `/` (polish pass 01.12.2026): names Speciallægetjek as the independent publisher, links
 * `/metode` as `publishingPrinciples` and credits Sundhedsdatastyrelsen on `isBasedOn`. No `SearchAction` (choices on
 * `/` stay in the URL hash and are never sent to a server).
 */
export function websiteLd(src: SourceDataset, siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId(siteUrl),
    name: "Speciallægetjek",
    url: `${siteUrl}/`,
    description: HOME_DESCRIPTION,
    inLanguage: "da",
    dateModified: src.fetchedAt.slice(0, 10),
    publisher: siteOrg(siteUrl),
    publishingPrinciples: `${siteUrl}/metode`,
    isBasedOn: sourceDataset(src),
  };
}

export type ResultPageLdInput = {
  path: string;
  title: string;
  description: string;
  group: Pick<Group, "label" | "official">;
  region?: Pick<Region, "name">;
  image: { url: string; width: number; height: number; alt: string };
  temporalCoverage: string | null;
  src: SourceDataset;
  siteUrl: string;
};

/**
 * schema.org WebPage for treatment and region pages (polish pass 01.12.2026): complements `BreadcrumbList` with the
 * page's own entity metadata (`about` = treatment group + official title, `spatialCoverage` = region or Denmark,
 * `temporalCoverage` = published quarter span for that page, `primaryImageOfPage` = the page's OG card) and links the
 * site via `isPartOf` (`/#website`). Speciallægetjek stays `publisher`; Sundhedsdatastyrelsen stays on `isBasedOn`.
 */
export function resultPageLd({ path, title, description, group, region, image, temporalCoverage, src, siteUrl }: ResultPageLdInput) {
  const url = `${siteUrl}${path}`;
  const denmark = { "@type": "Country" as const, name: "Danmark" };
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    name: title,
    description,
    url,
    inLanguage: "da",
    dateModified: src.fetchedAt.slice(0, 10),
    isPartOf: { "@type": "WebSite", "@id": websiteId(siteUrl), name: "Speciallægetjek", url: `${siteUrl}/` },
    publisher: siteOrg(siteUrl),
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: `${siteUrl}${image.url}`,
      width: image.width,
      height: image.height,
      caption: image.alt,
    },
    about: { "@type": "Thing", name: group.label, description: group.official.title },
    spatialCoverage: region ? { "@type": "AdministrativeArea", name: region.name, containedInPlace: denmark } : denmark,
    ...(temporalCoverage ? { temporalCoverage } : {}),
    isBasedOn: sourceDataset(src),
  };
}

/** One step of the trail for the markup: the visible crumb's words and its canonical path (no hash). */
export type LdCrumb = { name: string; path: string };

/**
 * schema.org BreadcrumbList for a page's visible trail (funnel pass 24.11.2026 j). A search result names the page by
 * this trail where the engine shows one ("Forside › Kunstig hofte › Region Syddanmark"); without it, it shows the
 * address, whose "speciale › kunstig-hofte" reads as a medical specialty and a slug. Same words as the breadcrumb on
 * the page, every step a canonical address: the way home's `#behandling=` choice stays on the page, never in markup.
 */
export function breadcrumbLd(items: LdCrumb[], siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${siteUrl}${c.path}` })),
  };
}

/** JSON for an inline `<script type="application/ld+json">`: a `<` in any value cannot close the script element. */
export const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
