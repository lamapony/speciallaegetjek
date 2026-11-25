"use client";
import { useSyncExternalStore } from "react";
import { getHomeGroup, getServerHomeGroup, subscribeHomeGroup } from "@/lib/home-choice";
import { ExtendedChoiceRule } from "./InfoBlocks";

/**
 * Home's next step: the deadline rule for the treatment chosen in the picker (funnel pass 24.11.2026 p). Home printed the
 * 30 days and then børne- og ungdomspsykiatri's own deadlines for every choice, so a reader who chose "Brokoperation" read
 * a rule that is not hers, and a parent who chose child psychiatry read the 30 days first. Now it is one rule, as on the
 * result pages: the child rule for that group, the 30 days for the rest. The static HTML (default somatik) has the 30
 * days. Not live: like the search term under the Mit Sygehusvalg link, it is read where it sits.
 */
export function HomeExtendedChoiceRule() {
  const group = useSyncExternalStore(subscribeHomeGroup, getHomeGroup, getServerHomeGroup);
  return <ExtendedChoiceRule group={group ?? undefined} />;
}
