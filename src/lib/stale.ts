import { STALE_AFTER_DAYS } from "./constants";

const DAY_MS = 86_400_000;

/** True when the figure's period ended more than `thresholdDays` before `now`. */
export function isStale(periodEnd: string, now: Date, thresholdDays: number = STALE_AFTER_DAYS.value): boolean {
  const end = Date.parse(`${periodEnd}T23:59:59Z`);
  if (Number.isNaN(end)) throw new Error(`Bad period end: ${periodEnd}`);
  return now.getTime() - end > thresholdDays * DAY_MS;
}

/**
 * Whether a list row prints its own "Oplyst {dato}" (owner decision 21.11.2026). The block's source line already says
 * when the edition was published, so a row repeats a date only when it differs from that line, or when the row is
 * flagged "Ældre tal": an old figure keeps its date next to the flag.
 */
export function showRowDate(published: string, sourcePublished: string, stale: boolean): boolean {
  return stale || published !== sourcePublished;
}
