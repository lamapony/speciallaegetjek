import { DATA, findGroup, findRegion, latestRecords, nationalRecord } from "./data";
import { formatDays, formatNumber } from "./format";
import { isStale } from "./stale";

/**
 * The preview image of a shared result page (funnel pass 24.11.2026 h). iMessage and WhatsApp show a shared link as
 * its image and title, mostly without the description, so a page whose description carried "53 dage" still previewed
 * as the site's generic question "Hvor længe venter man på behandling?". The card prints the page's own answer, dated
 * by its quarter, so a cached preview stays true after the next edition. Text only, from the committed data; no
 * colour or verdict, the same words as the answer block. Returns null when the page has no figure to print: that page
 * keeps the generic card, never a 0.
 */
export type OgCard = {
  /** Image path, also the static file under out/ (route handlers in src/app/og/). */
  path: string;
  /** Treatment, place and quarter, printed above the figure. */
  context: string;
  figure: string;
  /** What the figure is, in the answer block's words. */
  what: string;
  /** The comparison under the figure: the country on region cards, the regions' range on treatment cards. */
  compare: string | null;
  stale: boolean;
  /** The image's alt text: the card's text as one sentence. */
  alt: string;
};

export const OG_CARD_SIZE = { width: 1200, height: 630 } as const;

export const ogCardPath = (group: string, region?: string) => (region ? `/og/${group}/${region}.png` : `/og/${group}.png`);

export function ogCard(group: string, region?: string): OgCard | null {
  const g = findGroup(group);
  if (!g) return null;
  const period = DATA.source.period.latestLabel;
  // The quarter never splits across lines (taste: dates and quarters keep together).
  const quarter = period.replace(/ /g, "\u00a0");
  const stale = isStale(DATA.source.period.latestEnd, new Date(DATA.source.fetchedAt));
  const national = nationalRecord(g.slug);
  const regions = latestRecords(g.slug);
  const what = "gennemsnitlig ventetid fra endt udredning til behandling";

  if (!region || region === "hele-landet") {
    if (national.waitDays === null) return null;
    const waits = regions.map((r) => r.waitDays).filter((w): w is number => w !== null);
    const lo = Math.min(...waits);
    const hi = Math.max(...waits);
    const compare =
      waits.length > 1 ? (lo === hi ? `Alle regioner: ${formatDays(lo)}` : `Regionerne: fra ${formatNumber(lo)} til ${formatDays(hi)}`) : null;
    const context = `${g.label}, hele landet, ${quarter}`;
    const figure = formatDays(national.waitDays);
    return {
      path: ogCardPath(g.slug),
      context,
      figure,
      what: `${what} for patienter i hele landet`,
      compare,
      stale,
      alt: `${context.replace(/\u00a0/g, " ")}: ${figure} i gennemsnit${compare ? `. ${compare}` : ""}. Kilde: Sundhedsdatastyrelsen.`,
    };
  }

  const r = findRegion(region);
  if (!r) return null;
  const mine = regions.find((rec) => rec.region === r.slug);
  if (!mine || mine.waitDays === null) return null;
  const context = `${g.label}, ${r.name}, ${quarter}`;
  const figure = formatDays(mine.waitDays);
  const compare = national.waitDays === null ? null : `Hele landet: ${formatDays(national.waitDays)}`;
  return {
    path: ogCardPath(g.slug, r.slug),
    context,
    figure,
    what: `${what} for patienter bosat i regionen`,
    compare,
    stale,
    alt: `${context.replace(/\u00a0/g, " ")}: ${figure} i gennemsnit${compare ? `. ${compare}` : ""}. Kilde: Sundhedsdatastyrelsen.`,
  };
}
