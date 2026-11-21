import Link from "next/link";
import { DATA, placeRegions } from "@/lib/data";
import { groupPath, regionPath } from "@/lib/seo";
import type { Group } from "@/lib/types";

/** Static side navigation for treatment pages: regions for this treatment, then other treatments. */
export function Rail({ group, current }: { group: Group; current?: string }) {
  return (
    <nav aria-label="Regioner og andre behandlinger" className="mt-12 md:grid md:grid-cols-2 md:gap-x-6 lg:sticky lg:top-6 lg:mt-0 lg:block lg:self-start">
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
      <h2 className="mt-6 text-base font-bold text-muted md:mt-0 lg:mt-6">Andre behandlinger</h2>
      <ul className="mt-2">
        {DATA.groups.filter((o) => o.slug !== group.slug).map((o) => (
          <li key={o.slug}>
            <Link href={groupPath(o)} className="inline-flex min-h-11 items-center">{o.label}</Link>
          </li>
        ))}
      </ul>
      </div>
    </nav>
  );
}
