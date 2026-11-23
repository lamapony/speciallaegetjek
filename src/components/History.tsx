import { DATA } from "@/lib/data";
import { formatDays } from "@/lib/format";
import type { WaitRecord } from "@/lib/types";
import { SourceLine } from "./SourceLine";
import { StaleFlag } from "./StaleFlag";

function Cell({ record, bold = false }: { record: WaitRecord; bold?: boolean }) {
  return record.waitDays !== null ? (
    <span data-figure="wait">{formatDays(record.waitDays)}</span>
  ) : (
    <span className={`text-muted ${bold ? "font-normal" : ""}`}>Ikke offentliggjort</span>
  );
}

/** The history table's heading id on treatment and region pages; home and the answer link to it. */
export const HISTORY_ID = "udvikling";

/**
 * One link from the answer to the history block on the same page, in the words home uses for the same destination
 * ("Udvikling over tid i {region}" / "... i hele landet"). Funnel pass 22.11.2026 (h): the history sat 1.5 screens
 * down at 1440 and 2.2 at 375, behind the note and the next step, and nothing in the first screen said it was there;
 * a reader from a search ("is it getting longer here?", TASKS.md T3) had to scroll past everything to find out.
 *
 * Funnel pass 23.11.2026 (b): above the link, the same place's figure for the same quarter a year before, so T3's
 * "up or down?" is answered next to the figure, not only by reading eight rows two screens down. A plain figure with its
 * quarter, no verb and no arrow: the publisher asks for caution on comparing over time, and that caution sits with the
 * table the link leads to. The figure is the table's fifth row, so the two never disagree. Left out when the data does
 * not reach a year back; a year-old figure that was not published reads "Ikke offentliggjort", never 0. `gap`: on
 * region pages the line sits under the national line as its pair; on treatment pages it follows the figure's sentence.
 */
export function HistoryJump({ place, yearAgo, where, gap = "mt-1" }: { place: string; yearAgo?: WaitRecord | null; where?: string; gap?: string }) {
  return (
    <>
      {yearAgo && where && (
        <p className={`${gap} text-base text-muted`} data-testid="year-ago" data-record-id={yearAgo.id}>
          Et år før {where}:{" "}
          {yearAgo.waitDays !== null ? (
            <span data-figure="wait" className="tabular keep font-bold text-ink">{formatDays(yearAgo.waitDays)}</span>
          ) : (
            "Ikke offentliggjort"
          )}{" "}
          (<span className="keep">{yearAgo.periodLabel}</span>)
        </p>
      )}
      <p className="mt-1">
        <a href={`#${HISTORY_ID}`} className="inline-flex min-h-11 items-center" data-testid="history-jump">
          Udvikling over tid i {place}
        </a>
      </p>
    </>
  );
}

/**
 * The history block: the last quarters as a table, newest first, with the caution on comparing over time and its own
 * source line. On a region page the region's column comes first and the national column beside it; on a treatment page
 * (`region` left out) the table holds the national column only.
 * Funnel pass 22.11.2026 (f): the treatment page had no history, and home with "Hele landet" (the default) had no link
 * to one, so "is the wait getting longer in the country?" could only be answered from a region page's second column.
 */
export function HistoryBlock({ national, region, headingId, testId, className = "mt-12" }: { national: WaitRecord[]; region?: { name: string; rows: WaitRecord[] }; headingId: string; testId: string; className?: string }) {
  const newest = (region?.rows ?? national)[0];
  return (
    <section aria-labelledby={headingId} className={`${className} rounded-[var(--radius-panel)] border border-line bg-surface p-3 xs:p-4 sm:p-6`} data-testid={testId}>
      <div data-testid="history">
        <h2 id={headingId} className="text-base font-bold">
          {region ? <>Udvikling, seneste {national.length} kvartaler</> : <>Udvikling i hele landet, seneste {national.length} kvartaler</>}
        </h2>
        {/* The newest row decides: older rows are history by design, but the whole table is old once the newest is. */}
        <StaleFlag periodEnd={newest.periodEnd} className="mt-2 inline-block" />
        {/* The table spans the panel, as every evidence table does (DESIGN.md); at 1440 a fitted table left half the panel
            empty (v2 r1 carried item). The caution note keeps the running-text measure. */}
        <div>
          <table className="tabular mt-2 w-full text-left text-base [overflow-wrap:anywhere]">
            <caption className="sr-only">
              Gennemsnitlig ventetid i dage for {region ? <>{region.name} og hele landet</> : <>hele landet</>}, pr. kvartal
            </caption>
            <thead>
              <tr className="border-b border-line text-sm text-muted">
                <th scope="col" className="py-2 pr-3 align-bottom font-normal sm:pr-8">Kvartal</th>
                {region && (
                  <th scope="col" className="py-2 pr-3 text-right align-bottom font-normal sm:pr-8">
                    <span className="hidden sm:inline">Bosat i </span>{region.name.replace("Region ", "")}
                  </th>
                )}
                <th scope="col" className="py-2 text-right align-bottom font-normal">Hele landet</th>
              </tr>
            </thead>
            <tbody>
              {national.map((n, i) => {
                const h = region ? region.rows[i] : n;
                return (
                  <tr key={h.id} className="border-b border-line" data-testid="history-row" data-record-id={h.id}>
                    <th scope="row" className="keep py-2 pr-3 font-normal sm:pr-8">
                      {/* Written out as everywhere else from 40rem; phones show the abbreviation. Screen readers hear the
                          quarter written out at every width: an <abbr title> is not read by VoiceOver or NVDA, so on
                          phones every cell of the row was announced as "2. kvt. 2026" (a11y pass 22.11.2026). */}
                      <span aria-hidden="true" className="sm:hidden">{h.periodLabel.replace("kvartal", "kvt.")}</span>
                      <span className="sr-only sm:not-sr-only">{h.periodLabel}</span>
                    </th>
                    {region && (
                      <td className="py-2 pr-3 text-right font-bold sm:pr-8"><Cell record={h} bold /></td>
                    )}
                    {/* Alone on a treatment page, the national column is the table's figure and reads bold like the region's. */}
                    <td className={`py-2 text-right ${region ? "" : "font-bold"}`}><Cell record={n} bold={!region} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-3 max-w-measure text-sm text-muted">
            Sundhedsdatastyrelsen opfordrer til ekstra varsomhed ved sammenligning over tid, fordi registreringen stadig ensrettes.
          </p>
        </div>
        <SourceLine source={DATA.source} />
      </div>
    </section>
  );
}
