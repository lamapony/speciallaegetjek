import Link from "next/link";
import type { Ranked } from "@/lib/rank";
import type { WaitRecord } from "@/lib/types";
import { formatDays, formatNumber } from "@/lib/format";
import { RowDate, RowFlag } from "./StaleFlag";

type Props = {
  ranked: Ranked[];
  national: WaitRecord;
  /** The publication date in the block's source line; a row prints its own date only when it differs (or is old). */
  sourcePublished: string;
  highlight?: string;
  regionHref?: (r: WaitRecord) => string;
  label: string;
  /** Words under the marked region: "din region" where the reader chose it (home), "valgt region" on static pages. */
  markLabel?: string;
  /** The region whose page this is: its name is plain text with aria-current, not a link to the same page (v2 r2). */
  current?: string;
};

/**
 * Focus ring on the words, not on the 44 px hit box around them: the box overlaps the bar and the "din region" line,
 * and a ring drawn there cut through both (v2 r2). The link keeps its padded box for the finger.
 */
const ring = "focus-visible:outline-none";
const ringText = "group-focus-visible:rounded-[2px] group-focus-visible:outline-3 group-focus-visible:outline-offset-2 group-focus-visible:outline-spruce";

/**
 * The national tick: a 2 px line, 6 px past the bar on both sides. Ink on the light bars; on the solid bar (the user's
 * region) it turns white where it crosses the fill, so it stays one straight line with the rows above and never reads
 * as a notch (round 2).
 */
function Tick({ className = "", style, onSolid = false }: { className?: string; style?: React.CSSProperties; onSolid?: boolean }) {
  // On the solid fill: the same 6 px ink stubs above and below as every other row, white where it crosses the fill.
  const solid = onSolid ? { background: "linear-gradient(to bottom, var(--color-ink) 6px, var(--color-surface) 6px 18px, var(--color-ink) 18px)" } : undefined;
  return <span aria-hidden="true" className={`tick block w-0.5 ${onSolid ? "tick-solid" : "bg-ink"} ${className}`} style={{ ...solid, ...style }} />;
}

/**
 * What a row is, said at the list (funnel pass 25.11.2026 c): the patients who live in the region, not its hospitals.
 * The next step right after the list says a referred patient may choose a hospital in another region, so "Region
 * Nordjylland 20 dage" read as the wait at Nordjylland's hospitals. Only the list's aria-label ("efter bopælsregion")
 * and the note under the block said so; sighted readers met it after the list, or as "bopælsregion" under the H1. The
 * words are home's "Hvad betyder tallet?" ("Den siger ikke, hvilket sygehus patienten blev behandlet på").
 */
export function ListBasis() {
  return (
    <p className="mt-1 max-w-measure text-base text-muted" data-testid="list-basis">
      Efter hvor patienterne bor, ikke hvilket sygehus de blev behandlet på.
    </p>
  );
}

/**
 * Legend for the tick drawn across every bar, with the national figure it stands for. `short` when the big figure
 * right above already is the national one, so the same number is not printed twice in a row. `help` (short only) sits
 * between the line that says a row is where the patients live and the tick legend: treatment pages put the
 * municipality list there, before the rows a reader picks her region from (funnel pass 27.11.2026 c).
 */
export function TickLegend({ national, short = false, plain = false, help }: { national: WaitRecord; short?: boolean; plain?: boolean; help?: React.ReactNode }) {
  if (short)
    return (
      <>
        <ListBasis />
        {help}
        <p className="mt-3 flex items-center gap-2 text-base text-muted" data-testid="national-row" data-record-id={national.id}>
          <Tick className="h-5 shrink-0" />
          <span>Stregen på hver linje er hele landet.</span>
        </p>
      </>
    );
  return (
    <p className="mt-4 flex items-center gap-2 text-base text-muted" data-testid="national-row" data-record-id={national.id}>
      {/* `plain`: the national comparison next to a single figure, where there are no bars for a tick to refer to. */}
      {!plain && <Tick className="h-5 shrink-0" />}
      <span>
        Hele landet:{" "}
        {national.waitDays !== null ? (
          <span data-figure="wait" className="tabular keep font-bold text-ink">{formatDays(national.waitDays)}</span>
        ) : (
          "Ikke offentliggjort"
        )}
        {national.courses !== null && (
          <>
            {" "}(ud fra <span className="keep"><span data-figure="courses">{formatNumber(national.courses)}</span> forløb</span>)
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
export function WaitList({ ranked, national, sourcePublished, highlight, regionHref, label, markLabel = "din region", current }: Props) {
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
            // An old row's "Ældre tal" line gets 12 px more below it, so the gap between rows stays clearly larger
            // than the gaps inside a row (critic, 21.11.2026).
            className={`has-[[data-testid=stale-flag]]:pb-3 ${mine ? "-ml-3 border-l-4 border-spruce pl-2 xs:-ml-4 xs:pl-3" : ""}`.trim()}
          >
            {/* Wraps when enlarged text no longer fits name and figure on one line: the figure drops below, never on top. */}
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <p className="min-w-0 text-base [overflow-wrap:anywhere]">
                {/* The link's hit area grows to 44 px with padding pulled back by a negative margin, so rows keep their rhythm. */}
                {regionHref && r.region === current ? (
                  <span aria-current="page">{r.regionName}</span>
                ) : regionHref ? (
                  <Link prefetch={false} href={regionHref(r)} className={`group relative z-10 -my-2.5 inline-block py-2.5 ${ring}`}>
                    <span className={ringText}>{r.regionName}</span>
                  </Link>
                ) : (
                  <span className="font-bold">{r.regionName}</span>
                )}
                {mine && <span className="block text-sm text-muted">{markLabel}</span>}
              </p>
              <p className="tabular ml-auto shrink-0 text-lg font-bold">
                {r.waitDays !== null ? (
                  <span data-figure="wait" data-testid="wait-figure">{formatDays(r.waitDays)}</span>
                ) : (
                  <span data-testid="wait-missing" className="text-base font-normal text-muted">Ikke offentliggjort</span>
                )}
              </p>
            </div>
            <div className="relative mt-1 h-3 border-b border-line" aria-hidden="true">
              {r.waitDays !== null && (
                <div className={`bar-fill h-3 rounded-[2px] ${mine ? "bar-mine bg-spruce" : "bg-spruce-bar"}`} style={{ width: `${width}%` }} />
              )}
              {tick !== null &&
                (mine && tick < width ? (
                  // Inside the solid fill: one straight line with the other rows, white where it crosses the fill.
                  <Tick onSolid className="absolute -top-1.5 h-6" style={{ left: `calc(${tick}% - 1px)` }} />
                ) : (
                  <Tick className="absolute -top-1.5 h-6" style={{ left: `calc(${tick}% - 1px)` }} />
                ))}
            </div>
            <p className="mt-1 flex flex-wrap items-center justify-between gap-x-2 text-sm text-muted xs:gap-x-3">
              <RowDate published={r.published} sourcePublished={sourcePublished} periodEnd={r.periodEnd} />
              {/* Muted ink, still underlined: spruce in the list means "region link" only (round 2). Always present, and
                  always at the row's right edge, under the figure, whether or not a date sits on the left. */}
              {/* Five rows, five links to the same publisher: each name says which row it belongs to (v2 r2). */}
              <a href={r.url} rel="noopener noreferrer" data-testid="row-link" className={`group relative z-10 -my-3 ml-auto inline-block py-3 text-muted ${ring}`}>
                <span className={ringText}>
                  <span className="sr-only">Kilde: </span>Sundhedsdatabanken<span className="sr-only">, tal for {r.regionName.replace("Region ", "")}</span>
                </span>
              </a>
              <RowFlag periodEnd={r.periodEnd} />
            </p>
          </li>
        );
      })}
    </ol>
  );
}
