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
