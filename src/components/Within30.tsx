import { formatShare } from "@/lib/format";
import type { WaitRecord } from "@/lib/types";

/** True when the record has a share to print, so the block's source line can say the figure is our own calculation. */
export const hasWithin30 = (record: WaitRecord) => formatShare(record.within30, record.courses) !== null;

/**
 * The share of the place's courses that waited at most 30 days, next to the mean (funnel pass 23.11.2026 k). The mean
 * alone hid the spread: Region Syddanmark's 53 days for a new hip and Region Nordjylland's 20 days say nothing about how
 * many waited a month or less (36 % and 82 % in 2. kvartal 2026). The share is ours, taken from the publisher's own
 * "0-30 dage" count over the same courses as the mean (`within30` in `data/`), so the block's source line reads "Egne
 * beregninger". A plain figure in the label-and-value form of the national line under it, no colour, no verdict; it is
 * not the 30-day right in the next step, which is about each patient's own course. `national`: the country's share in
 * brackets, on region answers only. Left out when the count is not published, never "0 %".
 */
export function Within30Line({ record, national, className = "mt-1" }: { record: WaitRecord; national?: WaitRecord; className?: string }) {
  const own = formatShare(record.within30, record.courses);
  if (!own) return null;
  const nat = national ? formatShare(national.within30, national.courses) : null;
  return (
    <p className={`${className} text-base text-muted`} data-testid="within30" data-record-id={record.id}>
      Højst 30 dages ventetid:{" "}
      <span data-figure="share" className="tabular keep font-bold text-ink">{own}</span> af forløbene
      {nat && (
        <>
          {" "}(hele landet <span data-figure="share" className="tabular keep">{nat}</span>)
        </>
      )}
    </p>
  );
}
