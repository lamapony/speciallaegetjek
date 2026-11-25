"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MUNICIPALITIES } from "@/lib/constants";
import { DATA } from "@/lib/data";
import { nearMiss, type NearMiss } from "@/lib/near-miss";
import { groupPath, groupTitle, regionPath, regionTitle } from "@/lib/seo";

/**
 * On the 404: the page an almost-right `/speciale/...` address meant (funnel pass 23.11.2026 e, `src/lib/near-miss.ts`).
 * The 404 is one static file for every unknown path, so the path is read in the browser. Nothing is sent or stored.
 * Renders nothing when the treatment cannot be read from the path; the generic links below stay as they were.
 */
export function NearMissLink() {
  const [miss, setMiss] = useState<NearMiss | null | undefined>(undefined);
  useEffect(() => setMiss(nearMiss(window.location.pathname, DATA)), []);
  // Once the path is read (and the suggestion, if any, is in the page), show the links the 404's guard hid.
  useEffect(() => {
    if (miss !== undefined) delete document.documentElement.dataset.pending;
  }, [miss]);
  if (!miss) return null;
  const { group, region, municipality } = miss;
  return (
    <div className="mt-6 border-l-4 border-spruce pl-4" data-testid="near-miss">
      <p className="text-lg">Mente du:</p>
      <p>
        <Link prefetch={false} href={region ? regionPath(group, region) : groupPath(group)} className="inline-flex min-h-11 items-center text-lg font-bold">
          {region ? regionTitle(group, region) : groupTitle(group)}
        </Link>
      </p>
      {municipality && region ? (
        <p className="text-muted">
          {/* Home's wording ("Hvilken region hører min kommune til?") and the same list, with its source. */}
          <span className="keep">{municipality}</span> hører til {region.name}. Kilde:{" "}
          <a href={MUNICIPALITIES.sourceUrl} rel="noopener noreferrer">Danmarks Statistik</a>.
        </p>
      ) : null}
    </div>
  );
}
