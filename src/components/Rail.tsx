import Link from "next/link";
import { DATA, placeRegions } from "@/lib/data";
import { groupPath, regionPath } from "@/lib/seo";
import type { Group } from "@/lib/types";
import { RightsBox } from "./InfoBlocks";

/**
 * The side column of treatment and region pages (v2 r1). From 64rem it starts with the next step (choosing a
 * hospital), so it is on the first screen; below 64rem that block follows the ranked list in the main column instead
 * (the page renders it there with `lg:hidden`). Then the navigation: on a region page the other treatments come first
 * and keep the region, so comparing two treatments where you live is one tap (TASKS.md T6). Not sticky: the column is
 * taller than a laptop screen, and a sticky element taller than the viewport hides its own end.
 */
export function Rail({ group, current }: { group: Group; current?: string }) {
  const region = current ? placeRegions().find((r) => r.slug === current) : undefined;
  const regions = (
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
  );
  const treatments = (
    <div>
      <h2 id="andre-behandlinger" className="text-base font-bold text-muted">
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
  );
  return (
    <aside className="mt-12 lg:mt-0">
      <RightsBox className="hidden lg:block" headingId="rettigheder-rail" />
      {/* Between 48rem and 64rem the two lists sit side by side, so the page does not end in a long single file of links. */}
      <nav aria-label="Regioner og andre behandlinger" className="space-y-6 md:grid md:grid-cols-2 md:gap-x-6 md:space-y-0 lg:mt-12 lg:block lg:space-y-6">
        {region ? (
          <>
            {treatments}
            {regions}
          </>
        ) : (
          <>
            {regions}
            {treatments}
          </>
        )}
      </nav>
    </aside>
  );
}
