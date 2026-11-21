"use client";
import { useEffect, useState } from "react";
import { isStale, showRowDate } from "@/lib/stale";
import { STALE_AFTER_DAYS } from "@/lib/constants";
import { formatDateShort } from "@/lib/format";

/** Computed in the browser against today's date, so a static page that is not rebuilt still flags old figures. */
function useStale(periodEnd: string): boolean {
  const [stale, setStale] = useState(false);
  useEffect(() => setStale(isStale(periodEnd, new Date())), [periodEnd]);
  return stale;
}

function Flag({ className = "" }: { className?: string }) {
  return (
    <span data-testid="stale-flag" className={`rounded-sm border border-muted px-1.5 text-sm text-ink ${className}`.trim()}>
      Ældre tal: kvartalet sluttede for over {STALE_AFTER_DAYS.value} dage siden
    </span>
  );
}

export function StaleFlag({ periodEnd, className = "" }: { periodEnd: string; className?: string }) {
  return useStale(periodEnd) ? <Flag className={className} /> : null;
}

/**
 * The date and freshness part of a list row. "Oplyst {dato}" only when it differs from the source line's date, or
 * when the row is old, where the date stays next to the "Ældre tal" flag (owner decision 21.11.2026).
 */
export function RowDate({ published, sourcePublished, periodEnd }: { published: string; sourcePublished: string; periodEnd: string }) {
  const stale = useStale(periodEnd);
  const date = showRowDate(published, sourcePublished, stale);
  if (!date && !stale) return null;
  return (
    <span className="flex flex-wrap items-center gap-x-2">
      {date && <span data-testid="row-date" className="whitespace-nowrap">Oplyst {formatDateShort(published)}</span>}
      {stale && <Flag />}
    </span>
  );
}
