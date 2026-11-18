import Link from "next/link";
import type { Ranked } from "@/lib/rank";
import type { WaitRecord } from "@/lib/types";
import { formatDate, formatDays, formatNumber } from "@/lib/format";
import { StaleFlag } from "./StaleFlag";

type Props = {
  ranked: Ranked[];
  national: WaitRecord;
  highlight?: string;
  regionHref?: (r: WaitRecord) => string;
  label: string;
};

/**
 * The ranked "queue": one bar per region, length = published mean in days. One calm colour for all bars; the chosen
 * region is solid. The thin ink tick is the national figure. Missing figures sit at the end with no bar.
 */
export function WaitList({ ranked, national, highlight, regionHref, label }: Props) {
  const max = Math.max(1, national.waitDays ?? 0, ...ranked.map((r) => r.record.waitDays ?? 0));
  const tick = national.waitDays !== null ? (national.waitDays / max) * 100 : null;
  return (
    <ol className="mt-4 space-y-5" aria-label={label}>
      {ranked.map(({ record: r, rank }) => {
        const mine = r.region === highlight;
        const width = r.waitDays !== null ? Math.max(1.5, (r.waitDays / max) * 100) : 0;
        return (
          <li
            key={r.id}
            data-testid="wait-row"
            data-record-id={r.id}
            data-rank={rank ?? ""}
            className={mine ? "-mx-3 rounded-[var(--radius-panel)] bg-spruce-tint/50 px-3 py-2" : ""}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <p className="text-base">
                <span className="font-bold">
                  {regionHref ? <Link href={regionHref(r)} className="text-ink">{r.regionName}</Link> : r.regionName}
                </span>
                {mine && <span className="ml-2 text-sm text-muted">din region</span>}
              </p>
              <p className="tabular text-lg font-bold">
                {r.waitDays !== null ? (
                  <span data-figure="wait" data-testid="wait-figure">{formatDays(r.waitDays)}</span>
                ) : (
                  <span data-testid="wait-missing" className="text-base font-normal text-muted">Ikke offentliggjort</span>
                )}
              </p>
            </div>
            <div className="relative mt-1 h-3 rounded-[2px] bg-line/40" aria-hidden="true">
              {r.waitDays !== null && (
                <div className={`bar-fill h-3 rounded-[2px] ${mine ? "bg-spruce" : "bg-spruce-tint"}`} style={{ width: `${width}%` }} />
              )}
              {tick !== null && <div className="absolute -top-1 h-5 w-0.5 bg-ink" style={{ left: `calc(${tick}% - 1px)` }} />}
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-muted">
              <span data-testid="row-date">Oplyst {formatDate(r.published)}</span>
              <StaleFlag periodEnd={r.periodEnd} />
              <a href={r.url} target="_blank" rel="noopener noreferrer" data-testid="row-link" className="inline-flex min-h-11 items-center">
                Se hos Sundhedsdatabanken
              </a>
            </p>
          </li>
        );
      })}
    </ol>
  );
}

export function NationalNote({ national }: { national: WaitRecord }) {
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
