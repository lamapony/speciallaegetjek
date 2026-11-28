import Link from "next/link";
import { DATA, latestIndex, makeRecord, placeRegions } from "@/lib/data";
import { formatDays } from "@/lib/format";
import { groupPath, regionPath } from "@/lib/seo";
import type { Group } from "@/lib/types";
import { NotListedHelp, RightsBox } from "./InfoBlocks";
import { SourceLine } from "./SourceLine";
import { StaleFlag } from "./StaleFlag";

/** Anchor of the side column's treatment list: the result pages' phone jump and home's "Andre behandlinger" link land on it. */
export const OTHER_TREATMENTS_ID = "andre-behandlinger";

/**
 * Below 64rem, one link from the answer to "Andre behandlinger" at the end of the page, in home's words: "Andre
 * behandlinger i {region}" on region pages (the list keeps the region), "... i hele landet" on treatment pages (the
 * list carries the country's figures). Funnel pass 26.11.2026 b: it sat after the note and the municipality list,
 * 1,637 to 1,909 px under the figure at 375 (2,026 to 2,331 px from the top), while home prints the same link inside
 * the answer under "Udvikling over tid". A reader who landed from a search on the wrong group, or wants a second
 * treatment's figure, had to scroll past the whole note to learn the list was there. It now sits in the answer panel
 * under "Hvis du selv vil vælge sygehus", so the panel names all three places the answer leads to. A move, not a
 * second link. From 64rem the list is beside the result, so the link is hidden there; it does nothing on paper.
 */
export function OtherTreatmentsJump({ place }: { place: string }) {
  return (
    <p className="lg:hidden print:hidden">
      <a href={`#${OTHER_TREATMENTS_ID}`} className="inline-flex min-h-11 items-center" data-testid="other-treatments-jump">
        Andre behandlinger i {place}
      </a>
    </p>
  );
}

/**
 * The side column of treatment and region pages (v2 r1). From 64rem it starts with the next step (choosing a
 * hospital), so it is on the first screen; below 64rem that block follows the ranked list in the main column instead
 * (the page renders it there with `lg:hidden`). Then the navigation: "Andre behandlinger" comes first on both page
 * kinds, carrying each other treatment's figure for the page's scope (region on region pages, funnel pass 22.11.2026 k;
 * country on treatment pages, funnel pass 25.11.2026 j) so T6's second figure sits on the 1440 × 900 first screen
 * (treatment pages moved here in funnel pass 25.11.2026 o: before, "Regioner" duplicated the five links in WaitList
 * right beside it and left only 1 to 2 of 9 treatments above the fold). "Regioner" follows. Not sticky: the column is
 * taller than a laptop screen, and a sticky element taller than the viewport hides its own end.
 */
export function Rail({ group, current }: { group: Group; current?: string }) {
  const region = current ? placeRegions().find((r) => r.slug === current) : undefined;
  // On paper the link-only list ("Regioner") is left out (print:hidden): a link list does nothing there. The
  // other-treatment figures print, with their source line (funnel pass 24.11.2026 n; treatment pages since 25.11 j).
  const regions = (
    <div className="print:hidden">
      <h2 className="text-base font-bold text-muted">Regioner</h2>
      <ul className="mt-2">
        {placeRegions().map((r) => (
          <li key={r.slug}>
            {r.slug === current ? (
              <span aria-current="page" className="inline-flex min-h-11 items-center border-l-4 border-spruce pl-3 font-bold">{r.name}</span>
            ) : (
              <Link href={regionPath(group, r)} className="inline-flex min-h-11 items-center">{r.name}</Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
  // Funnel pass 22.11.2026 (k): on a region page every other treatment carries its own figure for the same region and
  // quarter, so comparing two treatments where you live (TASKS.md T6) needs no tap; before, the list was names only and
  // each second figure cost a page load. A figure block needs its source line, so the list is a section with one.
  const others = DATA.groups.filter((o) => o.slug !== group.slug);
  // Funnel pass 25.11.2026 j: a treatment page's list carries the country's figure for each other treatment, as the
  // region page's list carries the region's. Before, its 9 rows were names only, so a reader who landed from a search
  // ("ventetid kunstig hofte") and wanted the knee too paid a page load per figure, and the paper kept no list at all.
  // The page and every figure on it are national, so a row has one figure and no "hele landet" line under it.
  const scope = region?.slug ?? "hele-landet";
  const treatments = (
    <section aria-labelledby={OTHER_TREATMENTS_ID} data-testid="other-treatments">
      <h2 id={OTHER_TREATMENTS_ID} className="text-base font-bold text-muted">
        Andre behandlinger{region && <> <span className="keep">i {region.name}</span></>}
      </h2>
      <p className="mt-1 text-sm text-muted" data-testid="other-treatments-basis">
        {region ? "Gennemsnitlig ventetid for patienter bosat i regionen" : "Gennemsnitlig ventetid i hele landet"},{" "}
        <span className="keep">{DATA.quarters[latestIndex()].label}</span>
      </p>
      <StaleFlag periodEnd={DATA.quarters[latestIndex()].end} className="mt-1 block" />
      <ul className="mt-2">
        {others.map((o) => {
          const rec = makeRecord(DATA, o.slug, scope, latestIndex());
          const nat = region ? makeRecord(DATA, o.slug, "hele-landet", latestIndex()) : undefined;
          return (
            // Enlarged text (the browser's text size setting): a one-word name like "Galdestensoperation" plus its
            // figure no longer fit one phone line, and the row pushed every region page sideways (funnel pass
            // 24.11.2026 k). Where the screen is under 20em wide (a phone with text at 150 % or more; 320 px at
            // default size is 20em), every row stacks: the name, its figure under it, then a gap before the next
            // name, so a figure is never nearer the next name than its own. From 20em the row is as before, and still
            // wraps if a long word and the figure cannot share a line: the name's flex basis is its longest word. The
            // name may shrink to the line, so a word wider than the line breaks (body's overflow-wrap). Stacked, the
            // name's tap target is 44 CSS px, not 2.75rem, which grows with the text: one-line names sat in 88 px.
            <li key={o.slug} className="flex flex-col items-start pb-3 min-[20em]:flex-row min-[20em]:flex-wrap min-[20em]:items-center min-[20em]:justify-between min-[20em]:gap-x-4 min-[20em]:pb-0">
              <Link href={region ? regionPath(o, region) : groupPath(o)} className="inline-flex min-h-[44px] min-w-0 max-w-full items-center min-[20em]:min-h-11 min-[20em]:grow min-[20em]:basis-[min-content]">
                <span className="min-w-0">{o.label}</span>
              </Link>
              {/* Funnel pass 25.11.2026 b: the country's figure for the same treatment and quarter under the region's,
                  as everywhere else a regional figure stands ("Hele landet: 41 dage", "(hele landet 52 %)"). The two
                  lines (24 + 20 px) fit the row's 44 px, so the list grows only 2 to 6 px. Stacked under the name at large
                  text, right-aligned beside it from 20em (and at the right edge if a long name pushes it to its own line). */}
              <span className="flex shrink-0 flex-col items-start min-[20em]:ml-auto min-[20em]:items-end">
                {rec.waitDays === null ? (
                  <span className="text-sm text-muted" data-testid="other-treatment-figure">Ikke offentliggjort</span>
                ) : (
                  <span className="tabular keep" data-figure="wait" data-testid="other-treatment-figure">{formatDays(rec.waitDays)}</span>
                )}
                {nat && nat.waitDays !== null && (
                  <span className="tabular keep text-sm text-muted" data-testid="other-treatment-national">
                    hele landet {formatDays(nat.waitDays)}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <SourceLine source={DATA.source} />
    </section>
  );
  return (
    <aside className="mt-12 lg:mt-0">
      <RightsBox className="hidden lg:block" headingId="rettigheder-rail" rule={false} group={group.slug} />
      {/* Between 48rem and 64rem the two lists sit side by side, so the page does not end in a long single file of links.
          From 64rem the nav follows the next step at the nav's own 24 px rhythm (was 32 px): the Mit Sygehusvalg search
          name (funnel pass 23.11.2026 n) took one line, and T6's links must stay on the 1440 × 900 first screen.
          Funnel pass 25.11.2026 o: both page kinds put "Andre behandlinger" before "Regioner" now that treatment pages'
          list carries the country's figures too (25.11.2026 j), lifting 7 to 8 of 9 rows onto the 1440 × 900 screen. */}
      <nav aria-label="Regioner og andre behandlinger" className="space-y-6 md:grid md:grid-cols-2 md:gap-x-6 md:space-y-0 lg:mt-6 lg:block lg:space-y-6">
        <div>
          {treatments}
          {/* Funnel pass 28.11.2026 a: right after the 9 other treatments, closed by default (0 rows moved on 1440 × 900). */}
          <NotListedHelp group={group.slug} region={region?.slug} className="mt-2" />
        </div>
        {regions}
      </nav>
    </aside>
  );
}
