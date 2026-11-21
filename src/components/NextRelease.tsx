"use client";
import { useEffect, useState } from "react";
import { NEXT_RELEASE } from "@/lib/constants";
import { DATA } from "@/lib/data";
import { formatDate } from "@/lib/format";

/**
 * The end of the planned day in Danish time (CET, +01:00; in summer this is an hour early, which only shortens the
 * window). The publisher posts during that day, so "planlagt til" stays true until the day is over (v2 r2: it used to
 * disappear at 01:00 Danish time on the day itself).
 */
const endOfDayDk = (iso: string) => Date.parse(`${iso}T23:59:59+01:00`);

export type ReleaseState = "ahead" | "overdue" | "none";

/** Where the planned next edition stands against the shown edition and `now`. Pure, for tests. */
export function releaseState(published: string, now: Date, planned: string = NEXT_RELEASE.value): ReleaseState {
  if (planned <= published) return "none";
  return now.getTime() <= endOfDayDk(planned) ? "ahead" : "overdue";
}

/** True when the planned next release is still ahead of both the shown edition and today (null = build time). */
export function nextReleaseAhead(published: string, now: Date | null, planned: string = NEXT_RELEASE.value): boolean {
  return releaseState(published, now ?? new Date(DATA.source.fetchedAt), planned) === "ahead";
}

/**
 * Freshness cue in the source line: when the publisher plans the next edition (constants.ts, from Sundhedsdatabankens
 * udgivelseskalender). The static HTML is judged against the day the data was fetched; the browser then judges it
 * against today. Once the planned day has passed and the page still shows the older edition, it says so and links the
 * calendar, instead of falling silent. Hidden as soon as the data is newer than the planned edition.
 */
export function NextRelease({ published }: { published: string }) {
  const [state, setState] = useState<ReleaseState>(() => releaseState(published, new Date(DATA.source.fetchedAt)));
  useEffect(() => setState(releaseState(published, new Date())), [published]);
  const date = <span className="whitespace-nowrap">{formatDate(NEXT_RELEASE.value)}</span>;
  if (state === "ahead") return <span data-testid="next-release"> Næste udgivelse er planlagt til {date}.</span>;
  if (state === "overdue")
    return (
      <span data-testid="next-release-overdue">
        {" "}En nyere udgivelse var planlagt til {date}. <a href={NEXT_RELEASE.sourceUrl} rel="noopener noreferrer">Se udgivelseskalenderen</a>.
      </span>
    );
  return null;
}
