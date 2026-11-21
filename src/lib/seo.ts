import type { Group, Region } from "./types";

export const OG_IMAGES = [{ url: "/og.png", width: 1200, height: 630, alt: "Speciallægetjek: ventetid til behandling, efter region" }];

/**
 * Fields every page's Open Graph tags share. A page that sets its own `openGraph` replaces the layout's object
 * entirely, so each page spreads this in (v2 r2: treatment and region pages had lost site name, locale and type).
 */
export const OG_BASE = { type: "website" as const, locale: "da_DK", siteName: "Speciallægetjek", images: OG_IMAGES };

export const groupPath = (g: Pick<Group, "slug">) => `/speciale/${g.slug}`;
export const regionPath = (g: Pick<Group, "slug">, r: Pick<Region, "slug">) => `/speciale/${g.slug}/${r.slug}`;

export function groupMeta(g: Group, periodLabel: string) {
  return {
    title: `Ventetid på ${g.seoTerm} i alle regioner`,
    description: `Gennemsnitlig ventetid til ${g.seoTerm}${g.seoTerm.includes("sygehus") ? "" : " på sygehus"} i ${periodLabel}, for hver region og hele landet. Officielle tal fra Sundhedsdatastyrelsen med dato og kilde.`,
  };
}

export function regionMeta(g: Group, r: Region, periodLabel: string) {
  return {
    title: `Ventetid på ${g.seoTerm} i ${r.name}`,
    // About 150 characters, so search results keep the source at the end (v2 r2: 195-211 were cut).
    description: `Ventetid på ${g.seoTerm} for patienter bosat i ${r.name}, ${periodLabel}: udvikling og hele landet. Kilde: Sundhedsdatastyrelsen.`,
  };
}

export const HOME_DESCRIPTION =
  "Se den gennemsnitlige ventetid til behandling på sygehus i din region, sammenlignet med resten af landet. Officielle tal fra Sundhedsdatastyrelsen, med dato og kilde.";
export const HOME_OG = { ...OG_BASE, title: "Hvor længe venter man på behandling?", description: HOME_DESCRIPTION };
