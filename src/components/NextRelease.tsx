"use client";
import { useEffect, useState } from "react";
import { NEXT_RELEASE } from "@/lib/constants";
import { formatDate } from "@/lib/format";

/** True when the planned next release is still ahead of both the shown edition and today. Pure, for tests. */
export function nextReleaseAhead(published: string, now: Date | null, planned: string = NEXT_RELEASE.value): boolean {
  if (planned <= published) return false;
  return now === null || now.getTime() < Date.parse(`${planned}T00:00:00Z`);
}

/**
 * Freshness cue in the source line: when the publisher plans the next edition (constants.ts, from Sundhedsdatabankens
 * udgivelseskalender). Rendered at build time; the browser hides it once that date has passed, so a page that was not
 * rebuilt never announces a date in the past. Hidden as soon as the data is newer than the planned edition.
 */
export function NextRelease({ published }: { published: string }) {
  const [ahead, setAhead] = useState(() => nextReleaseAhead(published, null));
  useEffect(() => setAhead(nextReleaseAhead(published, new Date())), [published]);
  if (!ahead) return null;
  return <span data-testid="next-release"> Næste udgivelse er planlagt til <span className="whitespace-nowrap">{formatDate(NEXT_RELEASE.value)}</span>.</span>;
}
