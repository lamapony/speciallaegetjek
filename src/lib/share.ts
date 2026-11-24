import { DATA, findGroup, findRegion, latestRecords, nationalRecord } from "./data";
import { OG_CARD_SIZE, ogCard } from "./og-card";
import { OG_IMAGES, groupMeta, groupPath, regionMeta, regionPath, withSiteName } from "./seo";
import { isStale } from "./stale";

export type PageMeta = { path: string; title: string; description: string };

/**
 * A result page's address, title and description, from the committed data. One function for both the page's own
 * metadata (search snippet, link preview) and the "Send tallene til en anden" button (funnel pass 23.11.2026 g), so the
 * text a reader sends is the text the preview shows. A region of "hele-landet" (home's default) or none is the
 * treatment page; returns null for an unknown treatment or region.
 */
export function pageMeta(group: string, region?: string): PageMeta | null {
  const g = findGroup(group);
  if (!g) return null;
  const period = DATA.source.period.latestLabel;
  const stale = isStale(DATA.source.period.latestEnd, new Date(DATA.source.fetchedAt));
  const national = nationalRecord(g.slug);
  if (!region || region === "hele-landet") {
    return { path: groupPath(g), ...groupMeta(g, period, { national, regions: latestRecords(g.slug), stale }) };
  }
  const r = findRegion(region);
  if (!r) return null;
  const mine = latestRecords(g.slug).find((rec) => rec.region === r.slug);
  return { path: regionPath(g, r), ...regionMeta(g, r, period, { national, mine, stale }) };
}

/**
 * A result page's Open Graph image: its own card with the figure (`/og/{treatment}.png`, `/og/{treatment}/{region}.png`,
 * funnel pass 24.11.2026 h), or the generic `/og.png` when the page has no figure to print.
 */
export function resultOgImages(group: string, region?: string) {
  const card = ogCard(group, region);
  return card ? [{ url: card.path, ...OG_CARD_SIZE, alt: card.alt }] : OG_IMAGES;
}

/**
 * Home's document title for a choice the address carries (a link someone sent, the breadcrumb's way home, or a picker
 * the reader changed): the result page's own full title, "Ventetid på kunstig hofte i Region Nordjylland |
 * Speciallægetjek". The tab, a bookmark, "Føj til hjemmeskærm" and the browser history named every choice
 * "Speciallægetjek: ventetid til behandling i din region", so a reader with two treatments in two tabs, or one saved
 * for later, could not tell them apart (funnel pass 24.11.2026 i). Null for an unknown treatment or region.
 */
export function choiceTitle(group: string, region: string): string | null {
  const meta = pageMeta(group, region);
  return meta ? withSiteName(meta.title) : null;
}
