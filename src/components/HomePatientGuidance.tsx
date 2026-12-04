"use client";
import { useSyncExternalStore } from "react";
import { getHomeRegion, getServerHomeRegion, subscribeHomeRegion } from "@/lib/home-choice";
import { PatientGuidance } from "./InfoBlocks";

/**
 * Home's next step, under "Spørg din læge eller regionens patientvejledning": the office of the region chosen in the
 * picker, with phone and page (funnel pass 24.11.2026 q). "Hele landet" and the static HTML link the overview of all five
 * regions. Not live: like the search term and the deadline rule above it, it is read where it sits.
 */
export function HomePatientGuidance() {
  const region = useSyncExternalStore(subscribeHomeRegion, getHomeRegion, getServerHomeRegion);
  return <PatientGuidance region={region ?? undefined} />;
}
