import type { WaitRecord } from "@/lib/types";
import { formatDays, formatNumber } from "@/lib/format";

/**
 * The one big figure and the sentence that says what it is. When the publisher printed no figure, the slot keeps its
 * height but says so in muted text, not in the loudest type on the page, and the sentence says no mean was published
 * instead of describing a number that is not there (v2 r2).
 * Funnel pass 22.11.2026 (m): the count says what it is, "beregnet ud fra N forløb". A bare "761 forløb" after a wait
 * could be read as 761 people waiting; it is the publisher's "Antal forløb i alt", the courses the mean is taken over.
 * Funnel pass 24.11.2026 b: the sentence says when the clock runs, "fra endt udredning til behandling". The publisher
 * measures from the day the patient is "endeligt udredt på sygehus" to the start of treatment, so "53 dage" read after a
 * referral looked like the whole way from the GP to the operation; the examinations before it are not in the figure.
 */
export function AnswerFigure({ record, who }: { record: WaitRecord; who: string }) {
  const missing = record.waitDays === null;
  return (
    <>
      <p className="tabular text-3xl font-bold">
        {missing ? <span className="text-xl font-normal text-muted">Ikke offentliggjort</span> : <span data-figure="wait">{formatDays(record.waitDays)}</span>}
      </p>
      <p className="mt-1 text-base">
        {missing ? (
          <>Sundhedsdatastyrelsen har ikke offentliggjort en gennemsnitlig ventetid for {who} i kvartalet.</>
        ) : (
          <>
            gennemsnitlig ventetid fra endt udredning til behandling for {who}
            {record.courses !== null && <>, beregnet ud fra <span className="keep"><span data-figure="courses">{formatNumber(record.courses)}</span> forløb</span></>}.
          </>
        )}
      </p>
    </>
  );
}
