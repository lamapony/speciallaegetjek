"use client";
import { useSyncExternalStore } from "react";
import { getHomeRegion, getServerHomeRegion, subscribeHomeRegion } from "@/lib/home-choice";
import { NotListedBox } from "./InfoBlocks";

/** Keep the chosen home region when a reader follows a closest-group link for a treatment outside the list, without prefetching the choice to the server. */
export function HomeNotListedBox() {
  const region = useSyncExternalStore(subscribeHomeRegion, getHomeRegion, getServerHomeRegion);
  return <NotListedBox region={region ?? undefined} noPrefetch />;
}
