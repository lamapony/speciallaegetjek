import { DATA, findGroup, findRegion, latestRecords, nationalRecord } from "./data";
import { groupMeta, groupPath, regionMeta, regionPath } from "./seo";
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
