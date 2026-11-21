import type { Group, Region } from "./types";

export const OG_IMAGES = [{ url: "/og.png", width: 1200, height: 630, alt: "Speciallægetjek: ventetid til behandling, efter region" }];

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
    description: `Hvor længe ventede patienter bosat i ${r.name} på ${g.seoTerm} i ${periodLabel}? Gennemsnit i dage, udvikling over tid og sammenligning med resten af landet. Kilde: Sundhedsdatastyrelsen.`,
  };
}
