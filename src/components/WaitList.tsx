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
  /** Words under the marked region: "din region" where the reader chose it (home), "valgt region" on static pages. */
  markLabel?: string;
};

/**
 * The national tick: 2 px ink. On the solid bar (the user's region) it gets a 1 px surface edge on each side so it stays
 * visible; on the light bars a plain line, so the bar does not read as two segments.
 */
function Tick({ className = "", style, onSolid = false }: { className?: string; style?: React.CSSProperties; onSolid?: boolean }) {
  const look = onSolid ? "w-1 border-x border-surface bg-clip-padding" : "w-0.5";
  return <span aria-hidden="true" className={`block bg-ink ${look} ${className}`} style={style} />;
}

/**
 * Legend for the tick drawn across every bar, with the national figure it stands for. `short` when the big figure
 * right above already is the national one, so the same number is not printed twice in a row.
 */
export function TickLegend({ national, short = false, plain = false }: { national: WaitRecord; short?: boolean; plain?: boolean }) {
  if (short)
    return (
      <p className="mt-4 flex items-center gap-2 text-base text-muted" data-testid="national-row" data-record-id={national.id}>
        <Tick className="h-5 shrink-0" />
        <span>Stregen på hver linje er hele landet.</span>
      </p>
    );
  return (
    <p className="mt-4 flex items-center gap-2 text-base text-muted" data-testid="national-row" data-record-id={national.id}>
      {/* `plain`: the national comparison next to a single figure, where there are no bars for a tick to refer to. */}
      {!plain && <Tick className="h-5 shrink-0" />}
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
 * region is solid and marked with a rule. The tick is the national figure. Region names are ordinary links (no prefetch,
 * so choosing on the home tool never sends the choice to the server). Missing figures come last, no bar.
 */
export function WaitList({ ranked, national, highlight, regionHref, label, markLabel = "din region" }: Props) {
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
                {/* The link's hit area grows to 44 px with padding pulled back by a negative margin, so rows keep their rhythm. */}
                {regionHref ? (
                  <Link prefetch={false} href={regionHref(r)} className="-my-2.5 inline-block py-2.5">{r.regionName}</Link>
                ) : (
                  <span className="font-bold">{r.regionName}</span>
                )}
                {mine && <span className="block text-sm text-muted">{markLabel}</span>}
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
              {tick !== null && <Tick onSolid={mine} className="absolute -top-1.5 h-6" style={{ left: `calc(${tick}% - ${mine ? 2 : 1}px)` }} />}
            </div>
            <p className="mt-1 flex flex-wrap items-center justify-between gap-x-3 text-sm text-muted">
              <span className="flex flex-wrap items-center gap-x-2">
                <span data-testid="row-date">Oplyst {formatDateShort(r.published)}</span>
                <StaleFlag periodEnd={r.periodEnd} />
              </span>
              {/* Muted ink, still underlined: spruce in the list means "region link" only (round 2). */}
              <a href={r.url} target="_blank" rel="noopener noreferrer" data-testid="row-link" className="-my-3 inline-block py-3 text-muted">
                <span className="sr-only">Kilde: </span>Sundhedsdatabanken
              </a>
            </p>
          </li>
        );
      })}
    </ol>
  );
}
