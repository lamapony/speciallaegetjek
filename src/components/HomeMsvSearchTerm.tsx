"use client";
import { useSyncExternalStore } from "react";
import { getHomeGroup, getServerHomeGroup, subscribeHomeGroup } from "@/lib/home-choice";
import { MsvSearchTerm } from "./InfoBlocks";

/**
 * Home's next step, under the Mit Sygehusvalg link: the name to type in its search for the treatment chosen in the
 * picker (funnel pass 24.11.2026 l). The result pages have printed it since funnel pass 23.11.2026 n; home did not,
 * because its treatment changes with the picker, so a reader who chose "Galdestensoperation" on home still typed our
 * name and found nothing. It follows the picker; the default (somatik) and the other mixed groups print nothing, so the
 * static HTML has no line either. Not live: like the share and the year-before line, it is read where it sits.
 */
export function HomeMsvSearchTerm() {
  const group = useSyncExternalStore(subscribeHomeGroup, getHomeGroup, getServerHomeGroup);
  return <MsvSearchTerm group={group ?? undefined} />;
}
