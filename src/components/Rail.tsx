import Link from "next/link";
import { DATA, placeRegions } from "@/lib/data";
import { groupPath, regionPath } from "@/lib/seo";
import type { Group } from "@/lib/types";

/** Static side navigation for treatment pages: regions for this treatment, then other treatments. */
export function Rail({ group, current }: { group: Group; current?: string }) {
  return (
    <nav aria-label="Regioner og andre behandlinger" className="mt-12 lg:sticky lg:top-6 lg:-mt-2 lg:self-start">
      <h2 className="text-xl font-bold">{group.label} pr. region</h2>
      <ul className="mt-2 grid grid-cols-2 gap-x-4 lg:grid-cols-1">
        {placeRegions().map((r) => (
          <li key={r.slug}>
            {r.slug === current ? (
              <span aria-current="page" className="inline-flex min-h-11 items-center border-l-4 border-spruce pl-3 font-bold">{r.name}</span>
            ) : (
              <Link href={regionPath(group, r)} className="inline-flex min-h-11 items-center ">{r.name}</Link>
            )}
          </li>
        ))}
      </ul>
      <h2 className="mt-6 text-xl font-bold">Andre behandlinger</h2>
      <ul className="mt-2">
        {DATA.groups.filter((o) => o.slug !== group.slug).map((o) => (
          <li key={o.slug}>
            <Link href={groupPath(o)} className="inline-flex min-h-11 items-center">{o.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
