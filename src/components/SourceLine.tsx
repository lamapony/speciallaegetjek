import type { Source } from "@/lib/types";
import { formatDate } from "@/lib/format";
import { NextRelease } from "./NextRelease";

/** Visible source line for every block that shows figures, with the publication date and the planned next release. */
export function SourceLine({ source, derived = false }: { source: Source; derived?: boolean }) {
  return (
    <p className="mt-4 border-t border-line pt-3 text-sm text-muted" data-testid="source">
      <span className="block max-w-measure">
        {derived ? "Kilde: Egne beregninger baseret på tal fra " : "Kilde: "}
        {source.publisher},{" "}
        <a href={source.pageUrl} rel="noopener noreferrer">
          {source.site}: {source.dataset}
        </a>
        , <span className="whitespace-nowrap">{source.period.latestLabel}</span>. Udgivet <span className="whitespace-nowrap">{formatDate(source.published)}</span>.
        <NextRelease published={source.published} />
      </span>
    </p>
  );
}
