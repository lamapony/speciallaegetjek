import Link from "next/link";
import type { Ranked } from "@/lib/rank";
import type { WaitRecord } from "@/lib/types";
import { formatDateShort, formatDays, formatNumber } from "@/lib/format";
import { StaleFlag } from "./StaleFlag";

type Props = {
  ranked: Ranked[];
  national: WaitRecord;
  highlight?: string;
  regionHref?: (r: WaitRecord) => string;
  label: string;
};

/** Legend for the thin ink tick drawn across every bar. */
export function TickLegend({ national }: { national: WaitRecord }) {
  return (
    <p className="mt-4 flex items-center gap-2 text-sm text-muted" data-testid="national-row" data-record-id={national.id}>
      <span className="inline-block h-4 w-0.5 bg-ink" aria-hidden="true" />
      <span>
        Hele landet:{" "}
        {national.waitDays !== null ? (
          <span data-figure="wait" className="tabular font-bold text-ink">{formatDays(national.waitDays)}</span>
        ) : (
          "Ikke offentliggjort"
        )}
        {national.courses !== null && (
          <>
            {" "}(<span data-figure="courses">{formatNumber(national.courses)}</span> forløb)
          </>
        )}
      </span>
    </p>
  );
}

/** Bar width in %: a published 0 gets no bar (the "0 dage" label says it), small positive values stay visible. */
export function barWidth(waitDays: number | null, max: number): number {
  if (waitDays === null || waitDays <= 0) return 0;
  return Math.max(1.5, (waitDays / max) * 100);
}

/**
 * The ranked "queue": one bar per region, length = published mean in days. One calm colour for all bars; the chosen
 * region is solid and marked with a rule. The thin ink tick is the national figure. Missing figures come last, no bar.
 */
export function WaitList({ ranked, national, highlight, regionHref, label }: Props) {
  const max = Math.max(1, national.waitDays ?? 0, ...ranked.map((r) => r.record.waitDays ?? 0));
  const tick = national.waitDays !== null ? (national.waitDays / max) * 100 : null;
  return (
    <ol className="mt-3 space-y-4" aria-label={label}>
      {ranked.map(({ record: r, rank }) => {
        const mine = r.region === highlight;
        const width = barWidth(r.waitDays, max);
        return (
          <li
            key={r.id}
            data-testid="wait-row"
            data-record-id={r.id}
            data-rank={rank ?? ""}
            className={mine ? "-ml-4 border-l-4 border-spruce pl-3" : ""}
          >
            <div className="flex items-baseline justify-between gap-x-3">
              <p className="min-w-0 text-base">
                <span className="font-bold">
                  {regionHref ? (
                    <Link href={regionHref(r)} className="text-ink no-underline hover:underline">{r.regionName}</Link>
                  ) : (
                    r.regionName
                  )}
                </span>
                {mine && <span className="block text-sm text-muted">din region</span>}
              </p>
              <p className="tabular shrink-0 text-lg font-bold">
                {r.waitDays !== null ? (
                  <span data-figure="wait" data-testid="wait-figure">{formatDays(r.waitDays)}</span>
                ) : (
                  <span data-testid="wait-missing" className="text-base font-normal text-muted">Ikke offentliggjort</span>
                )}
              </p>
            </div>
            <div className="relative mt-1 h-3 border-b border-line" aria-hidden="true">
              {r.waitDays !== null && (
                <div className={`bar-fill h-3 rounded-[2px] ${mine ? "bg-spruce" : "bg-spruce-bar"}`} style={{ width: `${width}%` }} />
              )}
              {tick !== null && <div className="absolute -top-1 h-5 w-0.5 bg-ink" style={{ left: `calc(${tick}% - 1px)` }} />}
            </div>
            <p className="mt-1 flex flex-wrap items-center justify-between gap-x-3 text-sm text-muted">
              <span className="flex flex-wrap items-center gap-x-2">
                <span data-testid="row-date">Oplyst {formatDateShort(r.published)}</span>
                <StaleFlag periodEnd={r.periodEnd} />
              </span>
              <a href={r.url} target="_blank" rel="noopener noreferrer" data-testid="row-link" className="-my-3 inline-block py-3">
                Se hos Sundhedsdatabanken
              </a>
            </p>
          </li>
        );
      })}
    </ol>
  );
}
