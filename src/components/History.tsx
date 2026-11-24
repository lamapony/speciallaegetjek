import { DATA, registrationNote } from "@/lib/data";
import { formatDays } from "@/lib/format";
import type { WaitRecord } from "@/lib/types";
import { SourceLine } from "./SourceLine";
import { StaleFlag } from "./StaleFlag";

function Cell({ record, bold = false, flagged = false }: { record: WaitRecord; bold?: boolean; flagged?: boolean }) {
  return (
    <>
      {record.waitDays !== null ? (
        <span data-figure="wait">{formatDays(record.waitDays)}</span>
      ) : (
        <span className={`text-muted ${bold ? "font-normal" : ""}`}>Ikke offentliggjort</span>
      )}
      {/* Funnel pass 24.11.2026 (c): the publisher's own warning on this cell, in words, on its own line under the
          figure; the sentence it stands for follows the table ("Påvirket af fejl:"). No symbol or numbered marker. */}
      {/* The space keeps "45 dage Påvirket af fejl" two words for screen readers and copy, though the flag is a block. */}
      {flagged && " "}
      {flagged && (
        <span className="block text-sm font-normal text-muted" data-testid="registration-flag">
          Påvirket af fejl
        </span>
      )}
    </>
  );
}

/**
 * The publisher's notes behind the "Påvirket af fejl" cells of one table, each once, quoted as written: Sundhedsdatastyrelsen
 * names the quarters where a region's figures are "påvirket af fejl og mangler i registrering og indberetning" after a new
 * patient record system (EPJ), and Region Syddanmark's 2022 (84, 87, 100 and 79 days for a new hip) read like any other year.
 * Quoted, not retold: the month of the system change and the "særligt" stay the publisher's words.
 */
function RegistrationNotes({ rows }: { rows?: WaitRecord[] }) {
  const notes = [...new Set((rows ?? []).map((r) => registrationNote(r)).filter((n) => n !== null))];
  if (!notes.length) return null;
  return (
    <>
      {notes.map((n) => (
        <p key={n.text} className="mt-3 max-w-measure text-sm text-muted" data-testid="registration-note">
          <strong className="text-ink">Påvirket af fejl:</strong> Sundhedsdatastyrelsen skriver: »{n.text}«
        </p>
      ))}
    </>
  );
}

/**
 * The publisher's caveat for the older quarters, quoted as written (funnel pass 24.11.2026 d): Sundhedsdatastyrelsen
 * writes that the wait "i flere af kvartalerne kan være påvirket af sygehusenes prioritering af COVID-19". The older
 * quarters reach back to 1. kvartal 2020, and no page said it. The publisher names no quarters and no figure, so no cell
 * is marked and no figure is called high or low because of it; the sentence sits once
 * under the older table, where the covid years are; the eight newest quarters (from 3. kvartal 2024) do not carry it.
 * Nothing when the file has no such sentence.
 */
export function CovidNote({ note = DATA.source.covidNote }: { note?: string | null }) {
  if (!note) return null;
  return (
    <p className="mt-3 max-w-measure text-sm text-muted" data-testid="covid-note">
      <strong className="text-ink">Covid-19:</strong> Sundhedsdatastyrelsen skriver: »{note}«
    </p>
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
      {where && <YearAgoLine record={yearAgo} where={where} className={gap} />}
      <p className="mt-1">
        <a href={`#${HISTORY_ID}`} className="inline-flex min-h-11 items-center" data-testid="history-jump">
          Udvikling over tid i {place}
        </a>
      </p>
    </>
  );
}

/**
 * "Et år før {where}: N dage ({kvartal})", the line `HistoryJump` prints on result pages. Home's answer prints it too,
 * under the share within 30 days (funnel pass 23.11.2026 m): home is the page a reader is sent and the page the
 * breadcrumb leads back to, and with a region chosen it answered "is it getting longer here?" only through a link to
 * another page. Left out without a record; a year-old figure that was not published reads "Ikke offentliggjort".
 */
export function YearAgoLine({ record, where, className = "mt-1" }: { record?: WaitRecord | null; where: string; className?: string }) {
  if (!record) return null;
  return (
    <p className={`${className} text-base text-muted`} data-testid="year-ago" data-record-id={record.id}>
      Et år før {where}:{" "}
      {record.waitDays !== null ? (
        <span data-figure="wait" className="tabular keep font-bold text-ink">{formatDays(record.waitDays)}</span>
      ) : (
        "Ikke offentliggjort"
      )}{" "}
      (<span className="keep">{record.periodLabel}</span>)
    </p>
  );
}

/** Quarters in the history table itself; older quarters sit in a closed disclosure under it. */
export const RECENT_QUARTERS = 8;

type Place = { name: string; rows: WaitRecord[] };

/**
 * The older quarters, newest first, with the oldest quarters cut off while no column of the table has a figure (the
 * publisher's børne- og ungdomspsykiatri series starts in 3rd quarter 2024, so its region page would otherwise list 18
 * rows of "Ikke offentliggjort"). A gap inside the series stays, written "Ikke offentliggjort", never 0.
 */
export function olderRows(national: WaitRecord[], region?: WaitRecord[], recent = RECENT_QUARTERS) {
  let end = national.length;
  while (end > recent && national[end - 1].waitDays === null && (region?.[end - 1]?.waitDays ?? null) === null) end--;
  return { national: national.slice(recent, end), region: region?.slice(recent, end) };
}

/**
 * The oldest quarter with a figure in either column, when the rows passed in run further back than that, else null.
 * Funnel pass 23.11.2026 (o): `olderRows` drops those empty quarters, so børne- og ungdomspsykiatri's table ended at
 * 3. kvartal 2024 with no "Ældre kvartaler" and no word why, while every other group's pages reach 1. kvartal 2020 and
 * `/metode` names that as the source period. The reader could not tell an empty source from a page that left years out.
 */
export function seriesStart(national: WaitRecord[], region?: WaitRecord[]): WaitRecord | null {
  let i = national.length - 1;
  while (i >= 0 && national[i].waitDays === null && (region?.[i]?.waitDays ?? null) === null) i--;
  return i >= 0 && i < national.length - 1 ? national[i] : null;
}

function HistoryTable({ national, region, caption, rowTestId, className }: { national: WaitRecord[]; region?: Place; caption: string; rowTestId: string; className: string }) {
  return (
    <table className={`tabular w-full text-left text-base [overflow-wrap:anywhere] ${className}`}>
      <caption className="sr-only">{caption}</caption>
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
            <tr key={h.id} className="border-b border-line" data-testid={rowTestId} data-record-id={h.id}>
              <th scope="row" className="keep py-2 pr-3 font-normal sm:pr-8">
                {/* Written out as everywhere else from 40rem; phones show the abbreviation. Screen readers hear the
                    quarter written out at every width: an <abbr title> is not read by VoiceOver or NVDA, so on
                    phones every cell of the row was announced as "2. kvt. 2026" (a11y pass 22.11.2026). */}
                <span aria-hidden="true" className="sm:hidden">{h.periodLabel.replace("kvartal", "kvt.")}</span>
                <span className="sr-only sm:not-sr-only">{h.periodLabel}</span>
              </th>
              {region && (
                <td className="py-2 pr-3 text-right font-bold sm:pr-8" data-flagged={registrationNote(h) ? "" : undefined}><Cell record={h} bold flagged={registrationNote(h) !== null} /></td>
              )}
              {/* Alone on a treatment page, the national column is the table's figure and reads bold like the region's. */}
              <td className={`py-2 text-right ${region ? "" : "font-bold"}`}><Cell record={n} bold={!region} /></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/**
 * The history block: the last quarters as a table, newest first, with the caution on comparing over time and its own
 * source line. On a region page the region's column comes first and the national column beside it; on a treatment page
 * (`region` left out) the table holds the national column only.
 * Funnel pass 22.11.2026 (f): the treatment page had no history, and home with "Hele landet" (the default) had no link
 * to one, so "is the wait getting longer in the country?" could only be answered from a region page's second column.
 * Funnel pass 23.11.2026 (f): the rows passed in run back as far as the data does. The table keeps the last eight
 * quarters; the older ones follow in a closed native disclosure, "Ældre kvartaler: 1. kvartal 2020 til 2. kvartal
 * 2024". Until then 18 of the 26 quarters that `/metode` names as the source period ("1. kvartal 2020 til 2. kvartal
 * 2026") were on no page, so "was it like this before?" (T3, T5) had no answer on the site.
 */
export function HistoryBlock({ national, region, headingId, testId, className = "mt-12" }: { national: WaitRecord[]; region?: Place; headingId: string; testId: string; className?: string }) {
  const recent = { national: national.slice(0, RECENT_QUARTERS), region: region && { ...region, rows: region.rows.slice(0, RECENT_QUARTERS) } };
  const older = olderRows(national, region?.rows);
  const olderRegion = region && older.region ? { ...region, rows: older.region } : undefined;
  const start = seriesStart(national, region?.rows);
  const newest = (region?.rows ?? national)[0];
  const places = region ? `${region.name} og hele landet` : "hele landet";
  return (
    <section aria-labelledby={headingId} className={`${className} rounded-[var(--radius-panel)] border border-line bg-surface p-3 xs:p-4 sm:p-6`} data-testid={testId}>
      <div data-testid="history">
        <h2 id={headingId} className="text-base font-bold">
          {region ? <>Udvikling, seneste {recent.national.length} kvartaler</> : <>Udvikling i hele landet, seneste {recent.national.length} kvartaler</>}
        </h2>
        {/* The newest row decides: older rows are history by design, but the whole table is old once the newest is. */}
        <StaleFlag periodEnd={newest.periodEnd} className="mt-2 inline-block" />
        {/* The table spans the panel, as every evidence table does (DESIGN.md); at 1440 a fitted table left half the panel
            empty (v2 r1 carried item). The caution note keeps the running-text measure. */}
        <div>
          <HistoryTable national={recent.national} region={recent.region} caption={`Gennemsnitlig ventetid i dage for ${places}, pr. kvartal`} rowTestId="history-row" className="mt-2" />
          <RegistrationNotes rows={recent.region?.rows} />
          {older.national.length > 0 && (
            // Closed, it costs one 44 px line under the table; opening it is the reader's own act, so nothing moves under
            // the finger (the same native disclosure as home's "Hvilken region hører min kommune til?").
            <details className="mt-1" data-testid="history-older">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden text-sm text-spruce underline underline-offset-[0.18em] hover:decoration-2">
                <span>
                  Ældre kvartaler: <span className="keep">{older.national[older.national.length - 1].periodLabel}</span> til{" "}
                  <span className="keep">{older.national[0].periodLabel}</span>
                </span>
              </summary>
              <HistoryTable national={older.national} region={olderRegion} caption={`Gennemsnitlig ventetid i dage for ${places}, ældre kvartaler`} rowTestId="history-row-older" className="mt-1" />
              <RegistrationNotes rows={olderRegion?.rows} />
              <CovidNote />
            </details>
          )}
          {start && (
            // Where the disclosure would be: the publisher's file has rows for the earlier quarters, all empty, and gives
            // no reason, so the line says only where the figures start. "Ikke offentliggjort", the site's word for a
            // missing figure, never "0" and never a guess at why.
            <p className="mt-3 max-w-measure text-sm text-muted" data-testid="history-start">
              Ingen ældre tal: Sundhedsdatastyrelsen har ikke offentliggjort tal for denne behandling før{" "}
              <span className="keep">{start.periodLabel}</span>.
            </p>
          )}
          <p className="mt-3 max-w-measure text-sm text-muted">
            Sundhedsdatastyrelsen opfordrer til ekstra varsomhed ved sammenligning over tid, fordi registreringen stadig ensrettes.
          </p>
        </div>
        <SourceLine source={DATA.source} />
      </div>
    </section>
  );
}
