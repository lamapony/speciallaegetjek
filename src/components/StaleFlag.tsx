"use client";
import { useEffect, useState } from "react";
import { isStale, showRowDate } from "@/lib/stale";
import { STALE_AFTER_DAYS } from "@/lib/constants";
import { DATA } from "@/lib/data";
import { formatDateShort } from "@/lib/format";

/**
 * Computed in the browser against today's date, so a static page that is not rebuilt still flags old figures. The
 * static HTML starts from the day the data was fetched (the same value on the server and in the browser, so hydration
 * agrees): figures that were already old then carry the flag without JavaScript and without a layout shift (v2 r2).
 */
const FETCHED = new Date(DATA.source.fetchedAt);
function useStale(periodEnd: string): boolean {
  const [stale, setStale] = useState(() => isStale(periodEnd, FETCHED));
  useEffect(() => setStale(isStale(periodEnd, new Date())), [periodEnd]);
  return stale;
}

/** Plain text, not a boxed badge (DESIGN.md reflex 4, v2 r2): the bold words carry it, as on every other line. */
function Flag({ className = "", short = false }: { className?: string; short?: boolean }) {
  // `short` on list rows: the words "Ældre tal" on their own line; the reason is printed once, at the big figure, and
  // screen readers still hear it on every row (v2 r2 critic: the full sentence took two lines on each of five rows).
  return (
    <span data-testid="stale-flag" className={`text-sm text-ink ${className}`.trim()}>
      <strong className="font-bold">Ældre tal{short ? "" : ":"}</strong>
      <span className={short ? "sr-only" : undefined}>{short ? ": " : " "}kvartalet sluttede for over {STALE_AFTER_DAYS.value} dage siden</span>
    </span>
  );
}

export function StaleFlag({ periodEnd, className = "" }: { periodEnd: string; className?: string }) {
  return useStale(periodEnd) ? <Flag className={className} /> : null;
}

/**
 * A list row's own date: "Oplyst {dato}" only when it differs from the source line's date, or when the row is old,
 * where the date stays next to the "Ældre tal" flag (owner decision 21.11.2026).
 */
export function RowDate({ published, sourcePublished, periodEnd }: { published: string; sourcePublished: string; periodEnd: string }) {
  const stale = useStale(periodEnd);
  if (!showRowDate(published, sourcePublished, stale)) return null;
  return <span data-testid="row-date" className="keep">Oplyst {formatDateShort(published)}</span>;
}

/**
 * The "Ældre tal" flag of a list row, on its own line after the date and the source link, in the same place in the
 * DOM as on screen, and clear of the link's 44 px tap area. Date and link then share one line even at 320 px.
 */
export function RowFlag({ periodEnd }: { periodEnd: string }) {
  if (!useStale(periodEnd)) return null;
  return (
    <span className="mt-3 basis-full">
      <Flag className="inline-block" short />
    </span>
  );
}
