import Link from "next/link";
import { DATA, placeRegions } from "@/lib/data";
import { groupPath, regionPath } from "@/lib/seo";
import type { Group } from "@/lib/types";

/**
 * Static navigation for treatment pages: regions for this treatment, then other treatments. On a region page the other
 * treatments keep the region, so comparing two treatments where you live is one tap (TASKS.md T6). `bottom`: a two
 * column block after the content instead of a sticky side rail.
 */
export function Rail({ group, current, bottom = false }: { group: Group; current?: string; bottom?: boolean }) {
  const region = current ? placeRegions().find((r) => r.slug === current) : undefined;
  return (
    <nav
      aria-label="Regioner og andre behandlinger"
      className={`mt-12 md:grid md:grid-cols-2 md:gap-x-6 ${bottom ? "border-t border-line pt-8" : "lg:sticky lg:top-6 lg:mt-0 lg:block lg:self-start"}`}
    >
      {/* Between 48rem and 64rem the two lists sit side by side as one grid, so the page does not end in a long single file of links (round 2). */}
      <div>
      <h2 className="text-base font-bold text-muted">Regioner</h2>
      <ul className="mt-2">
        {placeRegions().map((r) => (
          <li key={r.slug}>
            {r.slug === current ? (
              <span aria-current="page" className="inline-flex min-h-11 items-center border-l-4 border-spruce pl-3 font-bold">{r.name}</span>
            ) : (
              <Link href={regionPath(group, r)} className="inline-flex min-h-11 items-center">{r.name}</Link>
            )}
          </li>
        ))}
      </ul>
      </div>
      <div>
      <h2 className={`mt-6 text-base font-bold text-muted md:mt-0 ${bottom ? "" : "lg:mt-6"}`}>
        Andre behandlinger{region && <> <span className="whitespace-nowrap">i {region.name}</span></>}
      </h2>
      <ul className="mt-2">
        {DATA.groups.filter((o) => o.slug !== group.slug).map((o) => (
          <li key={o.slug}>
            <Link href={region ? regionPath(o, region) : groupPath(o)} className="inline-flex min-h-11 items-center">{o.label}</Link>
          </li>
        ))}
      </ul>
      </div>
    </nav>
  );
}
